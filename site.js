const menuToggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-navigation ul');

if (menuToggle && menu) {
  const mobile = window.matchMedia('(max-width: 52rem)');

  function setMenu(expanded) {
    menu.hidden = !expanded;
    menuToggle.setAttribute('aria-expanded', String(expanded));
  }

  function syncMenu() {
    menuToggle.hidden = !mobile.matches;
    setMenu(!mobile.matches);
  }

  syncMenu();
  mobile.addEventListener('change', syncMenu);
  menuToggle.addEventListener('click', () => setMenu(menu.hidden));
  document.querySelector('.site-header').addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobile.matches && !menu.hidden) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

const demoButton = document.querySelector('#app-demo-toggle');

if (demoButton) {
  const demo = document.querySelector('#app-demo');
  const animation = document.querySelector('#app-animation');

  demoButton.addEventListener('click', () => {
    const playing = demoButton.getAttribute('aria-expanded') === 'true';
    demo.replaceChildren(...(playing ? [] : [animation.content.cloneNode(true)]));
    demoButton.setAttribute('aria-expanded', String(!playing));
    demoButton.textContent = playing ? 'Play app demo' : 'Stop app demo';
  });
}
