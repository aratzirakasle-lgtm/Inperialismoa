import { chapters, pages } from './ww1-m2-pages.mjs';

const groups = [
  [
    'Fronterako bidean',
    [
      'Schlieffen plana',
      'Benetan gertatutakoa',
      'Jeanen txostena',
      'Marnerako bidean',
      'Jeanen egunkaria',
      'Nire gogoeta',
    ],
  ],
  [
    'Bi fronte, gerra bakarra',
    [
      'Sarrera',
      'Bi fronteak kokatu',
      'Gertaerak eta ondorioak',
      'Jeanen txostena',
      'Ariketa osatuta',
      'Jeanen egunkaria',
    ],
  ],
  ...chapters.map(([name], i) => [name, pages.slice(3 * i, 3 * i + 3).map((p) => p.title)]),
];
groups.at(-1)[1].push('1916ko amaiera', 'Egunkari osoa');
const routes = [
  ['fronterako-bidean.html?v=cartelas1', 'ww1-m2-e1'],
  ['bi-fronte-gerra-bakarra.html?v=cartelas1', 'ww1-m2-e2'],
  ['lubakien-infernua.html?v=cartelas1', 'ww1-m2-book'],
];

export function openPreview(host, onExit, standalone = false) {
  if (host.querySelector('.m2-preview')) return;
  const trigger = document.activeElement;
  const previous = [...host.children].map((node) => [node, node.inert]);
  for (const [node] of previous) node.inert = true;
  const root = document.createElement('section');
  root.className = 'm2-preview';
  root.innerHTML = `<style>
 .m2-preview{position:fixed;inset:0;z-index:10020;display:flex;flex-direction:column;background:#211913;color:#ffe9bc;font:16px Georgia,serif}
 .m2-preview nav{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:7px;background:#302016;border-bottom:1px solid #b38b51}
 .m2-preview :is(button,select){min-height:36px;border:1px solid #b38b51;border-radius:4px;padding:5px 10px;color:inherit;background:#54331e;font:inherit;cursor:pointer}
 .m2-preview select{max-width:31vw;color:#382315;background:#f9e6c1;text-overflow:ellipsis}
 .m2-preview button:disabled{opacity:.45;cursor:default}
 .m2-preview button:enabled:hover{background:#863528}
 .m2-preview :focus-visible{outline:3px solid #ffd470}
 .m2-preview iframe{width:100%;flex:1;min-height:0;border:0}
 .m2-preview output{min-width:4em;text-align:center}
 @media(max-width:950px){.m2-preview nav{font-size:14px}.m2-preview select{flex:1;max-width:47%;min-width:0}.m2-preview b{display:none}}
 @media(max-width:680px){.m2-preview select{order:-1;flex:1 0 100%;max-width:100%;min-height:32px}.m2-preview nav{gap:4px;padding:4px}}
 </style>
 <nav aria-label="Aurrebista · Nabigazio librea"><b>Aurrebista</b>
 <select aria-label="Ariketa"></select><select aria-label="Pantaila"></select>
 <button aria-label="Aurreko pantaila">← Atzera</button><output></output>
 <button aria-label="Hurrengo pantaila">Aurrera →</button><button>Itxi ×</button></nav>`;
  host.append(root);
  const [exercise, screen] = root.querySelectorAll('select');
  const [back, next, exit] = root.querySelectorAll('button');
  const entries = [];
  groups.forEach(([name, titles], g) => {
    exercise.add(new Option('2.' + (g + 1) + ' · ' + name, g));
    titles.forEach((title, i) =>
      entries.push({ g, i, title, route: Math.min(g, 2), page: g < 2 ? i : (g - 2) * 3 + i }),
    );
  });
  let current = -1,
    frame,
    route = -1,
    ready = false;
  function display(n) {
    const item = entries[n];
    if (!item) return;
    current = n;
    exercise.value = item.g;
    screen.replaceChildren();
    entries.forEach(({ g, i, title }, k) => {
      if (g === item.g) screen.add(new Option(i + 1 + '. ' + title, k));
    });
    screen.value = n;
    root.querySelector('output').textContent = n + 1 + ' / ' + entries.length;
    back.disabled = n === 0;
    next.disabled = n === entries.length - 1;
    if (standalone) history.replaceState(null, '', '#' + (n + 1));
  }
  function send() {
    if (ready)
      frame.contentWindow.postMessage(
        { type: 'ww1-m2-preview', page: entries[current].page },
        location.origin,
      );
  }
  function go(n) {
    if (!entries[n]) return;
    display(n);
    if (route !== entries[n].route) {
      frame?.remove();
      ready = false;
      route = entries[n].route;
      const node = (frame = document.createElement('iframe'));
      node.className = 'ww1-m2-frame';
      node.addEventListener('load', () => {
        if (node !== frame) return;
        ready = true;
        node.contentWindow.postMessage({ type: routes[route][1] + '-init', preview: true }, location.origin);
        send();
      });
      node.src = new URL('../' + routes[route][0], import.meta.url);
      root.append(node);
    } else send();
    frame.title = 'Lubakien infernua · ' + entries[n].title;
  }
  function receive(e) {
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    if (e.data?.type === 'ww1-m2-position') {
      const n = entries.findIndex((item) => item.route === route && item.page === e.data.page);
      if (n >= 0 && n !== current) display(n);
    } else if (e.data?.type === routes[route][1]) {
      if (e.data.action === 'exit') close();
      if (e.data.action === 'next') go(entries.findIndex((item) => item.route === route + 1));
      if (e.data.action === 'back') go(entries.findIndex((item) => item.route === route) - 1);
    }
  }
  function cleanup() {
    observer.disconnect();
    window.removeEventListener('message', receive);
  }
  function close() {
    cleanup();
    root.remove();
    for (const [node, inert] of previous) if (node.isConnected) node.inert = inert;
    trigger?.focus();
    onExit();
  }
  const observer = new MutationObserver(() => {
    if (!root.isConnected) cleanup();
  });
  observer.observe(host, { childList: true });
  window.addEventListener('message', receive);
  exercise.onchange = () => go(entries.findIndex((item) => item.g === Number(exercise.value)));
  screen.onchange = () => go(Number(screen.value));
  back.onclick = () => go(current - 1);
  next.onclick = () => go(current + 1);
  exit.onclick = close;
  const start = standalone ? Number(location.hash.slice(1)) - 1 : 0;
  go(entries[start] ? start : 0);
}
