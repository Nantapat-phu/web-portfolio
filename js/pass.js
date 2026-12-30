// About: the pass hangs on a strap. A press on it, or on its button, makes it swing and settle; without this script it simply hangs still.
const SWING = [0, -3.4, 2.4, -1.5, .8, 0];      // degrees away from rest
export function pass() {
  const card = document.querySelector('.pass'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const swing = () => { if (!still.matches) card.animate(SWING.map(a => ({ transform: `rotate(${a}deg)` })), { duration: 1500, easing: 'ease-in-out' }); };
  card.addEventListener('click', swing);
  document.querySelector('#now').addEventListener('click', () => { if (document.body.dataset.page === '1') swing(); });      // narrow screens keep the button at the bottom of the screen
}
