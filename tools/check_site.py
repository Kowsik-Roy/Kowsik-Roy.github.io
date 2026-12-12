#!/usr/bin/env python3
"""Dependency-free structural, CSP, link, privacy, and resource-budget checks."""
import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree
from update_csp import policy

ROOT = Path(__file__).resolve().parents[1]
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())
LOCAL_BUDGET = 500_000


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.refs = []
        self.resources = []
        self.meta = {}
        self.canonical = []
        self.schemas = []
        self.images = []
        self.external = set()
        self.stack = []
        self.errors = []
        self.h1 = 0
        self.has_title = False
        self.has_lang = False
        self.schema = None
        self.seen_resource = False
        self.feed(text)
        if self.stack:
            self.errors.append('unclosed elements: ' + ', '.join(self.stack))

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if len(a) != len(attrs):
            self.errors.append('duplicate HTML attributes')
        if tag not in VOID:
            self.stack.append(tag)
        if tag == 'html':
            self.has_lang = a.get('lang') == 'en'
        self.h1 += tag == 'h1'
        self.has_title |= tag == 'title'
        if a.get('id'):
            self.ids.append(a['id'])
        if any(key.startswith('on') for key in a) or 'style' in a or tag == 'style':
            self.errors.append('inline event handler or style')
        if tag == 'script':
            if a.get('type') == 'application/ld+json':
                self.schema = ''
            elif not a.get('src'):
                self.errors.append('executable inline script')
        if tag == 'meta':
            key = a.get('name') or a.get('property') or a.get('http-equiv', '')
            self.meta[key] = a.get('content', '')
            if key.lower() == 'content-security-policy' and self.seen_resource:
                self.errors.append('CSP must precede resource loads')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical.append(a.get('href'))
        for key in ['href', 'src']:
            if a.get(key):
                self.refs.append(a[key])
        if a.get('srcset'):
            self.refs.extend(part.strip().split()[0] for part in a['srcset'].split(','))
        if tag == 'img':
            self.images.append(a)
        if tag == 'a' and a.get('target') == '_blank' and not {'noopener', 'noreferrer'} <= set(a.get('rel', '').split()):
            self.errors.append('new-tab link missing rel protection')
        if tag == 'a' and a.get('href', '').startswith('https://'):
            self.external.add(a['href'])
        if tag == 'script' and a.get('src'):
            self.resources.append(a['src']); self.seen_resource = True
        if tag == 'link' and a.get('rel') in ['stylesheet', 'preload']:
            self.resources.append(a['href']); self.seen_resource = True
        for key in ['src', 'href']:
            if tag in ['script', 'img', 'source'] or tag == 'link' and a.get('rel') in ['stylesheet', 'preload', 'preconnect']:
                if urlsplit(a.get(key, '')).scheme in ['http', 'https']:
                    self.errors.append('third-party runtime resource')

    def handle_endtag(self, tag):
        if tag == 'script' and self.schema is not None:
            self.schemas.append(self.schema); self.schema = None
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append('incorrect closing element: ' + tag)
        else:
            self.stack.pop()

    def handle_data(self, data):
        if self.schema is not None:
            self.schema += data


def local_path(ref, base):
    url = urlsplit(ref)
    if url.scheme or url.netloc:
        return None
    path = (base.parent / unquote(url.path)).resolve() if url.path else base
    if not path.is_relative_to(ROOT):
        raise ValueError('resource outside repository')
    return path


def main():
    errors = []
    pages = {}
    for name in ['index.html', 'cv.html']:
        path = ROOT / name
        text = path.read_text()
        page = pages[name] = Page(text)
        errors.extend(f'{name}: {error}' for error in page.errors)
        if page.h1 != 1 or not page.has_lang or not page.has_title or not page.meta.get('description'):
            errors.append(f'{name}: missing document/accessibility metadata')
        if len(page.ids) != len(set(page.ids)):
            errors.append(f'{name}: duplicate IDs')
        expected = 'https://kowsik-roy.github.io/' + (name if name == 'cv.html' else '')
        if page.canonical != [expected] or page.meta.get('og:url') != expected:
            errors.append(f'{name}: canonical/OG URL mismatch')
        if page.meta.get('Content-Security-Policy') != policy(text):
            errors.append(f'{name}: CSP/hash stale; run python3 tools/update_csp.py')
        if page.meta.get('referrer') != 'no-referrer':
            errors.append(f'{name}: unexpected referrer policy')
        for image in page.images:
            if not image.get('alt') or not image.get('width') or not image.get('height'):
                errors.append(f'{name}: image needs alt and dimensions')
            if image.get('fetchpriority') == 'high' and image.get('loading') == 'lazy':
                errors.append(f'{name}: hero image must not be lazy-loaded')
        for schema in page.schemas:
            try:
                data = json.loads(schema)
                if data.get('name') != 'Kowsik Roy' or data.get('@type') != 'Person' or 'email' in data:
                    errors.append(f'{name}: identity metadata needs review')
            except json.JSONDecodeError:
                errors.append(f'{name}: malformed JSON-LD')
        for ref in page.refs:
            url = urlsplit(ref)
            if url.scheme and url.scheme not in ['https', 'mailto']:
                errors.append(f'{name}: unsafe/non-HTTPS link')
            target = local_path(ref, path)
            if target is None:
                continue
            if not target.is_file():
                errors.append(f'{name}: missing local target {ref}')
            elif url.fragment and target.suffix == '.html':
                target_page = Page(target.read_text())
                if url.fragment not in target_page.ids:
                    errors.append(f'{name}: missing anchor {ref}')
    for path in ROOT.glob('*.js'):
        text = path.read_text()
        if re.search(r'\b(?:eval\s*\(|new\s+Function\s*\(|innerHTML|outerHTML|insertAdjacentHTML|document\.write\s*\()', text):
            errors.append(f'{path.name}: forbidden dynamic-code/HTML sink')
        if re.search(r'''addEventListener\(\s*['"]scroll['"]''', text):
            errors.append(f'{path.name}: continuous scroll listener')
    for path in ROOT.glob('*.css'):
        text = re.sub(r'/\*.*?\*/', '', path.read_text(), flags=re.S)
        if text.count('{') != text.count('}'):
            errors.append(f'{path.name}: unbalanced CSS blocks')
        for ref in re.findall(r'url\([\'\"]?([^\)\'\"]+)', text):
            target = local_path(ref, path)
            if target is None or not target.is_file():
                errors.append(f'{path.name}: missing or remote CSS resource')
    # WOFF2 signature and WebP metadata/chunk checks need no image dependencies.
    for font in (ROOT / 'assets/fonts').glob('*.woff2'):
        if font.read_bytes()[:4] != b'wOF2':
            errors.append('invalid WOFF2 font')
    provenance = json.loads((ROOT / 'assets/fonts/provenance.json').read_text())
    for font in provenance['fonts']:
        actual = hashlib.sha256((ROOT / 'assets/fonts' / font['file']).read_bytes()).hexdigest()
        if actual != font['sha256']:
            errors.append('font no longer matches recorded download fingerprint')
    for name in ['Inter-OFL.txt', 'SourceSerif4-OFL.txt']:
        if 'SIL OPEN FONT LICENSE' not in (ROOT / 'assets/fonts' / name).read_text():
            errors.append('missing font license notice')
    for image in (ROOT / 'assets').glob('*.webp'):
        data = image.read_bytes()
        if data[:4] != b'RIFF' or data[8:12] != b'WEBP' or any(key in data for key in [b'EXIF', b'XMP ']):
            errors.append(f'{image.name}: invalid WebP or unnecessary metadata')
    jpeg = (ROOT / 'assets/kowsik-roy-photo.jpeg').read_bytes()
    if b'Exif\0\0' in jpeg or b'http://ns.adobe.com/xap/' in jpeg:
        errors.append('portrait contains EXIF/XMP')
    sitemap = ElementTree.parse(ROOT / 'sitemap.xml')
    urls = [node.text for node in sitemap.findall('.//{*}loc')]
    if urls != ['https://kowsik-roy.github.io/', 'https://kowsik-roy.github.io/cv.html']:
        errors.append('sitemap does not match canonical pages')
    if 'Sitemap: https://kowsik-roy.github.io/sitemap.xml' not in (ROOT / 'robots.txt').read_text():
        errors.append('robots.txt missing sitemap')
    # Raw bytes are a conservative resource budget, not a network or Lighthouse score.
    assets = {ROOT / 'index.html', ROOT / 'assets/kowsik-roy-640.webp'}
    assets.update(local_path(ref, ROOT / 'index.html') for ref in pages['index.html'].resources)
    assets.discard(None)
    total = sum(path.stat().st_size for path in assets if path.is_file())
    if total > LOCAL_BUDGET:
        errors.append('uncompressed homepage resource budget exceeds 500 KB')
    result = {'pages_checked': 2, 'homepage_budget_bytes_640px_webp': total,
              'budget_includes': sorted(str(path.relative_to(ROOT)) for path in assets), 'errors': errors}
    print(json.dumps(result, indent=2))
    return int(bool(errors))


if __name__ == '__main__':
    raise SystemExit(main())
