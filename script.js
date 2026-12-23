(() => {
  'use strict';
  const config = window.PORTFOLIO || {};
  const {safeUrl, reducedMotion} = window.PortfolioTools;
  // Both study summaries remain readable if scripting is disabled.
  const switcher = document.querySelector('.study-switch');
  const studies = [...document.querySelectorAll('[data-study]')];
  const choices = [...switcher.querySelectorAll('[data-select]')];
  const announcement = document.querySelector('#study-status');
  const chooseStudy = (id, animate = false) => {
    const active = studies.find(study => study.dataset.study === id);
    if (!active) return;
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.select === id)));
    studies.forEach(study => study.hidden = study !== active);
    if (!animate) return;
    announcement.textContent = active.querySelector('h3').textContent;
    if (active.animate && !reducedMotion.matches) {
      active.animate([{opacity: .55, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}],
        {duration: 200, easing: 'ease-out'});
    }
  };
  const syncStudyHash = () => {
    if (!location.hash.startsWith('#study-')) return;
    const key = location.hash.slice(7);
    if (studies.some(study => study.dataset.study === key)) {
      chooseStudy(key);
      document.getElementById('research').scrollIntoView({block: 'start'});
    }
  };
  choices.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'false') chooseStudy(button.dataset.select, true);
  }));
  chooseStudy('galaxy');
  syncStudyHash();
  switcher.hidden = false;
  window.addEventListener('hashchange', syncStudyHash);
  document.querySelectorAll('.hero-copy a[href^="#study-"]').forEach(link => {
    link.addEventListener('click', event => {
      if (link.hash !== location.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      syncStudyHash();
    });
  });
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const mobile = window.matchMedia('(max-width: 860px)');
  const setMenu = open => {
    const expanded = mobile.matches && open;
    header.classList.toggle('nav-open', expanded);
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
    nav.inert = mobile.matches && !expanded;
  };
  header.dataset.navReady = '';
  menu.hidden = false;
  setMenu(false);
  menu.addEventListener('click', event => {
    const opening = menu.getAttribute('aria-expanded') !== 'true';
    setMenu(opening);
    if (opening && event.detail === 0) nav.querySelector('a')?.focus({preventScroll: true});
  });
  document.addEventListener('focusin', event => {
    if (mobile.matches && !header.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') setMenu(false);
  });
  header.querySelector('.brand')?.addEventListener('click', () => setMenu(false));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    const href = a.getAttribute('href');
    const target = href?.startsWith('#') && document.querySelector(href);
    const wasMobile = mobile.matches;
    setMenu(false);
    if (wasMobile && target) {
      target.tabIndex = -1;
      target.focus({preventScroll: true});
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once: true});
    }
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); }
  });
  document.addEventListener('click', event => { if (!header.contains(event.target)) setMenu(false); });
  mobile.addEventListener('change', () => setMenu(false));

  // A one-pixel observer band tracks the reading position without a continuous
  // scroll listener. Resize rebuilds the band to match the sticky header.
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  let spy;
  const readingLine = () => Math.round(header.getBoundingClientRect().height + 80);
  const updateActive = () => {
    const line = readingLine();
    let active;
    sections.forEach(section => { if (section.getBoundingClientRect().top <= line + 1) active = section.id; });
    navLinks.forEach(a => {
      const selected = a.getAttribute('href') === `#${active}`;
      if (selected && a.getAttribute('aria-current') !== 'location') a.setAttribute('aria-current', 'location');
      else if (!selected) a.removeAttribute('aria-current');
    });
  };
  const observeSections = () => {
    spy?.disconnect();
    if ('IntersectionObserver' in window) {
      const line = readingLine();
      spy = new IntersectionObserver(updateActive, {rootMargin: `-${line}px 0px -${Math.max(0, window.innerHeight - line - 1)}px 0px`, threshold: 0});
      sections.forEach(section => spy.observe(section));
    }
    updateActive();
  };
  let resizeFrame = false;
  window.addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = true;
    requestAnimationFrame(() => { observeSections(); resizeFrame = false; });
  }, {passive: true});
  window.addEventListener('hashchange', updateActive);
  observeSections();

  // No CSS hides content before reveal. Missing JS/observer support leaves it visible.
  if ('IntersectionObserver' in window && Element.prototype.animate && !reducedMotion.matches) {
    const counters = {};
    const animations = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (reducedMotion.matches) return;
        const kind = entry.target.dataset.reveal;
        const index = counters[kind] || 0;
        counters[kind] = index + 1;
        const transform = kind === 'portrait' ? 'translateX(8px)' : kind === 'experience' ? 'translateX(-8px)' : 'translateY(8px)';
        const delay = ['research', 'publication'].includes(kind) ? index % 3 * 80 : 0;
        const animation = entry.target.animate([{opacity: .35, transform}, {opacity: 1, transform: 'none'}], {duration: kind === 'hero' || kind === 'portrait' ? 400 : 320, delay, easing: 'ease-out', fill: 'backwards'});
        animations.add(animation);
        animation.onfinish = () => animations.delete(animation);
      });
    }, {threshold: 0.08});
    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) { animations.forEach(animation => animation.cancel()); animations.clear(); observer.disconnect(); } });
  }

  // Retain the original image in HTML; an explicit configuration can replace it.
  const portrait = safeUrl(config.portrait, true);
  const currentPortrait = document.querySelector('[data-portrait] img');
  if (portrait && currentPortrait && currentPortrait.src !== portrait) {
    const replacement = new Image(1024, 1280);
    replacement.alt = currentPortrait.alt;
    replacement.addEventListener('load', () => (currentPortrait.closest('picture') || currentPortrait).replaceWith(replacement), {once: true});
    replacement.src = portrait;
  }
  // Optional genuine figures/screenshots and resource links are supplied in settings.js.
  [['publications', 'publication'], ['projects', 'project']].forEach(([collection, kind]) => {
    const articles = new Map([...document.querySelectorAll(`[data-${kind}]`)].map(article => [article.dataset[kind], article]));
    Object.entries(config[collection] || {}).forEach(([key, record]) => {
      const article = articles.get(key);
      if (!article) return;
      if (safeUrl(record.image, true) && record.imageAlt) {
        const figure = document.createElement('figure');
        figure.className = `${kind}-media`;
        const image = new Image(record.width || 640, record.height || 400);
        image.src = safeUrl(record.image, true); image.alt = record.imageAlt;
        image.loading = 'lazy'; image.decoding = 'async';
        image.addEventListener('error', () => figure.remove(), {once: true});
        figure.append(image);
        if (record.caption) { const caption = document.createElement('figcaption'); caption.textContent = record.caption; figure.append(caption); }
        article.prepend(figure);
      }
      const validLinks = (record.links || []).filter(link => link.label && safeUrl(link.url));
      if (validLinks.length) {
        const target = article.querySelector('.publication-actions') || article.appendChild(Object.assign(document.createElement('div'), {className: 'publication-actions'}));
        validLinks.forEach(link => {
          const a = document.createElement('a'); a.href = safeUrl(link.url); a.textContent = link.label;
          a.target = '_blank'; a.rel = 'noopener noreferrer'; target.append(a);
        });
      }
    });
  });
  // Allow the footer date to follow the visitor's year without moving backwards.
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(Math.max(Number(year.textContent), new Date().getFullYear()));
  // Keep the newest three updates prominent when more news is added to the list.
  const newsItems = [...document.querySelectorAll('#news-list > li')];
  const archiveList = document.querySelector('.news-archive .news-list');
  if (newsItems.length > 3 && archiveList) newsItems.slice(3).reverse().forEach(item => archiveList.prepend(item));

  const citations = {
    galaxy: `@misc{alam2026galaxy,
  title = {Understanding Maintenance and Support in a Community-Driven Scientific Workflow Ecosystem: A Cross-Space Study of Galaxy},
  author = {Khairul Alam and Kowsik Roy and Md. Shamimur Rahman and Banani Roy},
  year = {2026},
  eprint = {2609.25587},
  archivePrefix = {arXiv},
  primaryClass = {cs.SE},
  doi = {10.48550/arXiv.2609.25587},
  url = {https://arxiv.org/abs/2609.25587}
}`,
    nfcore: `@misc{alam2026nfcore,
  title = {Maintenance and Support in Community-Driven Scientific Pipeline Ecosystems: A Cross-Platform Empirical Study of nf-core},
  author = {Khairul Alam and Kowsik Roy and Md. Shamimur Rahman and Banani Roy},
  year = {2026},
  eprint = {2607.10839},
  archivePrefix = {arXiv},
  primaryClass = {cs.SE},
  doi = {10.48550/arXiv.2607.10839},
  url = {https://arxiv.org/abs/2607.10839}
}`,
  };
  const dialog = document.querySelector('#citation-dialog');
  const text = document.querySelector('#citation-text');
  const status = dialog.querySelector('.copy-status');
  const copy = document.querySelector('#copy-citation');
  const download = document.querySelector('#download-citation');
  let citationVersion = 0;
  document.querySelectorAll('[data-citation]').forEach(button => {
    if (!dialog.showModal) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      const key = button.dataset.citation;
      if (!citations[key]) return;
      citationVersion++;
      text.textContent = citations[key];
      download.href = `assets/${key}.bib`;
      download.download = `${key}-kowsik-roy.bib`;
      status.textContent = '';
      copy.textContent = 'Copy BibTeX';
      dialog.showModal();
    });
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { citationVersion++; });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  copy.addEventListener('click', async () => {
    const version = citationVersion;
    try {
      await navigator.clipboard.writeText(text.textContent);
      if (version !== citationVersion) return;
      status.textContent = 'BibTeX copied to clipboard.'; copy.textContent = 'Copied';
    } catch {
      if (version !== citationVersion) return;
      const selection = window.getSelection(); const range = document.createRange();
      range.selectNodeContents(text); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Citation selected. Press Command+C or Ctrl+C, or download the .bib file.';
      text.focus();
    }
  });
})();
