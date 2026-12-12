(() => {
  const printButton = document.querySelector('#print-cv');
  if (!printButton) return;
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
})();
