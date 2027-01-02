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

// Today's price of Go Rocco Business Pro, which goes up in steps as businesses
// join. The pages say the first price and that it rises; this puts in the one
// being charged now, from the same place the sign-up page asks.
(() => {
  const spots = document.querySelectorAll('[data-pro]');
  if (!spots.length) return;
  const pounds = (pence) => `\u00a3${pence % 100 ? (pence / 100).toFixed(2) : pence / 100}`;
  fetch('https://api.go-rocco.com/api/v1/business/public/pro-price')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const now = d && d.price;
      if (!now) return;
      const words = {
        month: pounds(now.price_pence_month),
        year: pounds(now.price_pence_year),
        places: now.next ? `${now.places_left} of ${now.places} place${now.places === 1 ? '' : 's'} left at this price, then ${pounds(now.next.price_pence_month)}.` : '',
      };
      spots.forEach((el) => {
        if (el.dataset.pro in words) el.textContent = words[el.dataset.pro];
      });
    })
    .catch(() => {});
})();
