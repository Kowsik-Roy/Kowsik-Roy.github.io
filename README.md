# Kowsik Roy — Academic Portfolio

Personal academic website at https://kowsik-roy.github.io/. Plain HTML, CSS, and lightweight JavaScript; GitHub Pages serves the repository root. No build step or production dependencies.

## Files

- `index.html`: introduction, news, research, publications, experience, projects, biography, and contact.
- `styles.css`: shared typography, layout, responsive rules, themes, and homepage printing.
- `cv.html` and `cv.css`: public academic CV and A4 print rules.
- `theme.js`: saved/system theme selection before first paint.
- `shared.js`: common profile links, theme controls, and native-details animation.
- `script.js`: mobile navigation, scroll-spy, one-time reveals, citations, and optional research/project resources.
- `cv.js`: print action.
- `settings.js`: public contact information and optional assets/links.
- `assets/`: original portraits, favicon, and downloadable BibTeX files.

The homepage and CV keep core content, profile links, and portrait in HTML so they remain usable without JavaScript. Native disclosure controls work without enhancement. Citation files remain downloadable when clipboard access or JavaScript is unavailable. Theme settings are shared between the two pages. Motion enhancements respect reduced-motion preferences and never hide content by default.

## Maintain content

Edit the relevant HTML directly and keep the public CV in sync. News entries use `<time datetime="YYYY-MM">Mon YYYY</time>` and are listed newest first. The homepage keeps three current announcements prominent; additional current-list entries move into the native archive when JavaScript is available. All remain accessible without JavaScript.

Publication records retain their preprint status. Abstract disclosures contain concise summaries of the public abstracts and link to the full source. Sources:

- Galaxy: https://arxiv.org/abs/2609.25587
- nf-core: https://arxiv.org/abs/2607.10839

Project features were checked against the public routes and documentation in:

- https://github.com/Kowsik-Roy/Mental-Wellbeing
- https://github.com/Kowsik-Roy/Banking_system

The thesis schematic describes the supplied sensing inputs and prediction task; it is not a measurement plot or application screenshot. No project screenshots or publication figures have been supplied. Personal responsibility for individual project features and dates of the artifact-reusability collaboration still need confirmation. Add award dates only when confirmed. Keep confidential manuscripts, reference contacts, home addresses, and phone numbers out of the public pages.

## Optional figures and resources

In `settings.js`, add a genuine figure or screenshot to the matching `publications` or `projects` entry:

```js
{
  image: 'assets/actual-project-screenshot.png',
  imageAlt: 'Specific description of the real interface or research figure',
  width: 1280,
  height: 800,
  caption: 'A factual description of the image.',
  links: [{ label: 'Code', url: 'https://github.com/your-account/actual-repository' }],
}
```

Use actual dimensions to reserve image space. Below-the-fold optional images are lazy-loaded. Empty or invalid links and missing images are omitted. The optional `links` array supports paper, code, dataset, replication-package, DOI, and other genuine resources without adding empty buttons.

Existing public profile links are in `settings.js`; LinkedIn and ORCID remain omitted until provided. If changing a contact link or the portrait, update the HTML fallback and static metadata as well. The original portrait is displayed at its native 4:5 ratio without cropping or image modifications. It is already about 82 KB.

## Preview, publish, and print

For local preview, run `python3 -m http.server 4173` from this repository and visit http://localhost:4173. Open `cv.html` and choose **Print / Save as PDF** for the public CV. Print styling always uses a light background, including when dark mode is selected on screen.

Push to `main` to publish through the existing GitHub Pages configuration. File query versions in both HTML pages keep CSS and JavaScript caches consistent after design changes. Increment `editorial-2` when publishing a subsequent asset revision. Existing URLs (`/`, `/index.html`, and `/cv.html`) remain valid.

## Validation of the editorial redesign

JavaScript syntax, local asset/anchor resolution, static metadata, image dimensions/alt text, and preservation of the original portrait were checked. All ten distinct external content links returned HTTP 200, including both PDF and DOI links. Centralized light and dark text/button colors meet a minimum 4.5:1 contrast ratio against their intended backgrounds.

Temporary DOM integration checks exercised mobile-menu state and focus requests, scroll-spy, theme persistence, disclosure expansion/reversal, one-time reveals, reduced-motion behavior, citation copying and clipboard fallback, citation-file consistency, and the CV print action. These checks emulate browser APIs. Browser-control tools were not exposed in the implementation session, so actual desktop/tablet/mobile rendering, horizontal overflow, native keyboard/focus behavior, and visual light/dark/print review remain unverified.
