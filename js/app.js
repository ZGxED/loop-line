(function (root) {
  const LL = root.LL, { $, $$, S } = LL, main = $('#main'); let end = null;
  const TITLES = { sandbox: 'Sandbox', exam: 'Mock exam', tomorrow: 'Exam tomorrow' };
  function route() {
    end?.(); end = null; const [path, query] = location.hash.replace(/^#\/?/, '').split('?'), [id, tab] = path.split('/');
    const known = S[id] || TITLES[id]; document.title = `${S[id]?.name || TITLES[id] || 'Cryptography you can ride'} | Loop Line`;
    end = S[id] ? LL.station(main, id, tab, query) : (LL.pages[known ? id : 'home'])(main) || null;
    $$('.top nav a').forEach((a) => (a.getAttribute('href') === `#/${TITLES[id] ? id : ''}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  const b = $('#theme'), set = (t) => { document.documentElement.dataset.theme = t; b.textContent = t === 'dark' ? 'Light' : 'Dark'; b.setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} mode`); try { localStorage.setItem('loop:theme', t); } catch { /* private mode */ } };
  set(document.documentElement.dataset.theme || 'light'); b.onclick = () => set(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); route();
})(globalThis);
