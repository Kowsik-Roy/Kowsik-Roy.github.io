# Kowsik Roy — Academic Portfolio

Personal academic website: https://kowsik-roy.github.io/. Plain HTML, CSS, and vanilla JavaScript on GitHub Pages. No production packages or build step.

## Edit content

- **Homepage:** `index.html` contains the introduction, news, research, publications, experience, projects, biography, and contact.
- **CV:** edit `cv.html` alongside the homepage. Use its Print / Save as PDF action for a public CV; exclude home addresses, personal phone numbers, confidential references, and private manuscripts.
- **News:** add `<li>` entries to `#news-list`, newest first, with `<time datetime="YYYY-MM">Mon YYYY</time>`. JavaScript keeps three current entries prominent and moves older ones into the native archive. All content remains accessible without JavaScript.
- **Publications:** copy an existing `.publication` row. Preserve accurate status/authors/year, bold Kowsik Roy, add only real arXiv/PDF/DOI/resource links, and add/update the matching `assets/*.bib` and `script.js` citation entry. The current abstract disclosures summarize the public abstracts and link to their full sources.
- **Projects:** edit a `.project` row using verified functionality and personal contributions. The current Mental Wellbeing and Banking System descriptions were checked against their public source. The SleepyEye figure is a labeled conceptual schematic, not an experimental result or screenshot.
- **Profile/configuration:** `settings.js` holds intentionally public email/profile URLs and optional images/resources. Keep HTML fallback links and static identity metadata in sync. Empty LinkedIn/ORCID fields are omitted. Optional embedded images must be local, with meaningful alt text and actual dimensions.

Optional publication/project resources in `settings.js`:

```js
{
  image: 'assets/actual-project-screenshot.webp',
  imageAlt: 'Specific description of the real interface or figure',
  width: 1280,
  height: 800,
  caption: 'Factual image description.',
  links: [{ label: 'Code', url: 'https://github.com/your-account/actual-repository' }],
}
```

No project screenshots, specific per-feature authorship, or dates for the artifact-reusability collaboration have been supplied. Do not invent them.

## Styles, scripts, and images

- `styles.css`: centralized light/dark tokens, local font faces, responsive layout, and homepage printing.
- `cv.css`: public CV and A4 print rules.
- `theme.js`: tiny pre-paint theme choice; `shared.js`: safe profile links, themes, and native disclosure enhancements; `script.js`: navigation, IntersectionObserver-based scroll-spy/reveals, citations, and optional resources; `cv.js`: print action.
- `assets/kowsik-roy-photo.jpeg`: original-composition JPEG with EXIF removed without recompression. Responsive WebP variants are selected via `picture`; portrait loading is eager. Optional below-the-fold figures are lazy-loaded. Do not change the portrait only in settings without also updating the HTML picture/fallback and social metadata.
- `assets/fonts/`: local Latin WOFF2 subsets with SIL OFL notices and download provenance. System fonts cover unsupported glyphs. There are no third-party runtime font/CDN/analytics requests.

Core content, contact links, portrait, disclosures, and citation downloads work without JavaScript. Motion respects reduced-motion preferences; theme preference is the only application local-storage value.

## Preview and checks

Run `python3 -m http.server 4173` in the repository and visit http://localhost:4173. Prefer an HTTP local preview over opening HTML directly as a file.

Before publishing:

```sh
python3 tools/check_site.py
python3 tools/security_scan.py --history
python3 -m unittest discover -s tools -p 'test_*.py'
node --check script.js
node --check shared.js
node --check settings.js
node --check theme.js
node --check cv.js
```

If Person JSON-LD is edited, run `python3 tools/update_csp.py` and commit the updated HTML policy. Do not weaken the policy with wildcard sources or unsafe inline/eval permissions. The CSP is a document meta policy, not a hosting HTTP header. Local source edits do not require rebuilding generated JavaScript/CSS. Bump `hardening-1` in both HTML pages after future CSS/JS revisions to refresh caches.

The new **Portfolio quality** workflow is validation-only: read-only token, full-SHA checkout pin, no persisted credentials, no secrets, no production deployment steps. It does not block publishing until an owner requires the check through branch protection. Dependabot proposes monthly GitHub Actions updates. Existing Pages source/deployment settings were not changed.

## Publishing and rollback

The current deployment publishes the trusted `main` branch/repository root. Homepage URLs `/` and `/index.html` and the CV URL `/cv.html` remain valid. `sitemap.xml` lists the two canonical pages; robots.txt is for discovery, not privacy.

Use reviewed normal commits/pull requests for changes. To undo a release, review a `git revert` of its commit, run checks, and follow the repository's normal merge process. Review rollbacks for reintroduced metadata/security issues. Do not rewrite published history, rotate credentials, change visibility/collaborators, or alter deployment settings without the owner's approval.

## Audit, privacy, and licensing

- [Full security/privacy/performance report](docs/security-privacy-performance-audit.md)
- [Manual GitHub account/repository checklist](docs/github-security-checklist.md)
- [Measured resource budget](docs/audit-metrics.json)

The structural/DOM checks are not browser visual QA or Lighthouse. Actual rendering, print pagination, CSP console behavior, and Core Web Vitals remain unmeasured in the implementation session.

The original website has no overall license; none was selected automatically. Its copyright notice remains. Public visibility is not a general reuse license; GitHub's terms permit viewing/forking. Bundled fonts retain their own OFL notices. License changes require the owner's decision.
