(() => {
  'use strict';
  const config = window.PORTFOLIO || {};
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  let savedTheme;
  try { savedTheme = localStorage.getItem('kowsik-theme'); } catch { /* Storage is optional. */ }
  function setTheme(theme) {
    root.dataset.theme = theme;
    const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    themeButton?.setAttribute('aria-label', label);
    themeButton?.setAttribute('title', label);
  }
  setTheme(savedTheme === 'dark' ? 'dark' : 'light');
  themeButton?.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(theme);
    try { localStorage.setItem('kowsik-theme', theme); } catch { /* Continue without persistence. */ }
  });
  function closeMenu() {
    nav?.removeAttribute('data-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  }
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.toggleAttribute('data-open', open);
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus();
    }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) closeMenu(); });
  function safeLink(value) {
    if (!value) return null;
    try { const url = new URL(value, location.href); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
    catch { return null; }
  }
  function safeResource(value) {
    const webUrl = safeLink(value);
    if (webUrl) return webUrl;
    if (value && location.protocol === 'file:' && !/^[a-z][a-z0-9+.-]*:/i.test(value) && !value.startsWith('//')) {
      try { return new URL(value, location.href).href; } catch { return null; }
    }
    return null;
  }
  const icons = {
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    github: '<path d="M9 19c-4 1.3-4-2-6-2m12 5v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6.3A4.9 4.9 0 0 0 18.7 6 4.5 4.5 0 0 0 18.6 2S17.5 1.7 15 3.4a13.4 13.4 0 0 0-6 0C6.5 1.7 5.4 2 5.4 2A4.5 4.5 0 0 0 5.3 6 4.9 4.9 0 0 0 4 9.4c0 4.9 3 6 5.8 6.3a3 3 0 0 0-.8 2.3v4"/>',
    scholar: '<path d="m2 9 10-6 10 6-10 6L2 9Zm4 3v5c4 3 8 3 12 0v-5M22 9v8"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.1M11 17v-7m0 3c0-4 6-4 6 0v4"/>',
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M7.5 10v7m0-10v.1M11 7h2a5 5 0 0 1 0 10h-2V7Z"/>',
  };
  const profiles = [
    {key:'email', label:'Email', url: config.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email) ? `mailto:${config.email}` : null},
    {key:'scholar', label:'Google Scholar', url:safeLink(config.scholar)},
    {key:'github', label:'GitHub', url:safeLink(config.github)},
    {key:'linkedin', label:'LinkedIn', url:safeLink(config.linkedin)},
    {key:'orcid', label:'ORCID', url:safeLink(config.orcid)},
  ].filter(p => p.url);
  document.querySelectorAll('[data-profile-links]').forEach(container => {
    profiles.forEach(profile => {
      const a = document.createElement('a');
      a.href = profile.url;
      if (profile.key !== 'email') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[profile.key]}</svg>`;
      a.append(document.createTextNode(profile.label));
      container.append(a);
    });
    container.hidden = !profiles.length;
  });
  document.querySelector('[data-contact-fallback]')?.toggleAttribute('hidden', profiles.length > 0);
  const cvUrl = safeResource(config.cv);
  if (cvUrl) document.querySelectorAll('[data-cv]').forEach(a => { a.href = cvUrl; });
  if (safeResource(config.portrait)) {
    const image = new Image();
    image.alt = 'Portrait of Kowsik Roy';
    image.addEventListener('load', () => document.querySelector('[data-portrait]')?.replaceChildren(image));
    image.src = safeResource(config.portrait);
  }
  const schemaNode = document.querySelector('#person-schema');
  if (schemaNode) {
    const schema = JSON.parse(schemaNode.textContent);
    schema.sameAs = profiles.filter(p => p.key !== 'email').map(p => p.url);
    if (config.email) schema.email = config.email;
    const siteUrl = safeLink(config.siteUrl);
    if (siteUrl) {
      schema.url = siteUrl;
      const canonical = document.createElement('link');
      canonical.rel = 'canonical'; canonical.href = siteUrl;
      document.head.append(canonical);
      const ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url'); ogUrl.content = siteUrl;
      document.head.append(ogUrl);
    }
    schemaNode.textContent = JSON.stringify(schema);
  }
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
  const citationText = document.querySelector('#citation-text');
  const citationDownload = document.querySelector('#download-citation');
  let downloadUrl;
  document.querySelectorAll('[data-citation]').forEach(button => {
    button.addEventListener('click', () => {
      const key = button.dataset.citation;
      citationText.textContent = citations[key];
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = URL.createObjectURL(new Blob([citations[key]], {type:'text/plain;charset=utf-8'}));
      citationDownload.href = downloadUrl;
      citationDownload.download = `${key}-kowsik-roy.bib`;
      dialog.querySelector('.copy-status').textContent = '';
      dialog.showModal();
    });
  });
  dialog?.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog?.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  document.querySelector('#copy-citation')?.addEventListener('click', async () => {
    const status = dialog.querySelector('.copy-status');
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(citationText.textContent);
      status.textContent = 'BibTeX copied to clipboard.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(citationText); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = 'Citation selected. Copy it with your keyboard, or download the .bib file.';
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = nav?.querySelector(`a[href="#${entry.target.id}"]`);
        if (entry.isIntersecting && link) { nav.querySelectorAll('[aria-current]').forEach(a => a.removeAttribute('aria-current')); link.setAttribute('aria-current', 'location'); }
      });
    }, {rootMargin:'-15% 0px -65% 0px'});
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
})();
