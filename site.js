// Small behaviours every page shares. Loaded with `defer`, after each page's own menu script.

// The phone menu closes on Escape and hands focus back to its button.
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const menu = document.getElementById('mobileMenu');
  const button = document.getElementById('hamburger');
  if (!menu || !button || !menu.classList.contains('active')) return;
  button.click();
  button.focus();
});
