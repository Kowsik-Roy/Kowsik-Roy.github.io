#!/usr/bin/env python3
"""Refresh the narrow inline JSON-LD hashes after editing identity metadata."""
import base64
import hashlib
import re
from pathlib import Path


def policy(html):
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(block.encode()).digest()).decode() + "'"
              for block in re.findall(r'<script\b[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S)]
    scripts = "script-src 'self'" + (' ' + ' '.join(hashes) if hashes else '')
    return "; ".join(["default-src 'none'", scripts, "script-src-attr 'none'", "style-src 'self'", "style-src-attr 'none'", "img-src 'self'", "font-src 'self'", "connect-src 'none'", "object-src 'none'", "frame-src 'none'", "base-uri 'none'", "form-action 'none'", 'upgrade-insecure-requests'])


def main():
    for name in ['index.html', 'cv.html']:
        path = Path(name)
        html = path.read_text()
        meta = '<meta http-equiv="Content-Security-Policy" content="' + policy(html) + '">'
        existing = r'<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]*">'
        if re.search(existing, html):
            html = re.sub(existing, lambda _: meta, html)
        else:
            html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + meta, 1)
        path.write_text(html)
        print('Updated CSP:', name)


if __name__ == '__main__':
    main()
