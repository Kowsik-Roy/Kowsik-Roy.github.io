/* Apply the saved theme before the first paint on both pages. */
(() => {
  let preference;
  try { preference = localStorage.getItem('kowsik-theme'); } catch { /* Storage is optional. */ }
  const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const theme = preference === 'light' || preference === 'dark' ? preference : systemDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#131e2e' : '#ffffff');
})();
