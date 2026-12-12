(() => {
  'use strict';
  document.querySelector('#print-cv')?.addEventListener('click', () => window.print());
  const config = window.PORTFOLIO || {};
  const contact = document.querySelector('#cv-contact');
  const entries = [
    ['Email', config.email ? `mailto:${config.email}` : ''],
    ['GitHub', config.github], ['Google Scholar', config.scholar],
    ['LinkedIn', config.linkedin], ['ORCID', config.orcid],
  ];
  entries.forEach(([label, value]) => {
    if (!value) return;
    try {
      const url = new URL(value);
      if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) return;
      const a = document.createElement('a');
      a.href = url.href;
      a.textContent = label === 'Email' ? config.email : label;
      contact.append(a);
    } catch { /* Invalid or missing profile URLs are omitted. */ }
  });
})();
