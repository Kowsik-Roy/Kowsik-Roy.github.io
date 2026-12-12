# GitHub repository and account checklist

These are recommendations for the owner to review. Account settings, repository protections, collaborator permissions, visibility, credentials, and production deployment configuration were **not changed or verified through an authenticated settings API** during this audit.

## Account and access

- [ ] Enable two-factor authentication and add a passkey or hardware security key. Store recovery codes outside the public repository.
- [ ] Review active sessions, SSH keys, personal access tokens, authorized OAuth apps, installed GitHub apps, and repository collaborators. Remove access you no longer need.
- [ ] Prefer narrowly scoped, expiring tokens when tokens are needed. The portfolio itself needs no API keys, backend secrets, or user authentication.
- [ ] Consider GitHub's private/no-reply commit email for future commits. Existing commit author emails are public metadata; no author information or history was rewritten.

## Protect `main`

- [ ] Create an active branch ruleset or protection rule for `main`. Block force pushes and branch deletion, including administrator bypass where appropriate.
- [ ] Require pull requests and the **Static validation** check from the **Portfolio quality** workflow before merging. Confirm the check name after its first successful run.
- [ ] If another trusted reviewer is available, require one approval and review changes to `.github/workflows/` carefully. A solo owner cannot provide an independent approval for their own pull request; choose settings that do not lock you out of routine maintenance.
- [ ] Review the bypass list and limit it to the minimum necessary owner/emergency access.

Public repositories can use branch protection on GitHub Free. See [GitHub's branch protection documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Protection reduces accidental or unauthorized workflow changes; it does not replace account security.

## Actions and production publishing

- [ ] Verify that Pages still publishes the trusted `main` branch and repository root. This audit did not change the source, deployment mode, environment configuration, or custom domains.
- [ ] If the `github-pages` environment exposes deployment-branch restrictions, restrict it to `main`. Review the actual Pages environment and generated deployment workflow before changing settings.
- [ ] Keep default workflow permissions read-only. Do not allow fork workflows to receive secrets or write tokens. Require approval for workflows from outside contributors where supported.
- [ ] Keep action dependencies pinned to reviewed full commit SHAs. Review Dependabot updates before merging; do not enable automatic merging without a separate decision.
- [ ] Consider an Actions allowlist/pinning policy if the account or organization exposes it.

The added `quality.yml` runs static checks on `main` pushes and pull requests targeting `main`. It has only `contents: read`, persists no checkout credentials, invokes no production deployment action, requests no `pages: write` or `id-token: write`, and uses neither `pull_request_target` nor repository secrets. GitHub's existing branch-based publishing remains independent of this check until the owner requires it in branch protection. See [GitHub's secure-use guidance](https://docs.github.com/en/actions/reference/security/secure-use).

## Secrets and dependency alerts

- [ ] Review the repository's Security tab for secret-scanning alerts and confirm user/repository push-protection settings. GitHub provides secret-scanning features for public repositories; this audit did not read or change your actual alert/toggle state.
- [ ] Enable or confirm the dependency graph and Dependabot alerts where available. There are no application package manifests or runtime package dependencies currently. The added Dependabot configuration covers pinned GitHub Actions.
- [ ] If a real credential is ever detected, revoke or rotate it immediately. Removing a file or adding `.gitignore` does not remove it from prior commits, caches, forks, clones, or published logs.

See [secret scanning for public repositories](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/detect-secret-leaks/enable-secret-scanning) and [push protection](https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line).

## Publishing, rollback, and licensing

- [ ] Confirm **Enforce HTTPS** in Pages settings. The inspected live site already used HTTPS and GitHub supplied HSTS; no hosting headers were configured by this audit.
- [ ] Test the live homepage and CV on a desktop and phone, in light/dark modes, and print the CV. Browser controls were unavailable during the audit; rendering and Core Web Vitals remain unmeasured.
- [ ] Use a reviewed `git revert` commit to undo a bad release, then run the checks and follow your normal pull-request flow. Review rollback diffs for reintroduced privacy/security problems. Avoid force pushes or resets of published history without the owner's explicit approval.
- [ ] Decide whether the original website code should receive a license. No overall license existed and none was added. Public visibility does not itself provide a general reuse license; GitHub's terms still permit viewing/forking. An optional code-only license can be considered separately from portrait, CV, and research-content rights. The bundled fonts retain their own SIL OFL notices.

See [GitHub's licensing explanation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository). Account/protection/deployment changes, history rewriting, credential rotation, and a new website license require the owner's separate approval.
