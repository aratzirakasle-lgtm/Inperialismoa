import {localCheck} from './ww1-m2-formative.mjs';
import { DIARY } from './ww1-m2-e2-logic.mjs';
import { pages, chapters, valid } from './ww1-m2-pages.mjs';
import { restoreBookDraft } from './ww1-m2-grade-store.mjs';
const $ = (s) => document.querySelector(s);
const embedded = parent !== window;
const src = (id) => (id === 'atlas' ? 'assets/m2-e3-mapamundi-mudo-hd.webp' : 'assets/ww1-m2/' + id + (['frantzia-g3','itsasoa-g3'].includes(id) ? '.svg' : '.jpg'));
const fresh = () => pages.map((p) => p.rows.map(() => null));
let key,
  preview = false,
  answers = fresh(),
  done = 0,
  index = 0,
  token = null,
  zone = null,
  confirmed = false,
  shared = false,
  syncText = '',
  grading = false,
  pendingGrade = null, formative = false, lastGradeCheck = null;
const send = (action) => {
  if (embedded) parent.postMessage({ type: 'ww1-m2-book', action, answers }, location.origin);
  else location.assign(action === 'back' ? 'bi-fronte-gerra-bakarra.html' : 'index.html');
};
function save() {
  if (!key) return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ answers, done }));
    $('#storage').textContent = shared ? (syncText || 'Taldearen lana gordetzen…') : 'Saio honetan gordeta';
  } catch {
    $('#storage').textContent = 'Ezin izan da gailuan gorde';
  }
  if (shared) parent.postMessage({type:'ww1-m2-book',action:'draft',state:{answers,done}},location.origin);
}
function init(scope, teacher, draft, sync, message, officialGrade, official, observe=false) {
  preview = teacher;
  formative=!preview&&embedded&&observe===true;
  lastGradeCheck=null;
  shared = !preview && embedded && sync === true;
  grading = !preview && embedded && officialGrade === true;
  pendingGrade = null;
  syncText = shared && typeof message === 'string' ? message : '';
  key = !preview && scope ? 'inperialismoa:ww1:m2:book:v1:' + scope : null;
  $('#storage').textContent = preview ? 'Irakaslearen aurrebista' : 'Gorde gabe';
  if (key) {
    try {
      draft = draft ?? JSON.parse(sessionStorage.getItem(key));
      $('textarea').value = sessionStorage.getItem(key + ':note') || '';
    } catch {}
  }
  const restored = restoreBookDraft(pages,valid,key?draft:null,official,grading);
  answers=restored.answers;
  done=restored.done;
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
let dialogTrigger=null;
function dialog(title) {
  const body = $('#contents');
  body.replaceChildren();
  $('#heading').textContent = title;
  dialogTrigger=document.activeElement;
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
if (p.art === 'frantzia-g3' || p.art === 'itsasoa-g3') {
  add(body, 'p', 'Kokapen-mapa didaktikoa · Natural Earth. Jatorrizko erreferentzia behean dago.');
  add(body, 'h3', 'Aurreko mapa · Erreferentzia osagarria');
  photo(body, p.art === 'frantzia-g3' ? 'frantzia' : 'itsasoa', p.art === 'frantzia-g3' ? 'Mendebaldeko frontearen aurreko mapa, gaztelaniaz' : 'Jutlandiako guduaren aurreko mapa, ingelesez');
}
if (p.extra)
    photo(
      body,
      p.extra,
      p.extra === 'krokisa' ? '69. orrialdeko eskema' : p.extra === 'somme' ? 'Cheshire erregimentuko soldaduak Sommeko lubaki batean, Ovillers-la-Boisselle, 1916ko uztaila' : 'Jutlandiako gudua',
    );
}
function diary() {
  const body = dialog('Jean Moreau · Egunkaria');
  add(body, 'p', 'Fikzio didaktikoa · Reimsetik frontera');
  add(body, 'h3', '1914 · Mapa eta telegrama');
  add(
    body,
    'p',
    'Marnen gelditu da aurrerapena. Ekialdean Errusiak galdu arren, Alemaniak hara bidali ditu tropak. Hemen ere sumatu dugu aldaketa.',
  );
  const first = add(body, 'article', '');
  add(first, 'b', '1914 · Fronterako bidean');
  add(first, 'div', 'REIMS    •    MARNE    /    1914').className = 'rail-ticket';
  add(first, 'div', '').className = 'marne-map';
  add(
    first,
    'p',
    'Gerra laburra izango zela uste genuen. Alemaniarrak Marnen geldiarazi ditugu, baina gerra ez da amaitu. Ez dakit zer dugun zain hemendik aurrera.',
  );
  const second = add(body, 'article', '');
  add(second, 'b', '1914 · Bi fronte, gerra bakarra');
  add(second, 'div', '').className = 'telegram-image';
  add(second, 'p', DIARY);
  const journal = preview ? pages.map((p) => p.rows.map((r) => r.at(-1))) : answers;
  for (let j = 0; j < (preview ? chapters.length : Math.floor(done / 3)); j++) {
    const entry = add(body, 'article', ''),
      [, year, item, line] = chapters[j];
    add(entry, 'b', year + ' · ' + item);
    photo(entry, pages[j * 3].art, pages[j * 3].alt);
    add(entry, 'p', line);
    if (j === 0) photo(entry, 'krokisa', 'Lubakiaren krokisa');
    if (j === 1)
      add(
        entry,
        'p',
        'Ama maitea, ' +
          journal[5]
            .slice(0, 3)
            .map((v, i) => choices(pages[5], i)[v])
            .join(' '),
      );
    if (j === 2) {
      photo(entry, 'verdun', 'Soldaduak Verdun inguruko lubakietan, 1916ko uztaila');
      photo(entry, 'somme', 'Cheshire erregimentuko soldaduak Sommeko lubaki batean, Ovillers-la-Boisselle, 1916ko uztaila');
    }
    if (j === 3) add(entry, 'p', journal[11].map((v, i) => choices(pages[11], i)[v]).join(' '));
  }
  const entries = Array.from(body.querySelectorAll('article'));
  if (entries.length) {
    const tabs = add(body, 'div', '');
    tabs.className = 'leaves';
    const album = add(body, 'div', '');
    album.className = 'album';
    entries.forEach((entry, i) => {
      album.append(entry);
      const tab = add(tabs, 'input', '');
      tab.type = 'button';
      tab.value = ['Treneko txartela', 'Telegrama', ...chapters.map((c) => c[2])][i];
      tab.onclick = () =>
        album.scrollTo({
          left: entry.offsetLeft - album.offsetLeft,
          behavior: 'instant',
        });
    });
    const mark = () => {
      const leaf = Math.round(album.scrollLeft / entries[0].offsetWidth);
      Array.from(tabs.children).forEach((tab, i) =>
        tab.setAttribute(
          'aria-pressed',
          String(i >= leaf && i < leaf + Math.round(album.clientWidth / entries[0].offsetWidth)),
        ),
      );
    };
    album.onscroll = mark;
    album.tabIndex = 0;
    album.setAttribute('aria-label', 'Jeanen egunkaria');
    if (!preview) album.scrollLeft = album.scrollWidth;
    mark();
  }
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
      if (used !== -1) {b.dataset.assigned = used + 1;b.setAttribute('aria-label',text+' · '+(used+1)+'. lerroan');}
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
        b.setAttribute('aria-label',label+' · '+text);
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
  if (focus) {const target=document.querySelector('[data-focus="'+focus+'"]');if(target&&!target.disabled)target.focus({preventScroll:true});else if(!$('#next').disabled)$('#next').focus({preventScroll:true});}
}
function show(j,moveFocus=false) {
  if (preview) parent.postMessage({ type: 'ww1-m2-position', page: j }, location.origin);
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
  $('#byline').textContent = 'Jean Moreau · ' + year;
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
    add($('#answers'), 'p', line);
    const envelope = button('Reims · 1917', () => {
      const body = dialog('1917 · Ireki gabeko gutuna');
      add(body, 'p', line);
      photo(body, 'atlas', 'Jeanen atlasa');
    });
    envelope.className = 'sealed-envelope';
    $('#answers').prepend(envelope);
    $('#answers').append(button('Irakurri egunkaria', diary));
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
          const body = dialog(title + ' · Albistea');
          photo(body, id, id === 'somme' ? 'Cheshire erregimentuko soldaduak Sommeko lubaki batean, Ovillers-la-Boisselle, 1916ko uztaila' : 'Soldaduak Verdun inguruko lubakietan, 1916ko uztaila');
          add(body, 'p', p.source.split('\n')[id === 'verdun' ? 0 : 1]);
          add(body, 'p', id === 'somme' ? 'Somme: Cheshire erregimentuko soldaduak, Ovillers-la-Boisselle, 1916ko uztaila (IWM Q 3990; Wikimedia Commons, domeinu publikoa).' : 'Verdun ingurua, 1916ko uztaila (Agence Rol, 47402; Gallica / Bibliothèque nationale de France; Wikimedia Commons, domeinu publikoa). Lubakiaren kokaleku zehatza ez dago dokumentatuta.');
        });
        photo(clipping, id, id === 'somme' ? 'Cheshire erregimentuko soldaduak Sommeko lubaki batean, Ovillers-la-Boisselle, 1916ko uztaila' : 'Soldaduak Verdun inguruko lubakietan, 1916ko uztaila');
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
  if(moveFocus)$('h1').focus({preventScroll:true});
}
$('#next').onclick = () => {
  if (pendingGrade !== null) return;
  if (index === pages.length) {
    if (confirmed || preview || !embedded) return send('exit');
    $('#next').disabled = true;
    $('#feedback').textContent = 'Zerbitzariaren zain…';
    send('finish');
    return;
  }
  if (index < done) return show(index + 1,true);
  if (answers[index].includes(null)) $('#feedback').textContent = 'Osatu eremu guztiak.';
  else if (!valid(pages[index], answers[index])) {
    localCheck(formative,'ww1-m2-book',3+Math.floor(index/3),1+index%3,false);
    lastGradeCheck=null;
    $('#feedback').textContent = 'Berrikusi erantzun guztiak eta saiatu berriro.';
  } else if (grading && index % 3 === 2) {
    const signature=JSON.stringify([index,answers[index]]);
    if(lastGradeCheck!==signature)localCheck(formative,'ww1-m2-book',3+Math.floor(index/3),1+index%3,true);
    lastGradeCheck=signature;
    pendingGrade = 3 + Math.floor(index / 3);
    $('#next').disabled = true;
    $('#feedback').textContent = 'Zerbitzariaren zain…';
    parent.postMessage({type:'ww1-m2-book',action:'grade',exercise:pendingGrade,
      answers:answers.slice(index-2,index+1)},location.origin);
  } else {
    localCheck(formative,'ww1-m2-book',3+Math.floor(index/3),1+index%3,true);
    lastGradeCheck=null;
    done++;
    token = zone = null;
    save();
    draw();
  }
};
$('#back').onclick = () => {
  if (preview && index) done = index - 1;
  return index ? show(index - 1,true) : send('back');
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
  if(!$('dialog').open&&dialogTrigger?.isConnected&&(document.activeElement===document.body||$('dialog').contains(document.activeElement)))dialogTrigger.focus({preventScroll:true});
  dialogTrigger=null;
  if (preview && !$('dialog').open)
    parent.postMessage({ type: 'ww1-m2-position', page: index }, location.origin);
});
$('#exit').onclick = () => send('exit');
if (!embedded) init('standalone', false);
else
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== parent) return;
    if (e.data?.type === 'ww1-m2-book-init') init(e.data.scope,e.data.preview,e.data.draft,e.data.sync,e.data.message,e.data.grading,e.data.official,e.data.formative);
    if (shared && e.data?.type === 'ww1-m2-sync-status') {syncText=typeof e.data.message==='string'?e.data.message:'';$('#storage').textContent=syncText;}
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
    if (grading && e.data?.type === 'ww1-m2-grade-result' && pendingGrade !== null && e.data.exercise === pendingGrade) {
      if (e.data.status === 'pending') return;
      pendingGrade = null;
      $('#next').disabled = false;
      if (e.data.status === 'completed') {
        done = index+1;
        token = zone = null;
        save(); draw();
      } else $('#feedback').textContent = e.data.message;
    }
    if (e.data?.type === 'ww1-m2-result' && index === pages.length) {
      confirmed = e.data.ok === true;
      $('#next').disabled = false;
      $('#feedback').textContent = confirmed ? '2. zigilua baieztatuta' : e.data.reason === 'incomplete' ? 'Sei ariketak zerbitzarian baieztatu behar dira.' : 'Ezin izan da zigilua baieztatu.';
      $('#next').textContent = confirmed ? 'Operazio gelara' : 'Saiatu berriro';
    }
  });
