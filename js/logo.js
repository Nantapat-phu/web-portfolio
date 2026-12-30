// The logo takes you home, so it only shows once you have left the home page
export function logo() {
  const away = () => document.body.classList.toggle('away', scrollY > innerHeight * .5);
  addEventListener('scroll', away, { passive: true }); addEventListener('resize', away); away();
}
