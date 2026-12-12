# Security, privacy, performance, and repository audit

Date: **13 December 2026**. Baseline: `822d6b3`. Scope: the portfolio's tracked/current source, assets, public CV, reachable Git history, runtime resources, and new validation workflow. The site remains plain HTML/CSS/JavaScript on the existing free GitHub Pages deployment.

## 1. Security issues identified

| Finding | Assessment |
| --- | --- |
| No CSP or explicit referrer policy | Missing defense in depth; no confirmed active exploit was found. |
| Profile icons were assembled using an HTML-parsing sink | Existing SVG strings were fixed developer literals, so this was not evidence of an exploitable input-driven XSS vulnerability. Replacing the sink reduces future risk. |
| URL helper allowed arbitrary HTTP links and remote embedded images | Current configured links were HTTPS; permissive defaults could allow future mixed-content requests or third-party tracking assets. |
| Configuration keys were interpolated into CSS selectors | Trusted configuration today, but malformed future keys could break enhancements. |
| Google-hosted fonts | Added third-party requests that expose connection metadata to an external service; no third-party analytics script was present. |
| No repository ignore rules or automated safeguards | Increased risk of accidental future secret/artifact commits and unchecked content changes. |

The site has no forms, authentication, backend, database, API keys, untrusted content input, package manifests, or runtime JavaScript libraries. No confirmed credential exposure was identified by the checks below. A source audit and heuristic scan cannot establish that every possible vulnerability or secret is absent.

## 2. Security issues resolved

- Both pages now have an early **document-level CSP meta element**, before resource loads. The default is to deny resources; scripts, styles, images, and fonts are limited to the same origin. Connections, frames, objects, form submissions, and base-URL changes are blocked. Inline handlers/styles and dynamic code execution are not allowed. Only the exact static JSON-LD block has a SHA-256 exception. There is no wildcard source, `unsafe-inline`, or `unsafe-eval` permission.
- The source contains no executable inline scripts, inline event handlers, HTML-parsing DOM sinks, `eval`, or dynamically compiled functions. SVG icons use namespace-aware DOM creation and constant attributes. Dynamic labels use text nodes.
- Public URL validation rejects non-HTTPS schemes, embedded credentials, and control characters. Embedded resources must be same-origin. Narrow same-origin loopback/file allowances support local previews. Publication/project record lookup uses a map rather than interpolated selectors.
- External new-tab links retain `noopener noreferrer`; both pages declare `no-referrer`.
- Fonts are local WOFF2 files with their original SIL Open Font License notices. No third-party runtime script, stylesheet, font request, image tracker, analytics, or telemetry was added. External scripts/stylesheets therefore have no remaining SRI target; same-origin asset versioning remains in place.
- The static checker verifies CSP/hash consistency, document structure, identity metadata, local links/anchors, image dimensions, external-link protections, prohibited sinks, and the resource budget. Four regression tests exercise the checker/secret-detector safeguards.

These are application/document protections, not custom HTTP response headers. CSP does not protect against an attacker who can replace trusted same-origin source files or control the GitHub account. [CSP reference](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP).

## 3. Remaining platform limitations

GitHub Pages does not expose arbitrary response-header configuration through this repository's static files. No claim is made that this audit configured HTTP `Content-Security-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, `X-Frame-Options`, HSTS, cache headers, or COOP/COEP. The inspected baseline response already contained GitHub-managed HSTS and `Cache-Control: max-age=600`.

Meta CSP cannot provide `frame-ancestors` anti-framing protection or CSP report-only/reporting behavior. `frame-src 'none'` prevents this page from loading a frame; it does **not** stop another page from framing it. Strong custom response-header controls would require a separately approved hosting/proxy change. Meta policies also apply only after their position in the document, which is why the policy precedes resource loads. See [meta policy behavior](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/http-equiv) and [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors).

GitHub's existing deployment remains independent of the validation check until the owner requires that check through branch protection. Production source, deployment mode, environments, domains, visibility, credentials, and collaborator permissions were not changed. Existing commits were not reset, rebased, or rewritten.

## 4. Recommended manual GitHub security settings

See the separate [account/repository checklist](github-security-checklist.md). It covers 2FA/passkeys, access reviews, `main` protection, blocked force pushes/deletion, required checks, trusted Pages deployment branches, fork-workflow approvals, secret scanning/push protection, dependency alerts, and reviewed rollback.

These settings require owner review. Their current authenticated state was not inspected or assumed. The added quality workflow uses only `contents: read`, a full-commit-pinned official `actions/checkout`, `persist-credentials: false`, no secrets, no privileged pull-request trigger, and no deployment operation. Fork code cannot receive a production-write token from this workflow. A separately compromised owner or writable production branch remains outside what source-only controls can prevent.

## 5. Privacy concerns identified and addressed

- A heuristic scan covered **ten reachable commits, 29 unique historical blobs, commit metadata/messages, and current source files** before this audit's commit. It returned **zero credential candidates**. The detector recognizes several token/private-key/credential patterns, reports locations and types only, and never prints a matched value. It is not a comprehensive commercial/provider secret-scanning engine. Ignored local files, remote forks, caches, deleted unreachable objects, server-side secrets, and private account settings are outside its coverage.
- The public CV is HTML with print/PDF export. It contains the intentionally supplied academic email/profile links, education, publications, experience, projects, honors, and skills. No residential address, phone number, confidential reference contact, private document, dataset, or unpublished manuscript from the supplied outline was found in current public content. No confidential first-author manuscript was added.
- The two historical portrait blobs were inspected. Neither exposed GPS tags or identity/serial-number tags. The named portrait did contain technical EXIF fields. Its EXIF segment was removed **without JPEG recompression**; a decoded RGB comparison confirmed every source pixel stayed unchanged. The unused WhatsApp-named copy was removed from the current tree after verifying it was not referenced. Existing historical image objects remain in history, as requested.
- New 320px and 640px WebP derivatives omit EXIF/XMP. The original sanitized JPEG URL remains available as the fallback and social-preview image. The JPEG's original 4:5 composition is preserved; responsive variants use normal resizing/compression, not generative image editing.
- Duplicate email information was removed from Person JSON-LD; the explicitly public contact email remains visible through the website and CV. Google font connections were eliminated and outgoing referrers are suppressed.
- Commit author email metadata remains public. Future no-reply author-email settings can be reviewed separately; no identity or history change was made.
- `.gitignore` now excludes common credentials, environment files, private/draft directories, archives, caches, and editor artifacts. It neither removes prior commits nor makes accidentally published information private.

If a real credential is discovered later, revoke/rotate it first. Deleting its current file does not remove it from history, clones, forks, published logs, or caches. Any history cleanup or credential action needs separate approval.

## 6. Performance before and after optimization

Measured byte counts are stored in [audit-metrics.json](audit-metrics.json). This is a conservative **uncompressed first-load resource model**, not a browser waterfall or measured mobile download. The baseline includes the main page's resources, original JPEG, Google Fonts CSS for a Chrome user agent, and the two unique Latin font files from that response. The optimized model includes both local fonts and the larger 640px WebP choice; mobile/DPR selection can use the smaller variant. HTTP compression and caching can reduce actual transfer sizes.

| Resource model | Before | After |
| --- | ---: | ---: |
| Homepage and initial resources | 328,725 bytes | 187,342 bytes |
| Latin font files | 170,428 bytes | 99,212 bytes |
| Third-party font CSS | 16,943 bytes | 0 bytes |
| Portrait resource | 82,375-byte JPEG | 8,888-byte 320px WebP / 26,628-byte 640px WebP |

The modeled initial resource total decreased **43.0%** and is below the requested approximate 500 KB budget. The JPEG fallback is 82,171 bytes after lossless metadata removal. WebP is selected through `picture`/`srcset`; the above-the-fold portrait is not lazy-loaded and retains explicit dimensions. Future optional below-the-fold figures remain lazy-loaded. Local variable WOFF2 fonts are preloaded with `font-display: optional`, avoiding a late font swap when fonts arrive slowly; unsupported/non-Latin glyphs fall back to system fonts.

The page keeps readable source files and no production build system. CSS/JavaScript minification was not introduced: the measured budget is already comfortably under target, and a new toolchain would add maintenance and deployment complexity. No heavy icon, animation, or frontend framework was added. The tiny pre-paint theme script remains intentionally synchronous to avoid a theme flash; other application scripts are deferred.

Scroll-spy now uses IntersectionObserver instead of a continuous scroll callback. Entrance effects run once and use transform/opacity. Disclosure effects now animate content opacity/transform rather than repeatedly measuring/animating height. Reduced-motion preferences and no-JavaScript content remain supported.

**Lighthouse Performance/Accessibility/Best Practices/SEO scores, LCP, INP, and CLS were not measured.** The targets of 95+, 2.5s, 200ms, and 0.1 are not claimed as achieved. No browser-control tool was exposed in this session, and no analytics/RUM was added. Field INP would need real-user measurement; it is not established by a static source or DOM test.

## 7. Accessibility and responsive test results

Passed locally:

- HTML structural checks, one H1 per page, language/title/description, unique IDs, image alt text and dimensions, all local file/anchor references, canonical/OG URLs, JSON-LD parsing/hash consistency, sitemap, and robots.txt.
- JavaScript syntax checks, structural CSS checks, and parsed YAML/least-privilege workflow checks. These are **not** a complete W3C validator, CSS linter, or browser CSP conformance test.
- Temporary DOM integration checks for desktop/mobile navigation state and focus requests, observer-based scroll-spy, theme persistence on both pages, disclosure open/close/reversal, one-time reveals, reduced motion, citation dialogs/download consistency, clipboard success/denial fallback, CV printing, and no-JavaScript fallback content.
- Adversarial DOM/URL checks: unsafe schemes, credential-bearing URLs, control characters, and remote embedded images are rejected; markup in optional labels stays text; arbitrary record keys cannot become CSS selectors.
- The unchanged centralized light/dark normal-text and button palettes retain contrast ratios of at least 4.5:1 against their intended backgrounds.
- The generated 640px portrait was visually inspected as an image asset.

Post-publication verification: [Portfolio quality run 1](https://github.com/Kowsik-Roy/Kowsik-Roy.github.io/actions/runs/49017773572) completed successfully, and [the Pages deployment](https://github.com/Kowsik-Roy/Kowsik-Roy.github.io/actions/runs/49017771319) succeeded. The published homepage, CV, modified scripts/styles, sitemap/robots, sanitized JPEG, both WebP variants, and both WOFF2 files were downloaded and matched against the local source bytes. These are deployment/resource checks, not browser rendering tests.

**Not verified:** actual desktop/tablet/mobile page rendering, horizontal overflow, native browser keyboard/focus behavior, print pagination, visual light/dark review, browser console/CSP enforcement, axe results, and Lighthouse/Core Web Vitals. The temporary DOM checks emulate browser APIs and cannot replace these tests. Actual rendering review remains a recommended follow-up.

## 8. Files created or modified

Modified: `index.html`, `cv.html`, `styles.css`, `shared.js`, `script.js`, the sanitized portrait JPEG, and `README.md`.

Added: `.gitignore`, `.github/workflows/quality.yml`, `.github/dependabot.yml`, `robots.txt`, `sitemap.xml`, two WebP variants, local font files/OFL notices/provenance, the `tools/` structural/security/CSP checks and tests, this audit report, the metrics JSON, and the separate GitHub settings checklist.

Removed from the current tree: the unreferenced WhatsApp-named portrait copy. Existing page URLs, publications, author lists, project links, verified academic content, and the minimal copyright footer were retained. A concurrent upload (`9b3bbe8`) was integrated without rewriting history: its updated “multiple occasions” honors wording is retained on both pages, while the existing portrait filename, redesign, canonical metadata, and script compatibility are preserved.

## 9. Dependencies removed or updated

There were no application package manifests, lockfiles, installed application dependencies, or existing custom Actions workflows. Accordingly, there was no application dependency tree to update or audit with npm/pip, and no unused application package was removed. The temporary DOM test library and image/font inspection utilities live outside the repository and are not deployed or installed by CI.

Google-hosted font runtime requests were replaced with licensed local subsets. Exact font download URLs and SHA-256 fingerprints are recorded in `assets/fonts/provenance.json`. The validation action uses official `actions/checkout` v6 pinned to `d23441a48e516b6c34aea4fa41551a30e30af803`, verified against the upstream tag. Its public [security advisory page](https://github.com/actions/checkout/security/advisories) listed no published advisories when checked; this is not a guarantee of vulnerability-free code. Dependabot is configured to propose monthly Actions updates, subject to owner review. CI checks use Python/Node already provided by the runner and install no packages.

## 10. Recommendations requiring approval or further input

- Apply the separate manual account/repository protections after reviewing the available settings and solo-maintainer implications.
- Approve any future authentication, credential, visibility, collaborator, branch-history, or production deployment configuration change separately. None was undertaken here.
- Decide whether to license the original website code. No overall license existed and none was added. Default copyright applies to original content, subject to GitHub's viewing/forking terms; the bundled fonts retain their independent OFL licenses. A code-only open-source license can be considered while reserving rights to the portrait, CV, and research content. [GitHub licensing guidance](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).
- Complete actual browser/print/Lighthouse review when browser controls are available. A hosting/proxy change for arbitrary security headers would need separate approval and is not necessary to keep the current free static site working.
- Continue reviewing new CVs, photographs, papers, datasets, and screenshots for public suitability before committing them. robots.txt and canonical/noindex directives are discovery tools, not access controls.
