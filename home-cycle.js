(() => {
  const root = document.querySelector('.home-cycle');
  if (!root) return;
  const links = [...root.querySelectorAll('[data-step]')];
  const nav = root.querySelector('.cycle-nav');
  let current = 0;
  function select(index) {
    current = (index + links.length) % links.length;
    links.forEach((link,i) => {
      link.setAttribute('aria-current',i === current ? 'step' : 'false');
      document.getElementById('stage-' + link.dataset.step).hidden = i !== current;
    });
    const language = new URL(document.querySelector('#language').href);
    language.searchParams.set('stage',links[current].dataset.step);
    document.querySelector('#language').href = language.href;
  }
  links.forEach((link,i) => link.onclick = e => {
    e.preventDefault();
    select(i);
  });
  nav.hidden = false;
  nav.querySelectorAll('button').forEach((button,i) => button.onclick = () => select(current + (i ? 1 : -1)));
  const stage = new URL(location.href).searchParams.get('stage');
  select(Math.max(0,links.findIndex(link => link.dataset.step === stage)));
})();
