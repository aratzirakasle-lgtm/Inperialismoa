import {PHOTO_SOURCES, photoLocal} from './m3-cinema-photos.mjs?v=urratsez2';
import * as M from './m3-cinema.mjs?v=urratsez2';
import { finalStory, intros, preview, screenMarkup, stage, stories, photoURL, preloadPhotos } from './m3-cinema-animation.mjs?v=urratsez2';

const sourceFiles = new WeakMap();
const mounted = new WeakMap();
const guideSeen = new WeakSet();
const icons = {
  film: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M7 5v14m10-14v14M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
  notes: '<path d="M12 5Q7 1 3 4v15q5-3 9 0 4-3 9 0V4q-4-3-9 1Zm0 0v14"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  skip: '<path d="m5 5 10 7-10 7zm13 0v14"/>',
  reset: '<path d="M4 5v6h6m-6 0a8 8 0 1 1 2 7"/>',
  shield: '<path d="M12 3q4 3 8 3v5q0 6-8 10-8-4-8-10V6q4 0 8-3Z"/>',
  replayIntro: '<path d="M4 5v6h6m-6 0a8 8 0 1 1 2 7m5-10 5 3-5 3z"/>',
  beam: '<path d="m2 4 9 6-3 3zm20 0-9 6 3 3zM12 14v8M8 17h8"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${icons[name]}</svg>`;
const projectorMarkup = `<div class="cinema-projector" aria-hidden="true">
  <div class="cinema-beam"></div><div class="cinema-dust"><i></i><i></i><i></i><i></i><i></i><i></i></div>
  <div class="cinema-reel reel-top"><i></i></div><div class="cinema-reel reel-back"><i></i></div><div class="cinema-strip"></div>
  <div class="cinema-projector-body"></div>
</div>`;

const filmLabel = film => film.id.toUpperCase() + ' FILMA';
function filmCard(film) {
  return `<button data-cinema-film="${film.id}" class="cinema-film" type="button">
    <span class="cinema-film-art shot-${film.poster}" aria-hidden="true"></span>
    <span class="cinema-film-label">${filmLabel(film)}</span>
    <span class="cinema-film-status"></span><span class="cinema-seal" aria-hidden="true" hidden>✓</span>
  </button>`;
}

const answerArt = {
  "jp": [
    "m3-cinema/answers/jp.svg"
  ],
  "ru": [
    "m3-cinema/answers/ru.svg"
  ],
  "us": [
    "m3-cinema/answers/us.svg"
  ],
  "formosa": [
    "m3-cinema/formosa.webp"
  ],
  "puerto-rico": [
    "m3-cinema/puerto-rico.webp"
  ],
  "siberia": [
    "m3-cinema/siberia.webp"
  ],
  "himalaya-india": [
    "m3-cinema/himalaya.webp"
  ],
  "cuba-puerto-rico": [
    "m3-cinema/cuba.webp",
    "m3-cinema/puerto-rico.webp"
  ],
  "libya-eritrea": [
    "m3-enigma-hd89/libya.webp",
    "m3-enigma-hd89/eritrea.webp"
  ],
  "cape-verde": [
    "m3-enigma-hd89/capeverde.webp"
  ],
  "china": [
    "m3-cinema/china.webp"
  ],
  "sahara": [
    "m3-enigma-hd89/sahara.webp"
  ],
  "siberia-india": [
    "m3-cinema/siberia.webp",
    "m3-cinema/himalaya.webp"
  ],
  "philippines-puerto-rico": [
    "m3-cinema/philippines.webp",
    "m3-cinema/puerto-rico.webp"
  ],
  "formosa-korea": [
    "m3-cinema/formosa.webp",
    "m3-cinema/korea.webp"
  ],
  "annex": [
    "m3-cinema/answers/annex.svg"
  ],
  "transfer": [
    "m3-cinema/answers/transfer.svg"
  ],
  "control": [
    "m3-cinema/answers/control.svg"
  ],
  "war-1898": [
    "m3-cinema/answers/war.svg"
  ],
  "berlin-1884": [
    "m3-cinema/answers/conference.svg"
  ],
  "fachoda-1898": [
    "m3-cinema/answers/rivalry.svg"
  ],
  "angola-mozambique": [
    "m3-enigma-hd89/angola.webp",
    "m3-enigma-hd89/mozambique.webp"
  ],
  "cuba": [
    "m3-cinema/cuba.webp"
  ],
  "manchuria": [
    "m3-cinema/manchuria.webp"
  ],
  "china-russia": [
    "m3-cinema/china.webp",
    "m3-cinema/answers/ru.svg"
  ],
  "spain-portugal": [
    "m3-cinema/answers/es.svg",
    "m3-cinema/answers/pt.svg"
  ],
  "belgium-italy": [
    "m3-cinema/answers/be.svg",
    "m3-cinema/answers/it.svg"
  ]
};
function answerIllustration(id) {
  const photoIds = {'libya-eritrea':['libya','eritrea'],'china-russia':['china','ru'],'spain-portugal':['spain','portugal'],'belgium-italy':['belgium','italy']};
  const sources = photoIds[id] || (PHOTO_SOURCES[id] ? [id] : answerArt[id]);
  if (!sources) throw new Error('Missing answer illustration: '+id);
  return '<span class="cinema-answer-art'+(sources.length>1?' cinema-answer-pair':'')+'" aria-hidden="true">'+sources.map(src=>{
    const photo = PHOTO_SOURCES[src];
    const path = photo ? photoLocal(src) : src === 'china' ? './assets/m3-cinema/china.webp' : './assets/'+src;
    return '<img class="cinema-answer-image'+(photo || src.endsWith('.webp') || src==='china'?' cinema-answer-photo':'')+'" src="'+path+'"'+(photo?' data-photo-id="'+src+'"':'')+' alt="" decoding="async" draggable="false">';
  }).join('')+'</span>';
}
function controlsMarkup(film) {
  return film.fields.map((field, index) => {
    const mechanical = field.device === 'lever' || field.device === 'switch';
    const direct = field.device === 'buttons';
    const options = field.options.map(([id, label]) => `<button type="button" data-cinema-option="${id}"
      title="${label}" aria-label="${label}" aria-pressed="false">${answerIllustration(id)}<span class="cinema-answer-label">${label}</span></button>`).join('');
    const deviceIcon = field.device === 'shield' ? icon('shield') : field.device === 'beams' ? icon('beam') : '';
    const mechanism = direct ? `<div class="cinema-direct" role="group" aria-label="${field.title} · Aukerak">${options}</div>` :
      `<div class="cinema-mechanics">
        <div class="cinema-hardware">
          <button class="cinema-dial" data-cinema-dial type="button" aria-label="${field.title} · Hurrengo aukera"><span>${deviceIcon}</span></button>
          <button type="button" class="cinema-actuator ${mechanical ? 'cinema-lever' : ''}" data-cinema-act title="Ikusi hautatutako eszena: ${field.action}" aria-label="Ikusi hautatutako eszena: ${field.action}">
            <i aria-hidden="true"></i><b><span class="cinema-preview-glyph" aria-hidden="true">${icon('play')}</span>${field.action}</b>
          </button>
        </div>
        <div class="cinema-device-right"><output class="cinema-choice cinema-accessible-choice" aria-live="polite">Hautatu…</output>
          <div class="cinema-options" role="group" aria-label="${field.title} · Aukerak">${options}</div>
        </div>
      </div>`;
    return `<section class="cinema-control" data-cinema-field="${field.id}" data-device="${field.device}">
      <div class="cinema-control-title"><span aria-hidden="true">${String(index + 1).padStart(2,'0')}</span><h3>${field.title}</h3></div>
      ${mechanism}
    </section>`;
  }).join('');
}

function markup() {
  return `<section class="m3-cinema cinema-premium3" data-cinema-build="urratsez2" aria-labelledby="cinema-title">
    <header class="cinema-heading">
      <div><h2 id="cinema-title">5. Inperialismoa mugimenduan</h2><p>Berreraiki historiaren hiru filmak</p></div>
      <button type="button" class="cinema-brass" data-cinema-notes>${icon('notes')} 22. diapositiba ikusi</button>
    </header>
    <p class="cinema-instruction"><span>Irakurri 22. diapositiba · Aukeratu · Ikusi eszena · Egiaztatu</span><button type="button" data-cinema-help>Nola jokatu?</button></p>
    <div class="cinema-room">
      <aside class="cinema-shelf" aria-label="Filmategia">
        <h3>${icon('film')} <span>Filmategia</span></h3>
        <div class="cinema-films">${M.FILMS.map(filmCard).join('')}</div>
        <section class="cinema-progress" aria-label="Filmen egoera">
          <h3>Filmen egoera</h3><p data-cinema-decisions></p><progress max="12" value="0" aria-label="Erabakiak"></progress><p data-cinema-count></p>
        </section>
        ${projectorMarkup}
      </aside>
      <div class="cinema-work">
        ${screenMarkup()}
        <div class="cinema-desk">
          <div class="cinema-editbar"><h3 data-cinema-edit-title></h3>
            <ol class="cinema-flow" aria-label="Filmaren urratsak">
              <li data-flow-step="intro">1. Ikusi sarrera</li>
              <li data-flow-step="identity">2. Asmatu potentzia</li>
              <li data-flow-step="film">3. Berreraiki filma</li>
            </ol>
            <span data-cinema-feedback role="status"></span>
            <div class="cinema-transport" aria-label="Proiekzioaren kontrolak">
              <button type="button" data-cinema-replay aria-label="Errepikatu" title="Errepikatu">${icon('play')}</button>
              <button type="button" data-cinema-pause aria-label="Pausatu" title="Pausatu">${icon('pause')}</button>
              <button type="button" data-cinema-skip aria-label="Saltatu" title="Saltatu">${icon('skip')}</button>
            </div>
          </div>
          <div class="cinema-montage" aria-label="Muntaketa-lerroa"></div>
          <div class="cinema-controls"></div>
          <div class="cinema-actions">
            <button type="button" class="cinema-secondary" data-cinema-reset>${icon('reset')} Berriz hasi</button>
            <p class="cinema-identity-feedback" role="status"></p>
            <div>
              <button type="button" class="cinema-secondary" data-cinema-intro>${icon('replayIntro')} SARRERA BERRIRO IKUSI</button>
              <button type="button" class="cinema-brass" data-cinema-identity>EGIAZTATU POTENTZIA</button>
              <button type="button" class="cinema-brass" data-cinema-check hidden>EGIAZTATU</button>
              <button type="button" class="cinema-brass" data-cinema-next hidden>Hurrengo filma →</button>
              <button type="button" class="cinema-brass" data-cinema-final disabled>Azken proiekzioa</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <dialog class="cinema-guide-dialog" aria-labelledby="cinema-guide-title">
      <header><span>FILMATEGIA · 3 FILM / 12 ERABAKI</span><h3 id="cinema-guide-title">Zure lana: historia berreraiki</h3><p>Hiru film osatu behar dituzu, lau erabaki film bakoitzean.</p></header>
      <ol>
      <li><img class="cinema-guide-art" src="./assets/m3-cinema/guide/intro.webp" alt="" width="96" height="96" decoding="async"><b>Ikusi sarrera.</b><span>Irakurri pantailako pista. Sarrera berriz ikus dezakezu, eta 22. diapositiba kontsulta dezakezu.</span></li>
      <li><img class="cinema-guide-art" src="./assets/m3-cinema/guide/identify.webp" alt="" width="96" height="96" decoding="async"><b>Asmatu potentzia.</b><span>Aukeratu potentzia, sakatu MUNTATU eta ikusi eszena osorik. Gero, EGIAZTATU POTENTZIA.</span></li>
      <li><img class="cinema-guide-art" src="./assets/m3-cinema/guide/build.webp" alt="" width="96" height="96" decoding="async"><b>Berreraiki filma.</b><span>Hautatu eta sakatu ▶ duen palanka edo botoia. Ikusi eszena osorik. Kubako plakek zuzenean abiarazten dute eszena.</span></li>
      <li><img class="cinema-guide-art" src="./assets/m3-cinema/guide/verify.webp" alt="" width="96" height="96" decoding="async"><b>Egiaztatu erabaki bakoitza.</b><span>Eszena amaitzean, sakatu EGIAZTATU. ✓ Zuzen: hurrengo galdera irekitzen da. × Oker: aldatu aukera eta ikusi eszena berria. Lortu 4/4 filma proiektatzeko.</span></li>
      </ol>
      <p class="cinema-guide-last">Filmak irudikapen historikoak dira. Hiru filmak osatutakoan, azken proiekzioa ikus dezakezu. <a href="./docs/m3-cinema-photos.html" target="_blank" rel="noopener">Argazkien iturriak eta lizentziak</a>.</p>
      <footer><button type="button" class="cinema-secondary" data-cinema-help-notes>22. diapositiba ikusi</button><button type="button" class="cinema-brass" data-cinema-help-close autofocus>HASI / JARRAITU</button></footer>
    </dialog>
    <dialog class="cinema-notes-dialog" aria-labelledby="cinema-notes-title">
      <header><h3 id="cinema-notes-title">22. diapositiba · Jatorrizko apunteak</h3><button type="button" aria-label="Itxi" data-notes-close>×</button></header>
      <div class="cinema-notes-tools" hidden><button type="button" data-notes-zoom aria-pressed="false">Handitu</button></div>
      <div class="cinema-source" hidden><img alt="22. diapositiba · Errusia, Estatu Batuak eta Japonia"></div>
      <div class="cinema-source-fallback" hidden><p>22. diapositiba ez dago jokoan txertatuta. Erabili irakasleak emandako apunteak. PDFa gailuan baduzu, hautatu hemen 22. orrialdea irekitzeko.</p>
        <label>Apunteen PDFa <input type="file" accept="application/pdf,.pdf" data-notes-file></label>
        <a data-notes-link target="_blank" rel="noopener" hidden>Ireki 22. diapositiba ↗</a>
      </div>
    </dialog>
    <dialog class="cinema-reset-dialog" aria-labelledby="cinema-reset-title"><form method="dialog">
      <h3 id="cinema-reset-title">Muntaketa berriz hasi?</h3><p>Hiru filmetako erabakiak eta zigiluak ezabatuko dira.</p>
      <div><button value="cancel" autofocus>Utzi</button><button value="confirm">Berriz hasi</button></div>
    </form></dialog>
  </section>`;
}

const statuses = {
  neutral: ['–','Hautatu gabe'], selected:['●','Egiaztatu gabe'],
  pending: ['–','Erabakia falta da'], right: ['✓','Zuzen'], wrong: ['×','Oker'],
  locked: ['–','Blokeatuta'],
};
const identityCopy = {
  prompt: 'Lehenik sarrera ikusi eta potentzia identifikatu behar duzu.',
  locked: 'Lehenik potentzia asmatu behar duzu.',
  wrong: 'Ez da zuzena. Irakurri pista berriro eta saiatu berriz.',
  right: 'Potentzia zuzen identifikatuta.',
};
export function attachCinema(container, state, onChange=()=>{}, options={}) {
  const server=options.server;let decisionChecking=false;
  const serverLocked=()=>{const s=server?.state();return decisionChecking||!!(s&&(s.completedAt||s.checking||s.conflicts.length));};
  detachCinema(container);
  preloadPhotos();
  container.innerHTML = markup();
  const root = container.querySelector('.m3-cinema');
  const $ = query => root.querySelector(query);
  const all = query => [...root.querySelectorAll(query)];
  const controls = $('.cinema-controls');
  const montage = $('.cinema-montage');
  const notes = $('.cinema-notes-dialog');
  const guide = $('.cinema-guide-dialog');
  const reset = $('.cinema-reset-dialog');
  const replay = $('[data-cinema-replay]');
  const pause = $('[data-cinema-pause]');
  const skip = $('[data-cinema-skip]');
  const abort = new AbortController();
  const reelElements = all('.cinema-reel i');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let film, lastPreview, playbackKind, savedSourceUrl, drag, dragHandledAt = -Infinity;
  let reels = [];

  function projector(playing, paused) {
    if (reducedMotion.matches) return;
    if (playing && !reels.some(({spinning}) => spinning)) {
      reels = reelElements.map((reel, i) => {
        const current = getComputedStyle(reel).transform;
        const start = current === 'none' ? 'rotate(0deg)' : current;
        reels[i]?.animation.cancel();
        return {spinning:true, animation:reel.animate(
          [{transform:start + ' rotate(0deg)'},{transform:start + ' rotate(360deg)'}],
          {duration: i === 0 ? 1000 : 720, iterations:Infinity},
        )};
      });
    }
    if (playing) {
      for (const {animation} of reels) {
        if (paused) animation.pause();
        else animation.play();
      }
    } else if (reels.some(({spinning}) => spinning)) {
      reels = reelElements.map((reel,i) => {
        const start = getComputedStyle(reel).transform;
        reels[i].animation.cancel();
        return {spinning:false, animation:reel.animate(
          [{transform:start + ' rotate(0deg)'},{transform:start + ' rotate(110deg)'}],
          {duration:540,easing:'cubic-bezier(.1,.6,.37,1)',fill:'forwards'},
        )};
      });
    }
  }

  const view = stage(root, ({playing, paused, kind}) => {
    playbackKind = kind;
    if (film) paint();
    replay.disabled = playing || (!lastPreview && !state.completed.includes(state.active));
    pause.disabled = !playing;
    skip.disabled = !playing || kind === 'draft';
    pause.setAttribute('aria-label',paused ? 'Jarraitu' : 'Pausatu');
    pause.title = paused ? 'Jarraitu' : 'Pausatu';
    pause.innerHTML = icon(paused ? 'play' : 'pause');
    projector(playing, paused);
  });

  function paint(notify=true) {
    const progress = M.filmProgress(state,film);
    const introPlaying = playbackKind === 'intro';
    const current = M.currentField(state,film);
    const step = !progress.intro_seen || introPlaying ? 'intro' : progress.identity_correct ? 'film' : 'identity';
    for (const item of all('[data-flow-step]')) {
      if (item.dataset.flowStep === step) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    }
    $('[data-cinema-edit-title]').textContent =
      (progress.identity_correct ? film.name : filmLabel(film)) + ' · ' + (progress.film_complete ? 'OSATUTA' : 'MUNTAKETA');
    const total = M.FILMS.reduce((sum, item) => sum + M.filmProgress(state,item).configured, 0);
    for (const item of M.FILMS) {
      const card = $(`[data-cinema-film="${item.id}"]`);
      const stats = M.filmProgress(state,item);
      card.disabled = !M.available(state,item.id);
      card.setAttribute('aria-pressed',String(item.id === state.active));
      card.querySelector('.cinema-film-label').textContent = stats.identity_correct ? item.name : filmLabel(item);
      card.querySelector('.cinema-film-status').textContent = card.disabled ? 'Blokeatuta' :
        stats.film_complete ? 'Berreskuratuta' : stats.film_checked ? stats.right + ' / 4 zuzen' : stats.configured + ' / 4 erabaki';
      card.querySelector('.cinema-seal').hidden = !stats.film_complete;
    }
    for (const [i, field] of film.fields.entries()) {
      const node = controls.children[i];
      const selected = state.answers[field.id];
      const index = field.options.findIndex(([id]) => id === selected);
      const verified = state.results[field.id] === 'right';
      const locked = !verified && field.id !== current?.id;
      const disabled = serverLocked() || introPlaying || !progress.intro_seen || progress.film_complete || verified || locked;
      const result = locked ? 'locked' : state.results[field.id] || (selected ? 'selected' : 'neutral');
      const watched = M.previewSeen(state,field.id);
      const [mark, description] = result === 'selected' ? (watched ? ['▶','Eszena ikusita'] : ['▷','Ikusi eszena']) : statuses[result];
      const frame = montage.children[i];
      frame.dataset.result = result;
      frame.querySelector('i').textContent = mark;
      frame.querySelector('span').textContent = locked ? (!progress.identity_correct && i === 1 ? identityCopy.locked : 'Aurrekoa egiaztatu') : description;
      if (locked) node.setAttribute('aria-describedby','cinema-lock-'+field.id);
      else node.removeAttribute('aria-describedby');
      node.dataset.result = result;
      node.dataset.watched = String(watched);
      node.dataset.needsPreview = String(Boolean(selected && !watched && !disabled));
      node.style.setProperty('--turn', (index < 0 ? -45 : index * 68 - 68) + 'deg');
      const display = node.querySelector('output');
      if (display) display.textContent = field.options[index]?.[1] || 'Hautatu…';
      for (const option of node.querySelectorAll('[data-cinema-option]')) {
        const chosen = option.dataset.cinemaOption === selected;
        option.setAttribute('aria-pressed', String(chosen));
        option.dataset.verdict = chosen && ['right','wrong'].includes(result) ? result : 'neutral';
        option.disabled = disabled;
      }
      const dial = node.querySelector('[data-cinema-dial]');
      if (dial) dial.disabled = disabled;
      const lever = node.querySelector('[data-cinema-act]');
      if (lever) { lever.disabled = !selected || disabled; lever.setAttribute('aria-describedby',i===0?'cinema-watch-help':'cinema-watch-help'); }
    }
    $('[data-cinema-decisions]').textContent = total + ' / 12 erabaki osatuta';
    $('.cinema-progress progress').value = total;
    $('[data-cinema-count]').textContent = state.completed.length + ' / 3 film berreskuratuta';
    $('[data-cinema-feedback]').textContent = progress.film_complete ? '4/4 zuzen · Filma osatuta' :
      progress.film_checked ? progress.right + '/4 zuzen · Berrikusi' : progress.configured + '/4 aukeratuta';
    const status = $('.cinema-identity-feedback');
    const wrong = current && state.results[current.id] === 'wrong';
    const statusKey = wrong ? 'wrong' : progress.identity_correct ? 'right' : 'prompt';
    status.dataset.status = statusKey;
    const message = !progress.identity_correct ? identityCopy[statusKey] :
      progress.film_complete ? '4/4 zuzen. Filma osatuta!' :
      wrong ? 'Ez da zuzena. Aldatu aukera eta ikusi eszena berria.' :
      progress.right + '/4 zuzen · ' + current.title + ' Aukeratu, ikusi eszena eta egiaztatu.';
    if (status.textContent !== message) status.textContent = message;

    const identityCheck = $('[data-cinema-identity]');
    identityCheck.hidden = progress.identity_correct;
    identityCheck.disabled = serverLocked() || introPlaying || playbackKind === 'draft' || !M.readyToCheck(state,film,true);
    const filmCheck = $('[data-cinema-check]');
    filmCheck.hidden = !progress.identity_correct || progress.film_complete;
    filmCheck.disabled = serverLocked() || introPlaying || playbackKind === 'draft' || !M.readyToCheck(state,film);
    const watchHelp = $('[data-cinema-feedback]');
    watchHelp.id = 'cinema-watch-help';
    if (!progress.film_complete) {
      const watched = current && M.previewSeen(state,current.id);
      watchHelp.textContent = watched ? 'Eszena ikusita · EGIAZTATU' : 'Ikusi uneko eszena';
      watchHelp.title = 'Aukeratu eta ikusi eszena osorik egiaztatu aurretik.';
      identityCheck.title = filmCheck.title = watched ? 'Egiaztatu uneko galdera' : 'Lehenik aukeratutako eszena osorik ikusi.';
    }
    $('[data-cinema-next]').hidden = !progress.film_complete || state.active === 'c';
    const remote=server?.state(),final=$('[data-cinema-final]');
    final.disabled = !M.finished(state)||!!(remote?.checking||remote?.conflicts.length);
    if(server){final.textContent=remote.completedAt?'Azken proiekzioa':remote.checking?'Egiaztatzen…':'Egiaztatu eta proiektatu';$('[data-cinema-reset]').disabled=serverLocked();if(remote.completedAt||remote.checking||remote.conflicts.length||server.message())$('[data-cinema-feedback]').textContent=remote.completedAt?'✓ Zerbitzarian zigilatuta':remote.checking?'Zerbitzarian egiaztatzen…':remote.conflicts.length?'Taldeko aldaketak ebatzi.':server.message();}
    $('.cinema-desk').dataset.complete = progress.film_complete;
    if(server&&notify)onChange();
  }

  function rest() {
    const {intro_seen, identity_correct, film_complete} = M.filmProgress(state,film);
    const clue = intro_seen && !identity_correct ? intros[film.id].clue : '';
    view.idle(film,film_complete,identity_correct ? film.name : filmLabel(film),clue);
  }

  function playIntro() {
    root.dataset.finale = 'false';
    if(!serverLocked())M.markIntroSeen(state,film.id);
    view.play(intros[film.id].frames,'intro',rest);
  }

  function openFilm(focus = false, waitForGuide = false) {
    film = M.FILMS.find(item => item.id === state.active);
    lastPreview = null;
    root.dataset.finale = 'false';
    controls.innerHTML = controlsMarkup(film);
    for (const img of controls.querySelectorAll('[data-photo-id]')) {
      const fallback = () => { if (img.dataset.fallback) return; img.dataset.fallback='true'; img.src=PHOTO_SOURCES[img.dataset.photoId].url; };
      img.addEventListener('error',fallback,{once:true});
      if (img.complete && !img.naturalWidth) fallback();
    }
    montage.innerHTML = film.fields.map(({title,id}) =>
      `<div class="cinema-montage-frame"><i aria-hidden="true"></i><b>${title}</b><span id="cinema-lock-${id}"></span></div>`).join('');
    paint();
    if (waitForGuide || M.filmProgress(state,film).intro_seen) rest();
    else playIntro();
    if (focus) $(`[data-cinema-film="${film.id}"]`).focus();
  }

  function seeDraft(field) {
    const id = state.answers[field.id];
    const selected = field.options.find(([option]) => option === id);
    if (serverLocked() || !selected || playbackKind === 'intro' || state.completed.includes(state.active) || M.currentField(state,film)?.id !== field.id) return;
    lastPreview = {field, option:id, frames:preview(field,...selected)};
    const mechanism = $(`[data-cinema-field="${field.id}"]`);
    const knob = mechanism.querySelector('[data-cinema-act] i');
    if (knob && !reducedMotion.matches) {
      knob.getAnimations().forEach(animation => animation.cancel());
      knob.animate(
        [{transform:'rotate(-28deg)'},{transform:'rotate(48deg)'},{transform:'rotate(-28deg)'}],
        {duration:380,easing:'ease-in-out'},
      );
    }
    view.play(lastPreview.frames, 'draft', () => { if(!serverLocked())M.markPreviewSeen(state,field.id,id); rest(); paint(); });
  }

  function setOption(field, value) {
    if (serverLocked() || !M.configure(state,field.id,value)) return;
    lastPreview = null;
    paint();
    rest();
  }

  function showNotes() {
    view.pause();
    notes.showModal();
    const image = $('.cinema-source img');
    const fallback = $('.cinema-source-fallback');
    const officialSource = container.closest('[data-cinema-source]')?.dataset.cinemaSource;
    if (!officialSource) {
      fallback.hidden = false;
      return;
    }
    if (image.hasAttribute('src')) return;
    image.addEventListener('load', () => {
      $('.cinema-source').hidden = $('.cinema-notes-tools').hidden = false;
      fallback.hidden = true;
    }, {signal:abort.signal, once:true});
    image.addEventListener('error', () => { fallback.hidden = false; }, {signal:abort.signal, once:true});
    image.src = officialSource;
  }

  function setSource(file) {
    if (savedSourceUrl) URL.revokeObjectURL(savedSourceUrl);
    savedSourceUrl = URL.createObjectURL(file);
    const link = $('[data-notes-link]');
    link.href = savedSourceUrl + '#page=22';
    link.hidden = false;
  }

  function closeFinal() {
    root.dataset.finale = 'false';
    view.endCard();
  }

  async function verifyDecision(identityOnly){
    if(decisionChecking||serverLocked()||!M.readyToCheck(state,film,identityOnly))return null;
    const field=M.currentField(state,film),filmId=film.id,value=state.answers[field.id];
    decisionChecking=true;root.dataset.verifying='true';paint(false);
    try{if(typeof options.checkDecision!=='function')throw Error('no verifier');const approved=await options.checkDecision(field.id,value);if(abort.signal.aborted||state.active!==filmId||M.currentField(state,film)?.id!==field.id||state.answers[field.id]!==value)return null;if(typeof approved!=='boolean')throw Error('invalid verdict');return identityOnly?M.checkIdentity(state,filmId,approved):M.checkFilm(state,filmId,approved);}
    catch{if(!abort.signal.aborted){decisionChecking=false;paint(false);$('[data-cinema-feedback]').textContent='Ezin izan da egiaztatu. Saiatu berriro.';}return null;}
    finally{decisionChecking=false;delete root.dataset.verifying;if(!abort.signal.aborted)paint(false);}
  }
  root.addEventListener('click', async event => {
    const button = event.target.closest('button');
    if (!button || button.disabled || decisionChecking) return;
    const {dataset} = button;
    const control = button.closest('[data-cinema-field]');
    const field = film.fields.find(item => item.id === control?.dataset.cinemaField);
    if ('cinemaHelp' in dataset) {
      view.pause();
      guide.showModal();
    } else if ('cinemaHelpClose' in dataset) {
      guide.close();
    } else if ('cinemaHelpNotes' in dataset) {
      guide.close();
      showNotes();
    } else if (dataset.cinemaFilm) {
      if (dataset.cinemaFilm !== state.active && M.selectFilm(state,dataset.cinemaFilm)) openFilm();
    } else if (dataset.cinemaOption) {
      setOption(field,dataset.cinemaOption);
      if (field.device === 'buttons') seeDraft(field);
    } else if ('cinemaDial' in dataset) {
      const previous = field.options.findIndex(([id]) => state.answers[field.id] === id);
      setOption(field,field.options[(previous + 1) % field.options.length][0]);
    } else if ('cinemaAct' in dataset) {
      if (event.detail === 0 || performance.now() - dragHandledAt > 450) seeDraft(field);
    } else if ('cinemaIntro' in dataset) {
      playIntro();
    } else if ('cinemaIdentity' in dataset) {
      const correct = await verifyDecision(true);if(correct===null)return;
      paint();
      rest();
      if (correct) controls.children[1].querySelector('[data-cinema-option]').focus({preventScroll:true});
    } else if ('cinemaCheck' in dataset) {
      const correct = await verifyDecision(false);if(correct===null)return;
      lastPreview = null;
      dragHandledAt = -Infinity;
      paint();
      rest();
      if (correct && state.completed.includes(film.id)) {
        onChange();
        (state.active === 'c' ? $('[data-cinema-final]') : $('[data-cinema-next]')).focus({preventScroll:true});
        view.play(stories[film.id],'film',rest);
      } else if (correct) {
        onChange();
        const next = M.currentField(state,film);
        controls.querySelector('[data-cinema-field="'+next.id+'"] [data-cinema-option]')?.focus({preventScroll:true});
      }
    } else if ('cinemaNext' in dataset) {
      const next = M.FILMS[M.FILMS.indexOf(film) + 1];
      if (next && M.selectFilm(state,next.id)) openFilm(true);
    } else if ('cinemaFinal' in dataset && M.finished(state)) {
      const project=()=>{if(abort.signal.aborted)return;root.dataset.finale='true';view.play(finalStory,'final',closeFinal);};
      if(server&&!server.state().completedAt)void server.submit().then(ok=>{if(ok)project();});else project();
    } else if ('cinemaReplay' in dataset) {
      root.dataset.finale = 'false';
      if (state.completed.includes(state.active)) view.play(stories[film.id],'film',rest);
      else if (lastPreview) seeDraft(lastPreview.field);
    } else if ('cinemaPause' in dataset) {
      if (root.dataset.paused === 'true') view.resume();
      else view.pause();
    } else if ('cinemaSkip' in dataset) {
      if (playbackKind === 'final') closeFinal();
      else { root.dataset.finale = 'false'; rest(); }
    } else if ('cinemaNotes' in dataset) {
      showNotes();
    } else if ('notesClose' in dataset) {
      notes.close();
    } else if ('notesZoom' in dataset) {
      const zoomed = $('.cinema-source').classList.toggle('is-zoomed');
      button.setAttribute('aria-pressed',String(zoomed));
      button.textContent = zoomed ? 'Txikitu' : 'Handitu';
    } else if ('cinemaReset' in dataset) {
      view.pause();
      reset.returnValue = '';
      reset.showModal();
    }
  }, {signal:abort.signal});

  controls.addEventListener('keydown', event => {
    const dial = event.target.closest('[data-cinema-dial]');
    if (!dial || dial.disabled || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const field = film.fields.find(item => item.id === dial.closest('[data-cinema-field]').dataset.cinemaField);
    const index = field.options.findIndex(([id]) => id === state.answers[field.id]);
    const step = ['ArrowRight','ArrowUp'].includes(event.key) ? 1 : -1;
    const next = index < 0 ? (step > 0 ? 0 : field.options.length - 1) :
      (index + step + field.options.length) % field.options.length;
    setOption(field,field.options[next][0]);
  }, {signal:abort.signal});

  controls.addEventListener('pointerdown', event => {
    const lever = event.target.closest('.cinema-lever:not(:disabled)');
    if (!lever || event.button !== 0) return;
    lever.setPointerCapture(event.pointerId);
    drag = {lever, id:event.pointerId, x:event.clientX, y:event.clientY};
  }, {signal:abort.signal});
  controls.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const {lever,x,y} = drag;
    drag = null;
    if (Math.hypot(x - event.clientX,y - event.clientY) < 12) return;
    dragHandledAt = performance.now();
    const field = film.fields.find(item => item.id === lever.closest('[data-cinema-field]').dataset.cinemaField);
    seeDraft(field);
  }, {signal:abort.signal});
  controls.addEventListener('lostpointercapture', () => { drag = null; }, {signal:abort.signal});

  function startIntroAfterGuide() {
    if (!guide.open && !notes.open && !M.filmProgress(state,film).intro_seen) playIntro();
  }
  guide.addEventListener('close',startIntroAfterGuide,{signal:abort.signal});
  notes.addEventListener('close',startIntroAfterGuide,{signal:abort.signal});

  $('[data-notes-file]').addEventListener('change', event => {
    const file = event.target.files[0];
    if (!file) return;
    sourceFiles.set(state,file);
    setSource(file);
  }, {signal:abort.signal});
  if (sourceFiles.has(state)) setSource(sourceFiles.get(state));

  reset.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const choice = event.submitter?.value;
    reset.close(choice);
    if (choice !== 'confirm'||serverLocked()) return;
    Object.assign(state,M.createCinema());
    openFilm(true);
    onChange();
  }, {signal:abort.signal});

  container._cinemaSync=(remote=false)=>{if(abort.signal.aborted)return;if(remote){view.stop();openFilm(false,guide.open||notes.open||serverLocked());}else paint(false);};
  mounted.set(container, () => {
    container._cinemaSync=null;
    abort.abort();
    view.stop();
    for (const {animation} of reels) animation.cancel();
    if (savedSourceUrl) URL.revokeObjectURL(savedSourceUrl);
    root.remove();
  });
  const firstVisit = !guideSeen.has(state);
  openFilm(false,firstVisit);
  if (firstVisit) queueMicrotask(() => {
    // The museum opens the parent dialog after mounting the console.
    if (abort.signal.aborted) return;
    guideSeen.add(state);
    guide.showModal();
  });
}

export function detachCinema(container) {
  mounted.get(container)?.();
  mounted.delete(container);
}
