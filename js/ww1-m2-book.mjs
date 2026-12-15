import {readProgress,writeProgress} from "./ww1-m2-storage.mjs?v=1";
import { DIARY } from './ww1-m2-e2-logic.mjs';
import { pages, chapters, valid } from './ww1-m2-pages.mjs';
const $ = (s) => document.querySelector(s);
const embedded = parent !== window;
const src = (id) => (id === 'atlas' ? 'assets/m2-e3-mapamundi-mudo-hd.webp' : 'assets/ww1-m2/' + id + '.jpg');
const fresh = () => pages.map((p) => p.rows.map(() => null));
let key,
  initialized = false,
  preview = false,
  answers = fresh(),
  done = 0,
  index = 0,
  token = null,
  zone = null,
  confirmed = false;
const send = (action) => {
  if (embedded) parent.postMessage({ type: 'ww1-m2-book', action, answers }, location.origin);
  else location.assign(action === 'back' ? 'bi-fronte-gerra-bakarra.html' : 'index.html');
};
function save() {
  if (!key) return;
  try {
    if (!writeProgress(key, JSON.stringify({ answers, done }))) throw Error('storage');
    $('#storage').textContent = 'Erantzunak gordeta';
  } catch {
    $('#storage').textContent = 'Ezin izan da gailuan gorde';
  }
}
function init(scope, teacher) {
  if (initialized) return;
  initialized = true;
  preview = teacher === true;
  key = !preview && scope ? 'inperialismoa:ww1:m2:book:v1:' + scope : null;
  $('#storage').textContent = preview ? 'Irakaslearen aurrebista' : 'Gorde gabe';
  if (key) {
    try {
      const draft = JSON.parse(readProgress(key));
      for (const [j, p] of pages.entries()) {
        answers[j] = p.rows.map((r, i) => {
          const v = draft?.answers?.[j]?.[i];
          return Number.isInteger(v) && choices(p, i)[v] !== undefined ? v : null;
        });
        if (!Number.isInteger(draft?.done) || j >= draft.done || !valid(p, answers[j])) break;
        done++;
      }
      $('textarea').value = sessionStorage.getItem(key + ':note') || '';
    } catch {}
  }
  show(done);
}
function choices(p, i) {
  return p.rows[i].length === 2 ? p.bank : p.rows[i][1];
}
function button(text, action, pressed) {
  const el = document.createElement('button');
  el.textContent = text;
  el.onclick = action;
  if (pressed !== undefined) el.setAttribute('aria-pressed', String(pressed));
  return el;
}
function add(parent, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function dialog(title) {
  const body = $('#contents');
  body.replaceChildren();
  $('#heading').textContent = title;
  $('dialog').showModal();
  $('dialog').scrollTop = 0;
  return body;
}
function photo(parent, id, alt) {
  const img = add(parent, 'img', '');
  img.alt = alt;
  img.src = src(id);
  img.onerror = () => {
    img.replaceWith(
      button('Irudia berriro kargatu', (e) => {
        e.target.replaceWith(img);
        img.src = src(id);
      }),
    );
  };
}
function sources() {
  const p = pages[index],
    body = dialog('PDF · ' + p.pdf);
  add(body, 'p', p.source);
  photo(body, p.art, p.alt);
  if (p.extra)
    photo(
      body,
      p.extra,
      p.extra === 'krokisa' ? '69. orrialdeko eskema' : p.extra === 'somme' ? 'Somme' : 'Jutlandiako gudua',
    );
}
/* Only already unlocked documents are mounted. The teacher preview keeps
   the existing simulated answers; no new state, persistence or validation. */
function diaryPhoto(parent, id, alt, type = 'photo') {
  const mount = add(parent, 'div', '');
  mount.className = 'diary-object diary-object--' + type;
  photo(mount, id, alt);
  add(mount, 'span', alt).className = 'diary-object-caption';
  const details = add(mount, 'details', '');
  details.className = 'diary-inspection';
  add(details, 'summary', 'Handitu · ' + alt);
  photo(details, id, alt);
  return mount;
}
function diary() {
  const body = dialog('Jean Moreau · Egunkaria');
  const cover = add(body, 'div', '');
  cover.className = 'diary-cover';
  add(cover, 'small', 'FIKZIO DIDAKTIKOA · REIMSETIK FRONTERA');
  add(cover, 'strong', 'Jean Moreau');
  add(cover, 'span', '1914 — 1916 · Lubakien infernua');
  const intro = add(body, 'p', 'Marnen gelditu da aurrerapena. Ekialdean Errusiak galdu arren, Alemaniak hara bidali ditu tropak. Hemen ere sumatu dugu aldaketa.');
  intro.className = 'diary-preface';
  const names = ['Treneko txartela', 'Telegrama', ...chapters.map((c) => c[2])];
  const entries = [];
  function leaf(title, kind) {
    const entry = add(body, 'article', '');
    entry.className = 'diary-leaf diary-leaf--' + kind;
    entry.dataset.leaf = String(entries.length);
    add(entry, 'b', title).className = 'diary-entry-title';
    entries.push(entry);
    return entry;
  }
  const first = leaf('1914 · Fronterako bidean', 'rail');
  const ticket = add(first, 'div', '');
  ticket.className = 'diary-object diary-object--ticket';
  add(ticket, 'div', 'REIMS    •    MARNE    /    1914').className = 'rail-ticket';
  add(ticket, 'span', 'Treneko txartela').className = 'diary-object-caption';
  add(first, 'div', '').className = 'marne-map diary-map-slip';
  add(first, 'p', 'Gerra laburra izango zela uste genuen. Alemaniarrak Marnen geldiarazi ditugu, baina gerra ez da amaitu. Ez dakit zer izango dugun zain hemendik aurrera.').className = 'diary-handwriting';
  const second = leaf('1914 · Bi fronte, gerra bakarra', 'wire');
  const dispatch = add(second, 'div', '');
  dispatch.className = 'diary-object diary-object--telegram';
  add(dispatch, 'div', '').className = 'telegram-image';
  add(dispatch, 'span', 'Telegrama · 1914').className = 'diary-object-caption';
  add(second, 'p', DIARY).className = 'diary-handwriting';
  const journal = preview ? pages.map((p) => p.rows.map((r) => r.at(-1))) : answers;
  const kinds = ['sketch', 'letter', 'press', 'atlas'];
  for (let j = 0; j < (preview ? chapters.length : Math.floor(done / 3)); j++) {
    const [, year, item, line] = chapters[j];
    const entry = leaf(year + ' · ' + item, kinds[j]);
    const p = pages[j * 3];
    diaryPhoto(entry, p.art, p.alt, j === 0 ? 'sketch' : j === 3 ? 'atlas' : 'photo');
    add(entry, 'p', line).className = 'diary-handwriting';
    if (j === 0) diaryPhoto(entry, 'krokisa', 'Lubakiaren krokisa', 'sketch');
    if (j === 1) {
      const letter = add(entry, 'details', '');
      letter.className = 'diary-letter';
      add(letter, 'summary', 'Reimsera · Etxerako gutuna');
      add(letter, 'p', 'Ama maitea, ' + journal[5].slice(0, 3).map((v, i) => choices(pages[5], i)[v]).join(' ')).className = 'diary-handwriting';
    }
    if (j === 2) {
      const press = add(entry, 'div', '');
      press.className = 'diary-press-pair';
      diaryPhoto(press, 'verdun', 'Verdun · 1916', 'press');
      diaryPhoto(press, 'somme', 'Somme · 1916', 'press');
    }
    if (j === 3) add(entry, 'p', journal[11].map((v, i) => choices(pages[11], i)[v]).join(' ')).className = 'diary-handwriting';
  }

  const tabs = add(body, 'div', '');
  tabs.className = 'leaves';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Egunkariko oroitzapenak');
  const album = add(body, 'div', '');
  album.className = 'album';
  album.tabIndex = 0;
  album.setAttribute('aria-label', 'Jeanen egunkaria');
  entries.forEach((entry, i) => {
    album.append(entry);
    const number = add(entry, 'span', String(i + 1).padStart(2, '0'));
    number.className = 'diary-page-number';
    number.setAttribute('aria-hidden', 'true');
    const tab = add(tabs, 'input', '');
    tab.type = 'button';
    tab.value = names[i];
    tab.setAttribute('aria-label', names[i]);
    tab.onclick = () => go(i);
  });
  const controls = add(body, 'div', '');
  controls.className = 'diary-navigation';
  const previous = add(controls, 'input', '');
  previous.type = 'button';
  previous.value = '← Aurrekoa';
  const count = add(controls, 'span', '');
  count.className = 'diary-count';
  count.setAttribute('aria-live', 'polite');
  const next = add(controls, 'input', '');
  next.type = 'button';
  next.value = 'Hurrengoa →';
  let firstVisible = 0, lastVisible = 0;
  function go(i) {
    const entry = entries[Math.max(0, Math.min(i, entries.length - 1))];
    if (!entry) return;
    const left = entry.getBoundingClientRect().left - album.getBoundingClientRect().left + album.scrollLeft - album.clientLeft;
    album.scrollTo({ left, behavior: 'instant' });
    mark();
  }
  function mark() {
    const bounds = album.getBoundingClientRect();
    const visible = entries.map((entry, i) => {
      const rect = entry.getBoundingClientRect();
      return Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left) > rect.width * .45 ? i : -1;
    }).filter(i => i >= 0);
    if (!visible.length) return;
    firstVisible = visible[0];
    lastVisible = visible.at(-1);
    Array.from(tabs.children).forEach((tab, i) => tab.setAttribute('aria-pressed', String(visible.includes(i))));
    count.textContent = (firstVisible + 1) + (firstVisible === lastVisible ? '' : '–' + (lastVisible + 1)) + ' / ' + entries.length + ' · ' + entries.length + '/6 oroitzapen';
    previous.disabled = firstVisible === 0;
    next.disabled = lastVisible === entries.length - 1;
  }
  previous.onclick = () => go(firstVisible - Math.max(1, lastVisible - firstVisible + 1));
  next.onclick = () => go(lastVisible + 1);
  album.onscroll = mark;
  const resize = new ResizeObserver(mark);
  resize.observe(album);
  $('dialog').addEventListener('close', () => resize.disconnect(), { once: true });
  go(preview ? 0 : entries.length - 1);
}
// The same label can be placed with a pointer, a keyboard or a drop.
const labelType = 'application/x-jean-label';
function linkDrop(el, i) {
  el.ondragover = (e) => {
    if (index < done || !e.dataTransfer.types.includes(labelType)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    el.classList.add('landing');
  };
  el.ondragleave = () => el.classList.remove('landing');
  el.ondrop = (e) => {
    el.classList.remove('landing');
    if (!e.dataTransfer.types.includes(labelType)) return;
    e.preventDefault();
    const v = Number(e.dataTransfer.getData(labelType));
    if (Number.isInteger(v) && pages[index]?.bank?.[v] && answers[index][i] !== v) select(i, v);
  };
}
function select(i, v) {
  if (index < done) return;
  const a = answers[index],
    p = pages[index];
  if (p.rows[i].length === 2 && v !== null) {
    const old = a.findIndex((x, k) => x === v && p.rows[k].length === 2);
    if (old !== -1 && old !== i) a[old] = a[i];
  }
  a[i] = a[i] === v ? null : v;
  token = zone = null;
  save();
  draw();
}
function chooseZone(i) {
  if (token !== null) return select(i, token);
  zone = zone === i ? null : i;
  draw();
}
// A marker gives direct access to the matching evidence and answer field.
function details(i) {
  const p = pages[index];
  const body = dialog(p.rows[i][0]);
  add(body, 'p', p.source);
  const choicesBar = add(body, 'div', '');
  choicesBar.className = 'object-choices';
  choices(p, i).forEach((text, v) => {
    const option = add(choicesBar, 'input', '');
    option.type = 'button';
    option.value = text;
    option.disabled = index < done;
    option.setAttribute('aria-pressed', String(answers[index][i] === v));
    option.onclick = () => {
      $('dialog').close();
      if (answers[index][i] !== v) select(i, v);
    };
  });
  photo(body, p.art, p.alt);
}
function sceneObjects(j) {
  const aside = $('aside');
  aside.querySelectorAll('.object-tools').forEach((el) => el.remove());
  const tools = add(aside, 'div', '');
  tools.className = 'object-tools';
  const object = (label, fn, cls) => {
    const el = button(label, fn);
    el.className = cls;
    tools.append(el);
    return el;
  };
  if (j === 1 || j === 4 || j === 10) {
    pages[j].rows.slice(0, j === 4 ? 3 : 2).forEach(([label], i) => {
      const el = object(label, () => details(i), 'object-label');
      el.dataset.num = i + 1;
    });
  }
  if (j === 2) {
    // Read both original dispatches in place before classifying the features.
    pages[j].source
      .split('\n')
      .slice(0, 2)
      .forEach((copy, i) => {
        const [label, ...rest] = copy.split('. ');
        const el = object('', sources, 'dispatch-slip');
        add(el, 'b', label);
        add(el, 'span', rest.join('. '));
      });
  }
  if (j === 3) {
    pages[j].rows.forEach(([label], i) => {
      const el = object(i + 1, () => details(i), 'letter-open');
      el.setAttribute('aria-label', label);
      el.title = label;
    });
  }
  if (j === 12) {
    const el = object('Irakurri egunkaria', diary, 'desk-diary');
    el.setAttribute('aria-label', 'Irakurri egunkaria');
  }
}
function draw() {
  const p = pages[index],
    a = answers[index],
    locked = index < done,
    body = $('#answers');
  if ([5, 8, 11].includes(index)) {
    const draft = $('#draft');
    draft.replaceChildren();
    add(draft, 'b', ['', 'Ama maitea,', 'Verdun · Somme', '1916ko abendua'][Math.floor(index / 3)]);
    add(draft, 'p', '');
  }
  const focus = document.activeElement?.dataset.focus;
  document.body.dataset.solved = String(locked);
  $('#book').textContent = 'Egunkaria · ' + (preview ? 6 : 2 + Math.floor(done / 3)) + '/6';
  body.replaceChildren();
  $('#feedback').textContent = locked
    ? index % 3 === 2
      ? 'Egunkarian gordeta · ' + chapters[Math.floor(index / 3)][2] + ' · Atala gaindituta'
      : 'Atala gaindituta'
    : zone !== null
      ? p.rows[zone][0]
      : token !== null
        ? 'Hautatu kokalekua.'
        : '';
  $('#next').textContent = locked ? (index === 11 ? 'Egunkaria itxi →' : 'Hurrengoa →') : 'Egiaztatu';
  if (p.bank) {
    const bank = add(body, 'div', '');
    bank.className = 'bank';
    p.bank.forEach((text, v) => {
      const b = button(
        text,
        () => {
          if (zone !== null) return select(zone, v);
          token = token === v ? null : v;
          draw();
        },
        token === v,
      );
      b.disabled = locked;
      b.dataset.focus = 'bank' + v;
      const used = a.findIndex((value, i) => value === v && p.rows[i].length === 2);
      if (used !== -1) b.dataset.assigned = used + 1;
      b.draggable = !locked;
      b.ondragstart = (e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData(labelType, String(v));
      };
      bank.append(b);
    });
  }
  p.rows.forEach(([label], i) => {
    const row = add(body, 'div', '');
    row.className = 'row';
    row.dataset.number = i + 1;
    row.classList.toggle('answered', a[i] !== null);
    if (p.pins && p.rows[i].length === 2) {
      row.onmouseenter = () => $('#pin' + i).classList.add('pointed');
      row.onmouseleave = () => $('#pin' + i).classList.remove('pointed');
    }
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    const options = choices(p, i);
    if (p.rows[i].length === 2) {
      add(row, 'em', String(i + 1));
      add(row, 'span', label);
      const b = button(options[a[i]] || '···', () => chooseZone(i), zone === i);
      b.className = 'slot' + (a[i] !== null ? ' filled' : '');
      b.disabled = locked;
      b.dataset.focus = 'slot' + i;
      b.setAttribute('aria-label', label + ' · ' + b.textContent);
      row.append(b);
      linkDrop(b, i);
      const pin = $('#pin' + i);
      if (pin) {
        pin.classList.remove('pointed');
        linkDrop(pin, i);
        pin.onmouseenter = () => row.classList.add('pointed');
        pin.onmouseleave = () => row.classList.remove('pointed');
        pin.disabled = locked;
        pin.setAttribute('aria-pressed', String(zone === i));
        pin.title = label + ' · ' + b.textContent;
        pin.setAttribute('aria-label', pin.title);
        pin.textContent = i + 1;
        if (a[i] !== null) add(pin, 'span', options[a[i]]).className = 'tag';
        pin.classList.toggle('placed', a[i] !== null);
      }
    } else {
      add(row, 'span', label);
      options.forEach((text, v) => {
        const b = button(text, () => select(i, v), a[i] === v);
        b.disabled = locked;
        b.dataset.focus = i + '-' + v;
        row.append(b);
      });
    }
  });
  document.querySelectorAll('.letter-open,.object-label').forEach((marker, i) => {
    const text = choices(p, i)[a[i]];
    marker.classList.toggle('answered', a[i] !== null);
    marker.title = p.rows[i][0] + (text ? ' · ' + text : '');
    marker.setAttribute('aria-label', marker.title);
  });
  // The chosen fragments are themselves editable in the letter and final report.
  if ($('#draft')) {
    const draft = $('#draft p');
    draft.replaceChildren();
    a.slice(0, index === 5 ? 3 : a.length).forEach((v, i) => {
      const label = v === null ? '………………' : choices(p, i)[v].replace(/^[ABC] · /, '');
      const b = button(label, () => {
        if (v !== null) select(i, v);
        else if (p.bank) chooseZone(i);
        const row = document.querySelectorAll('.row')[i];
        row.querySelector('button').focus();
      });
      b.setAttribute('aria-label', p.rows[i][0] + ' · ' + label);
      b.disabled = locked;
      b.className = 'written-line';
      if (p.bank) linkDrop(b, i);
      draft.append(b, ' ');
    });
  }
  if (focus) document.querySelector('[data-focus="' + focus + '"]')?.focus({ preventScroll: true });
}
function show(j) {
  if (preview) parent.postMessage({ type: 'ww1-m2-position', page: j }, location.origin);
  const changedPage = index !== j;
  index = j;
  token = zone = null;
  const end = j === pages.length,
    n = end ? 6 : 3 + Math.floor(j / 3),
    [name, year, , line] = chapters[n - 3];
  const p = pages[j] || pages.at(-1);
  document.body.dataset.view = end
    ? 'end'
    : [5, 8, 11].includes(j)
      ? 'writing'
      : j === 7
        ? 'press'
        : j === 3
          ? 'notes'
          : p.pins
            ? 'pins'
            : 'archive';
  document.body.dataset.page = j;
  $('.m2-header').dataset.exercise = n;
  $('.m2-header').setAttribute(
    'aria-label',
    'Soldadu baten egunkaria · 2. misioa · Lubakien infernua · ' + n + '. ariketa',
  );
  $('.m2-progress').replaceChildren();
  for (let i = 1; i <= 6; i++) {
    const dot = add($('.m2-progress'), 'span', '');
    dot.style.setProperty('--x', 39.115 + (i - 1) * 6.878 + 'cqw');
    dot.classList.toggle('active', i === n);
    add(dot, 'i', i);
  }
  $('.m2-header-title strong').textContent = n + '. ' + name;
  $('.m2-header-title span').textContent = end ? '1917ko urtarrila' : (j % 3) + 1 + '. atala · ' + year;
  $('#byline').textContent = 'Jean Moreau · ' + (end ? '1917ko urtarrila' : year);
  $('blockquote').textContent = '«' + (end ? line : p.voice) + '»';
  $('#date').textContent = end
    ? '1917 · Ireki gabeko gutuna'
    : year + '   /   ' + ((j % 3) + 1) + ' · 3   /   PDF ' + p.pdf;
  $('h1').textContent = end ? 'Lubakien infernua · Amaiera' : p.title;
  $('#task').textContent = end
    ? 'Sei ariketak osatu dituzu. Ireki egunkaria gordetako oroitzapenak irakurtzeko.'
    : p.task ||
      'Hautatu etiketa eta ukitu ' +
        (p.pins ? 'irudiko zenbakia edo ' : '') +
        'dagokion lerroa. Aldatzeko, aukeratu berriro.';
  document.body.dataset.solved = String(end);
  sceneObjects(j);
  $('#photo').replaceChildren();
  $('figcaption').replaceChildren();
  $('#answers').replaceChildren();
  $('#note').hidden = j !== 5;
  $('#reset').hidden = $('#sources').hidden = end;
  $('#next').disabled = false;
  if (end) {
    photo($('#photo'), 'atlas', 'Jeanen atlasa');
    add($('figcaption'), 'b', 'Jeanen atlasa · 1916');
    add($('figcaption'), 'span', 'Fikzio didaktikoa');
    const archive = add($('#answers'), 'div', '');
    archive.className = 'final-archive';
    add(archive, 'span', '1917ko urtarrila').className = 'final-date';
    add(archive, 'strong', '6/6 oroitzapen').className = 'final-count';
    const reminiscence = add($('#answers'), 'p', line);
    reminiscence.className = 'final-handwriting';
    const envelope = button('Reims · 1917', () => {
      const body = dialog('1917 · Ireki gabeko gutuna');
      const letter = add(body, 'div', '');
      letter.className = 'final-letter';
      add(letter, 'small', 'Fikzio didaktikoa · Jean Moreau');
      add(letter, 'span', 'Reims · 1917ko urtarrila').className = 'final-letter-date';
      add(letter, 'p', line).className = 'final-handwriting';
      add(letter, 'span', 'Jean Moreau').className = 'final-signature';
      photo(letter, 'atlas', 'Jeanen atlasa');
    });
    envelope.className = 'sealed-envelope';
    archive.after(envelope);
    const reopen = button('Irakurri egunkaria', diary);
    reopen.className = 'final-diary-link';
    $('#answers').append(reopen);
    $('#feedback').textContent = confirmed
      ? '2. zigilua baieztatuta'
      : preview
        ? 'Aurrebista · zigilu ofizialik gabe'
        : embedded
          ? 'Zigilua baieztatu gabe'
          : 'Saio lokala · zigilu ofizialik gabe';
    $('#next').textContent = confirmed || preview || !embedded ? 'Operazio gelara' : 'Zigilua eskatu';
  } else {
    if (document.body.dataset.view === 'writing') {
      const draft = add($('#photo'), 'div', '');
      draft.id = 'draft';
      draft.setAttribute('aria-live', 'polite');
      const keepsake = add($('#photo'), 'div', '');
      keepsake.className = 'souvenir';
      photo(keepsake, p.art, p.alt);
    } else if (j === 7) {
      for (const [id, title] of [
        ['verdun', 'A · Verdun'],
        ['somme', 'B · Somme'],
      ]) {
        const clipping = button('', () => {
          const body = dialog(title);
          photo(body, id, title);
          add(body, 'p', p.source.split('\n')[id === 'verdun' ? 0 : 1]);
        });
        photo(clipping, id, title);
        add(clipping, 'b', title + ' ＋');
        $('#photo').append(clipping);
      }
    } else {
      photo($('#photo'), p.art, p.alt);
      if (!p.pins) {
        const lens = button('＋', sources);
        lens.className = 'glass';
        lens.setAttribute('aria-label', p.alt + ' · Handitu');
        $('#photo').append(lens);
      }
    }
    p.pins?.forEach(([x, y], i) => {
      const b = button(i + 1, () => chooseZone(i));
      b.className = 'pin';
      b.id = 'pin' + i;
      Object.assign(b.style, { left: x + '%', top: y + '%' });
      $('#photo').append(b);
    });
    add($('figcaption'), 'b', 'PDF ' + p.pdf + ' · Fikzio didaktikoa');
    $('figcaption').append(
      button(p.extra ? 'Bi irudiak ikusi ＋' : $('#draft') ? 'Agiria ikusi ＋' : 'Handitu ＋', sources),
    );
    draw();
  }
  $('#book').textContent = 'Egunkaria · ' + (preview ? 6 : 2 + Math.floor(done / 3)) + '/6';
  save();
  window.scrollTo(0, 0);
  if (changedPage && !preview && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const scene = $('#photo');
    scene.getAnimations().forEach((a) => a.cancel());
    scene.animate([{ opacity: .84 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
  }
}
$('#next').onclick = () => {
  if (index === pages.length) {
    if (confirmed || preview || !embedded) return send('exit');
    $('#next').disabled = true;
    $('#feedback').textContent = 'Zerbitzariaren zain…';
    send('finish');
    return;
  }
  if (index < done) return show(index + 1);
  if (answers[index].includes(null)) $('#feedback').textContent = 'Osatu eremu guztiak';
  else if (!valid(pages[index], answers[index]))
    $('#feedback').textContent = 'Berrikusi erantzun guztiak eta saiatu berriro';
  else {
    done++;
    token = zone = null;
    save();
    draw();
  }
};
$('#back').onclick = () => {
  if (preview && index) done = index - 1;
  return index ? show(index - 1) : send('back');
};
$('#reset').onclick = () => {
  if (index < done && !confirm('Atal hau eta hurrengoak berriro hasi nahi dituzu?')) return;
  done = index;
  answers = answers.slice(0, index).concat(fresh().slice(index));
  show(index);
};
$('textarea').oninput = (e) => {
  try {
    if (key) sessionStorage.setItem(key + ':note', e.target.value);
  } catch {
    $('#storage').textContent = 'Ezin izan da gorde';
  }
};
$('#sources').onclick = sources;
$('#book').onclick = diary;
$('dialog').addEventListener('close', () => {
  if (preview && !$('dialog').open)
    parent.postMessage({ type: 'ww1-m2-position', page: index }, location.origin);
});
$('#exit').onclick = () => send('exit');
if (!embedded) init('standalone', false);
else
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== parent) return;
    if (e.data?.type === 'ww1-m2-book-init') init(e.data.scope, e.data.preview);
    if (preview && e.data?.type === 'ww1-m2-preview') {
      const j = e.data.page;
      if (!Number.isInteger(j) || j < 0 || j > pages.length + 1) return;
      if ($('dialog').open) $('dialog').close();
      done = Math.min(pages.length, j);
      show(done);
      if (j > pages.length) {
        diary();
        parent.postMessage({ type: 'ww1-m2-position', page: j }, location.origin);
      }
    }
    if (e.data?.type === 'ww1-m2-result' && index === pages.length) {
      confirmed = e.data.ok === true;
      $('#next').disabled = false;
      $('#feedback').textContent = confirmed ? '2. zigilua baieztatuta' : 'Ezin izan da zigilua baieztatu.';
      $('#next').textContent = confirmed ? 'Operazio gelara' : 'Saiatu berriro';
      if (confirmed && !preview) {
        const onward = document.createElement('button');
        onward.textContent = '3. misiora →';
        onward.onclick = () => send('third');
        $('#feedback').append(' ', onward);
      }
    }
  });
