/* Shared profile links, themes, and native disclosure enhancement. */
(() => {
  'use strict';
  const config = window.PORTFOLIO || {};
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const safeUrl = (value, resource = false) => {
    if (!value || typeof value !== 'string') return null;
    try {
      const url = new URL(value, location.href);
      if (['https:', 'http:'].includes(url.protocol)) return url.href;
      if (resource && location.protocol === 'file:' && url.protocol === 'file:' && !/^[a-z][a-z0-9+.-]*:/i.test(value)) return url.href;
    } catch { /* An invalid optional link is omitted. */ }
    return null;
  };
  const icons = {
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-3.4a3 3 0 0 0-.8-2.3c3-.3 5.8-1.4 5.8-6.3A5 5 0 0 0 18.7 6a5 5 0 0 0-.1-4S17.5 1.7 15 3.4a13 13 0 0 0-6 0C6.5 1.7 5.4 2 5.4 2a5 5 0 0 0-.1 4A5 5 0 0 0 4 9.4c0 4.9 3 6 5.8 6.3A3 3 0 0 0 9 18v4"/>',
    scholar: '<path d="m2 9 10-6 10 6-10 6L2 9Zm4 3v5c4 3 8 3 12 0v-5M22 9v8"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.1M11 17v-7m0 3c0-4 6-4 6 0v4"/>',
    orcid: '<circle cx="12" cy="12" r="9"/><path d="M7.5 10v7m0-10v.1M11 7h2a5 5 0 0 1 0 10h-2V7Z"/>',
  };
  const profiles = [
    { key: 'email', label: 'Email', url: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email || '') ? `mailto:${config.email}` : null },
    { key: 'scholar', label: 'Google Scholar', url: safeUrl(config.scholar) },
    { key: 'github', label: 'GitHub', url: safeUrl(config.github) },
    { key: 'linkedin', label: 'LinkedIn', url: safeUrl(config.linkedin) },
    { key: 'orcid', label: 'ORCID', url: safeUrl(config.orcid) },
  ].filter(profile => profile.url);
  document.querySelectorAll('[data-profile-links]').forEach(container => {
    if (!profiles.length) return; // Retain usable HTML links if configuration is missing.
    const links = profiles.map(profile => {
      const a = document.createElement('a');
      a.href = profile.url;
      if (profile.key !== 'email') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[profile.key]}</svg>`;
      a.append(document.createTextNode(container.hasAttribute('data-show-email') && profile.key === 'email' ? config.email : profile.label));
      return a;
    });
    container.replaceChildren(...links);
  });
  const cv = safeUrl(config.cv, true);
  if (cv) document.querySelectorAll('[data-cv]').forEach(a => { a.href = cv; });
  const root = document.documentElement;
  const themeButtons = [...document.querySelectorAll('.theme-toggle')];
  const updateThemeLabels = () => {
    const label = root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    themeButtons.forEach(button => { button.setAttribute('aria-label', label); button.title = label; });
  };
  themeButtons.forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      try { localStorage.setItem('kowsik-theme', theme); } catch { /* No persistence required. */ }
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131e2e' : '#ffffff');
      updateThemeLabels();
    });
  });
  updateThemeLabels();
  requestAnimationFrame(() => { root.dataset.themeReady = ''; });

  // Animate measured native details heights. Without this enhancement, native
  // summary keyboard behavior and disclosure content remain fully functional.
  document.querySelectorAll('details').forEach(details => {
    const summary = details.querySelector(':scope > summary');
    if (!summary || !details.animate) return;
    let animation;
    let wantedOpen = details.open;
    summary.addEventListener('click', event => {
      if (reducedMotion.matches) return;
      event.preventDefault();
      const startHeight = details.getBoundingClientRect().height;
      wantedOpen = animation ? !wantedOpen : !details.open;
      animation?.cancel();
      animation = null;
      details.open = true;
      details.style.height = '';
      const endHeight = wantedOpen ? details.getBoundingClientRect().height : summary.getBoundingClientRect().height;
      details.style.overflow = 'hidden';
      const current = details.animate([{height: `${startHeight}px`}, {height: `${endHeight}px`}], {duration: 230, easing: 'ease-out'});
      animation = current;
      current.onfinish = () => {
        if (animation !== current) return;
        details.open = wantedOpen;
        details.style.height = '';
        details.style.overflow = '';
        animation = null;
      };
    });
    reducedMotion.addEventListener?.('change', () => {
      if (animation && reducedMotion.matches) {
        animation.cancel(); animation = null; details.open = wantedOpen;
        details.style.height = ''; details.style.overflow = '';
      }
    });
  });
  window.PortfolioTools = {safeUrl, reducedMotion};
})();
