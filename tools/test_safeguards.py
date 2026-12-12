import unittest
from security_scan import findings
from check_site import Page
from update_csp import policy


class Safeguards(unittest.TestCase):
    def test_secret_locations_do_not_contain_values(self):
        token = 'ghp_' + 'A' * 36
        result = findings('first line\n' + token)
        self.assertEqual(result, [('GitHub token', 2)])
        self.assertNotIn(token, str(result))

    def test_reject_inline_handlers_and_unprotected_new_tabs(self):
        page = Page('<button onclick="alert(1)">bad</button><a href="https://example.org" target="_blank">x</a>')
        self.assertEqual(len(page.errors), 2)

    def test_jsonld_hash_changes_with_identity_metadata(self):
        first = '<script type="application/ld+json">{"name":"First"}</script>'
        second = first.replace('First', 'Second')
        self.assertNotEqual(policy(first), policy(second))
        self.assertNotIn("'unsafe-inline'", policy(first))
        self.assertNotIn("'unsafe-eval'", policy(first))

    def test_remote_runtime_resources_are_detected(self):
        page = Page('<script src="https://example.org/code.js"></script>')
        self.assertIn('third-party runtime resource', page.errors)


if __name__ == '__main__':
    unittest.main()
