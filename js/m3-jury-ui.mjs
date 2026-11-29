import {CASES,EVIDENCE,ERROR_GLOBAL,TOTAL,FIELDS_PER_CASE,caseProgress,editDraft,fieldId,progress} from './m3-jury.mjs';
import {SAVE_CONFLICT,SAVE_ERROR} from './m3-jury-session.mjs';
import {sourceArt,TRANSCRIPT} from './m3-jury-sources.mjs';
import {renderMuseumPassport} from './museum-passport.js';

const art = './assets/m3-jury/';
const views = new WeakMap();
const mounts = new WeakMap();
const num = i => String(i+1).padStart(2,'0');
const pageArt = page => art+'iturriak/'+page+'.webp';
// Original documents, not enlarged 400px thumbnails. Keep the source intact.
const covers = [
  ['./assets/m3-berlin-karikatura-koloretan.webp','center'],
  ['./assets/m3-fachoda-encuentro53.webp','center'],
  [pageArt(20),'center'],
  [pageArt(21),'center'],
  [pageArt(22),'center'],
  ['./assets/m3-cinema/cuba.webp','center'],
];
const folderArt = index => covers[index][0];
// Decorative illustrations, separate from the full original documents in the reader.
const dossierArt = index => [
  [folderArt(0)],
  [folderArt(1)],
  [sourceArt('E20D')],
  [sourceArt('E21B'),sourceArt('E21P')],
  ['./assets/m3-cinema/japan.webp','./assets/m3-cinema/philippines.webp'],
  [folderArt(5)],
][index];
const exhibitArt = id => ({
  E18:'./assets/m3-berlin-karikatura-koloretan.webp',
  E19:'./assets/m3-fachoda-encuentro53.webp',
}[id] || sourceArt(id));
const scale = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6v33m-10 1h20M7 14h34M12 14 5 28h14l-7-14Zm24 0-7 14h14l-7-14ZM5 28q7 11 14 0m10 0q7 11 14 0"/><circle cx="24" cy="11" r="3"/></svg>';
const glyph = {
  verdict:scale,
  evidence:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="20" r="11"/><path d="m28 28 11 11M16 20h8m-4-4v8"/></svg>',
  argument:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 7h20l7 7v27H11Zm20 0v8h7M17 22h14m-14 6h14m-14 6h10"/></svg>',
};

const directions = [
  ['evidence','Dokumentu historikoak','Aztertu hiru dokumentuak eta hautatu erantzuna hobekien justifikatzen duen iturria.'],
  ['verdict','Epaia','Erabaki baieztapena egia ala gezurra den.'],
  ['argument','Argudioa','Hautatu azalpen egokia.'],
];

function button(action,label,style = '',extra = '') {
  return '<button type="button" class="jury-btn '+style+'" data-jury="'+action+'" '+extra+'>'+label+'</button>';
}

function sceneTitle(title,eyebrow = '6. ARIKETA') {
  return '<header class="jury-plaque jury-heading"><span class="jury-emblem">'+scale+'</span><div><p>'+eyebrow+'</p><h2 tabindex="-1">'+title+'</h2></div><span class="jury-heading-ornament" aria-hidden="true">◆</span></header>';
}

function instructions() {
  return '<ol class="jury-steps">'+directions.map(([id,title,body]) =>
    '<li><span class="jury-emblem">'+glyph[id]+'</span><div><b>'+title+'</b><p>'+body+'</p></div></li>'
  ).join('')+'</ol><p>Sei espedienteak nahi duzuen ordenan azter ditzakezue. Amaieran erantzun guztiak batera egiaztatuko dira.</p>';
}

function folder(item,index,draft,active,sealed) {
  const filled = caseProgress(draft,item);
  return '<button type="button" class="jury-folder'+(active?' is-active':'')+'" data-jury="case" data-index="'+index+'" data-filled="'+filled+'" aria-label="'+num(index)+' · '+item.title+' · '+filled+'/3 beteta"'+(sealed?' disabled':'')+
    '><img src="'+art+'carpeta.webp" alt="" class="jury-folder-art"><span class="jury-folder-face"><span class="jury-folder-top"><span aria-hidden="true" class="jury-folder-no">'+num(index)+'</span><span class="jury-folder-kicker">ESPEDIENTEA</span></span><span class="jury-folder-photo"><img class="jury-folder-print" src="'+folderArt(index)+'" alt="" decoding="async"></span><b>'+item.title+'</b><span class="jury-folder-count"><span class="jury-folder-dots" aria-hidden="true">'+Array.from({length:FIELDS_PER_CASE},(_,i)=>'<i'+(i<filled?' class="is-filled"':'')+'></i>').join('')+'</span><span>'+filled+'/3 beteta</span></span><span class="jury-folder-open" aria-hidden="true">Ireki <span>→</span></span></span>'+
    (sealed?'<img class="jury-folder-seal" src="'+art+'sello-lacre.webp" alt="" style="--jury-delay:'+(index*95)+'ms">':'')+'</button>';
}

function activityBar(draft,actions) {
  const value = progress(draft);
  return '<div class="jury-activity"><div class="jury-meter"><b>Aurrerapena</b><progress aria-label="Ikerketaren aurrerapena" max="'+TOTAL+'" value="'+value+'"></progress><span>'+value+'/'+TOTAL+' beteta</span></div><div class="jury-actions">'+actions+'</div></div>';
}

function casePicker(active) {
  return '<nav class="jury-case-nav" aria-label="Espedienteak">'+CASES.map((item,i) => button('case',num(i),'jury-case-tab','data-index="'+i+'" aria-label="'+num(i)+' · '+item.title+'"'+
    (i===active?' aria-current="page"':''))).join('')+'</nav>';
}

function choice(kind,id,label,selected,disabled = false) {
  return button('choose',label,'jury-option','data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+selected+'"'+(disabled?' disabled':''));
}

const caseDates = ['1884–1885','1898','','','','1898'];
const shortSource = id => {
  const text = TRANSCRIPT[id];
  if (text.length <= 155) return text;
  return text.slice(0,152).replace(/\s+\S*$/,'')+'…';
};
function caseMarkup(v,state,tools) {
  const item = CASES[v.index];
  const filled = caseProgress(state.draft,item);
  const selectedSource = state.draft[fieldId(item,'evidence')];
  const proof = item.evidence.map((id,i) => {
    const {page,title} = EVIDENCE[id];
    return '<article class="jury-exhibit"'+(selectedSource===id?' data-selected="true"':'')+'><button type="button" class="jury-exhibit-open" data-jury="proof" data-id="'+id+'" aria-label="'+title+' · Handitu">'+
      '<span class="jury-exhibit-photo" data-source="'+id+'"><img src="'+exhibitArt(id)+'" alt="" decoding="async"></span>'+
      '<span class="jury-exhibit-copy"><span class="jury-exhibit-kicker">'+(i+1)+'. Dokumentua</span><b>'+title+'</b><span class="jury-exhibit-summary">'+shortSource(id)+'</span><small>'+page+'. diapositiba · Handitu</small></span>'+
      '<span class="jury-exhibit-lens" aria-hidden="true">'+glyph.evidence+'</span></button>'+choice('evidence',id,selectedSource===id?'Iturria hautatuta':'Iturri hau hautatu',selectedSource===id)+'</article>';
  }).join('');
  const plaque = (title,extra='') => '<h3 class="jury-engraved '+extra+'"><span aria-hidden="true">❖</span>'+title+'<span aria-hidden="true">❖</span></h3>';
  const nav = (offset,label) => button('case',label,'jury-secondary','data-index="'+(v.index+offset)+'"'+(!CASES[v.index+offset]?' disabled':''));
  return '<div class="jury-work jury-case jury-immersive"><header class="jury-immersive-header">'+
    button('archive','← Espedienteen artxibora','jury-archive-back')+
    '<div class="jury-museum-title jury-engraved"><span class="jury-museum-scale" aria-hidden="true">'+scale+'</span><div><h2 tabindex="-1">Historiaren epaimahaia</h2><p>Inperialismoa epaiketan</p></div></div>'+
    '<div class="jury-immersive-counter jury-engraved"><b>Espedientea '+(v.index+1)+' / '+CASES.length+'</b>'+casePicker(v.index)+'</div></header>'+
    '<div class="jury-immersive-grid">'+
    '<aside class="jury-dossier"><div class="jury-dossier-stack"><div class="jury-dossier-sheet"><span class="jury-dossier-clip" aria-hidden="true"></span>'+
    '<div class="jury-dossier-stamp">ESPEDIENTEA<br><strong>Nº '+num(v.index)+'</strong></div>'+
    '<h3>'+item.title+'</h3>'+(caseDates[v.index]?'<p class="jury-dossier-date">('+caseDates[v.index]+')</p>':'')+
    '<figure class="jury-dossier-image" data-case="'+item.id+'" data-photo-count="'+dossierArt(v.index).length+'">'+dossierArt(v.index).map(src=>'<span><img src="'+src+'" alt="" decoding="async"></span>').join('')+'</figure>'+
    '<img class="jury-dossier-wax" src="'+art+'sello-lacre.webp" alt=""></div></div>'+
    '<div class="jury-dossier-status"><span>'+filled+'/3 beteta</span><progress aria-label="Espedientearen aurrerapena" max="3" value="'+filled+'"></progress></div></aside>'+
    '<main class="jury-immersive-main">'+
    '<section class="jury-immersive-paper jury-assertion">'+plaque('Baieztapena','jury-burgundy')+'<p>«'+item.claim+'»</p></section>'+
    '<section class="jury-immersive-paper jury-ruling">'+plaque('Epaia: baieztapena…')+'<div class="jury-verdict-options" role="group" aria-label="Epaia">'+
    ['Egia','Gezurra'].map(label=>choice('verdict',label.toLowerCase(),'<span class="jury-verdict-symbol" aria-hidden="true">'+(label==='Egia'?'✓':'✕')+'</span>'+label,state.draft[fieldId(item,'verdict')]===label.toLowerCase())).join('')+'</div></section>'+
    '<section class="jury-immersive-paper jury-reasoning">'+plaque('Argudioa: aukeratu azalpen egokia.')+'<div class="jury-arguments" role="group" aria-label="Argudioa">'+item.arguments.map(([id,label])=>choice('argument',id,label,state.draft[fieldId(item,'argument')]===id)).join('')+'</div></section></main>'+
    '<aside class="jury-exhibit-panel"><h3 class="jury-exhibit-title"><span class="jury-emblem">'+glyph.argument+'</span>Frogak / Dokumentu historikoak</h3><p class="jury-exhibit-intro">Zein dokumentutatik atera duzu erantzuna? Hautatu hiruretatik bat.</p><div class="jury-exhibit-list" role="group" aria-label="Hautatu informazio-iturria">'+proof+'</div></aside>'+
    '</div><div class="jury-immersive-footer"><div class="jury-actions">'+nav(-1,'← Aurrekoa')+button('review','Laburpena','jury-secondary')+nav(1,'Hurrengoa →')+'</div>'+
    button('finish-case','EPAIA BIDALI <span aria-hidden="true">→</span>','jury-submit-case',filled!==FIELDS_PER_CASE?'disabled':'')+'</div>'+tools+'</div>';
}

function review(v,state,tools) {
  const ready = progress(state.draft) === TOTAL;
  const message = {
    rejected:ERROR_GLOBAL,
    unavailable:'Egiaztapena ez dago erabilgarri. Saiatu berriro konexioa berreskuratzean.',
    incomplete:'Erantzun gabe dauden atalak bete.',
  }[v.result];
  return '<div class="jury-work jury-review"><div class="jury-review-desk"><div class="jury-review-display"><img class="jury-review-board" src="'+art+'tablero-decorativo.webp" alt=""><div class="jury-review-medallions" aria-label="Espedienteak">'+CASES.map((item,i)=>button('case','<span>'+num(i)+'</span><small>'+caseProgress(state.draft,item)+'/3</small>','jury-dossier-medallion','data-index="'+i+'" aria-label="'+item.title+' · '+caseProgress(state.draft,item)+'/3 beteta"')).join('')+'</div></div>'+
    '<div class="jury-review-paper jury-paper"><span class="jury-paper-kicker">6. ARIKETA · 06 ESPEDIENTE</span><h2 tabindex="-1">Ikerketaren laburpena</h2>'+
    '<ol class="jury-review-list">'+CASES.map((item,i) => '<li>'+button('case','<span aria-hidden="true">'+num(i)+'</span><b>'+item.title+'</b><small>'+
      caseProgress(state.draft,item)+'/3 beteta</small>','jury-review-row','data-index="'+i+'"')+'</li>').join('')+'</ol>'+
    (message?'<p class="jury-message" role="alert">'+message+'</p>':!ready?'<p>Erantzun gabe dauden atalak bete.</p>':'')+'</div></div>'+
    activityBar(state.draft,button('archive',v.result==='rejected'?'Espedienteetara itzuli':'Espedienteak','jury-secondary')+
      button('verify',state.checking?'Egiaztatzen…':'Egiaztatu','','aria-busy="'+state.checking+'"'+(!ready||state.checking||state.conflict?' disabled':'')))+tools+'</div>';
}

function toolsMarkup(session) {
  const {save,conflict,checking} = session.state;
  const label = {preview:'Irakaslearen aurrebista · Aldaketak saio honetan bakarrik',pending:'Gordetzeko zain',confirmed:'Gordeta',error:SAVE_ERROR,conflict:SAVE_CONFLICT}[save];
  return '<div class="jury-tools"><div class="jury-actions">'+button('notes','Apunteak ikusi','jury-secondary')+
    button('help','Laguntza','jury-secondary')+button('undo','Desegin','jury-secondary',session.canUndo()?'':'disabled')+
    button('restart','Berriz hasi','jury-secondary',checking?'disabled':'')+'</div><div class="jury-sync"><span role="status">'+label+'</span>'+
    (save==='error'?button('retry','Saiatu berriro','jury-secondary'):'')+
    (conflict?button('local','Nire bertsioa','jury-secondary')+button('remote','Taldearen bertsioa','jury-secondary'):'')+'</div></div>';
}

function finale(receipt,museumUrl) {
  const preview = receipt.scope==='preview';
  const passport = renderMuseumPassport({
    teamName:preview?'Irakaslearen aurrebista':receipt.teamName,
    completedIds:preview?[]:[...(Array.isArray(receipt.previousMissionIds)?receipt.previousMissionIds:[]).filter(id=>id===1||id===2),3],
    completedAt:preview?{}:{...receipt.previousCompletedAt,3:receipt.completedAt},
    preview, variant:'ceremony',
  });
  return '<div class="jury-work jury-finale"><div class="jury-plaque jury-award"><img class="jury-medal" src="'+art+'medallon-iii.webp" alt=""><div class="jury-award-copy">'+
    (preview?'<p class="jury-preview">Irakaslearen aurrebista · Proba</p>':'')+'<h2 tabindex="-1">3. misioa osatuta</h2><p class="jury-mission-name">Inperioen banaketa</p>'+
    '<div class="jury-won"><strong>'+receipt.rooms.length+' / 6</strong><ol aria-label="Misioko aretoak">'+receipt.rooms.map(id=>'<li><span class="jury-sr">Aretoa </span>'+id+'<span class="jury-sr"> osatuta</span></li>').join('')+'</ol></div>'+
    '<p>Historiaren epaimahaia gainditu duzue!</p><a class="jury-btn" href="'+museumUrl+'">Museora itzuli</a></div></div><div class="jury-final-passport">'+passport+
    '<p>4. misioa · Irakaslearen baimenaren zain</p></div></div>';
}

function markup(v,session,museumUrl) {
  const state = session.state;
  const tools = toolsMarkup(session);
  switch (v.step) {
    case 'entry':
      return '<div class="jury-entry"><div class="jury-entry-post"><div class="jury-plaque jury-entry-sign"><p>6. ARIKETA</p><span class="jury-emblem">'+scale+'</span>'+
        '<h2 tabindex="-1">Historiaren<br> epaimahaia</h2></div>'+button('enter','Sartu aretoan')+'</div></div>';
    case 'story':
      return '<div class="jury-intro"><article class="jury-paper jury-letter"><span class="jury-emblem">'+scale+'</span><h2 tabindex="-1">Historiaren epaimahaia</h2>'+
        '<p>Bost aretoetako ikerketak amaitu dituzue. Baina zuen azken zeregina falta da: historiari buruzko baieztapenak egiaztatzea.</p><p>Sei espediente dituzue aurrean. Aztertu dokumentuak, hautatu froga egokiena, bereizi egia eta gezurra, eta arrazoitu zuen erabakia.</p>'+
        '<p>Historialari batek ez du baieztapen bat frogarik gabe sinesten.</p><p>Prest al zaudete azken epaia emateko?</p>'+
        button('instructions','Hasi ikerketa')+'<img class="jury-letter-seal" src="'+art+'sello-lacre.webp" alt=""></article></div>';
    case 'instructions':
      return '<div class="jury-intro"><article class="jury-paper jury-letter"><h2 tabindex="-1">Nola funtzionatzen du?</h2>'+instructions()+button('archive','Ulertuta, jarraitu')+'</article></div>';
    case 'archive':
    case 'seals': {
      const sealed = v.step==='seals';
      return '<div class="jury-work jury-archive">'+sceneTitle(sealed?'Espedienteak zigilatuta':'Historiaren epaimahaia')+
        '<div class="jury-archive-desk"><p class="jury-archive-caption">Sei espediente · Aukeratu aztertu nahi duzuena</p><div class="jury-folders">'+CASES.map((item,i)=>folder(item,i,state.draft,v.index===i,sealed)).join('')+'</div></div>'+
        (sealed?'<div class="jury-actions jury-ceremony">'+button('final','Jarraitu')+'</div>':
          activityBar(state.draft,button('review','Ikerketaren laburpena'))+tools)+'</div>';
    }
    case 'case': return caseMarkup(v,state,tools);
    case 'review': return review(v,state,tools);
    case 'final': return finale(state.receipt,museumUrl);
  }
}

function sourceBody({id,page,zoom}) {
  const ids = id ? [id] : Object.keys(EVIDENCE).filter(key => EVIDENCE[key].page===page&&!EVIDENCE[key].full);
  const art = id ? sourceArt(id) : pageArt(page);
  return '<div class="jury-reader" tabindex="0" aria-label="Dokumentu zabaldua"><img src="'+art+'" style="--jury-zoom:'+zoom+'%" alt="'+
    (id?EVIDENCE[id].title:'Inperialismoa · '+page+'. diapositiba')+'"></div><details class="jury-transcript"><summary>Testuaren transkripzioa</summary>'+
    ids.map(key=>'<p>'+TRANSCRIPT[key]+'</p>').join('')+'</details>';
}

export function attachJury(root,session,{museumUrl='./index.html?teacherpanel=1',onComplete=()=>{}} = {}) {
  detachJury(root);
  const v = views.get(session) || {step:'entry',index:-1,result:null};
  if (session.state.receipt) v.step='final';
  views.set(session,v);
  root.innerHTML = '<section aria-label="Historiaren epaimahaia" class="jury-scene"></section><dialog class="jury-modal" aria-labelledby="jury-modal-title"></dialog>';
  const scene = root.firstElementChild;
  const modal = root.lastElementChild;
  const abort = new AbortController();
  const {signal} = abort;
  let modalState, opener, endTimer;
  const getKey = el => el?.dataset.jury ? JSON.stringify([el.dataset.jury,el.dataset.index,el.dataset.kind,el.dataset.id]) : '';
  function focusKey(key) {
    if (!key) return;
    [...scene.querySelectorAll('[data-jury]')].find(el=>getKey(el)===key)?.focus({preventScroll:true});
  }
  function render(reset=false) {
    const active = getKey(document.activeElement);
    scene.dataset.juryScene = v.step;
    scene.innerHTML = markup(v,session,museumUrl);
    if (reset) {
      root.closest('dialog')?.scrollTo(0,0);
      scene.querySelector('h2')?.focus({preventScroll:true});
    } else if (!modal.open) focusKey(active);
  }
  function go(step) {
    if (step==='review') for (const file of ['salon-final.webp','medallon-iii.webp','sello-lacre.webp']) new Image().src=art+file;
    if (step!=='review') v.result=null;
    v.step=step;
    render(true);
  }
  function showModal(state) {
    modalState = state;
    const {type,id,page,zoom} = state;
    if (!modal.open) opener = getKey(document.activeElement);
    const heading = type==='proof' ? EVIDENCE[id].title : {notes:'Apunteak',help:'Nola jokatu',restart:'Ikerketa berriz hasi?'}[type];
    const reader = type==='proof'||type==='notes';
    modal.innerHTML = '<div class="jury-paper jury-modal-paper"><header><div><h3 id="jury-modal-title">'+heading+'</h3>'+
      (reader?'<p>'+page+'. diapositiba</p>':'')+'</div>'+button('close','Itxi','jury-secondary','autofocus')+'</header>'+
      (reader?'<div class="jury-reader-tools">'+(type==='notes'?'<nav class="jury-actions" aria-label="Apunteen diapositibak">'+[18,19,20,21,22].map(n=>
        button('page',n,'jury-secondary','data-page="'+n+'"'+(n===page?' aria-current="page"':'')+' aria-label="'+n+'. diapositiba"')).join('')+'</nav>':'')+
        '<div class="jury-actions" aria-label="Zooma">'+button('smaller','−','jury-secondary','aria-label="Txikitu"'+(zoom===100?' disabled':''))+
        '<span>'+zoom+'%</span>'+button('larger','+','jury-secondary','aria-label="Handitu"'+(zoom===200?' disabled':''))+'</div></div>'+sourceBody(state):
        type==='help'?instructions():'<p>Espedienteetako erantzunak garbituko dira.</p><div class="jury-actions">'+button('close','Utzi','jury-secondary')+
        button('confirm-reset','Berriz hasi')+'</div>')+'</div>';
    if (!modal.open) modal.showModal();
  }
  const unsubscribe = session.subscribe(() => {
    if (session.state.receipt && v.step==='entry') go('final');
    else render();
  });
  modal.addEventListener('close',()=>focusKey(opener),{signal});
  root.addEventListener('click',async event=>{
    const control = event.target.closest('[data-jury]');
    if (!control || control.disabled || !root.contains(control)) return;
    const {jury:action,index,kind,id,page} = control.dataset;
    switch (action) {
      case 'enter': go(progress(session.state.draft)?'archive':'story'); break;
      case 'instructions': go('instructions'); break;
      case 'archive': go('archive'); break;
      case 'case':
        if (!CASES[Number(index)] || session.state.receipt) break;
        v.index=Number(index);
        go('case');
        break;
      case 'review': v.result=null; go('review'); break;
      case 'choose': session.edit(editDraft(session.state.draft,CASES[v.index],kind,id)); break;
      case 'finish-case': {
        if (caseProgress(session.state.draft,CASES[v.index])!==FIELDS_PER_CASE) break;
        const next=CASES.findIndex((item,i)=>i>v.index&&caseProgress(session.state.draft,item)<FIELDS_PER_CASE);
        if(next>=0){v.index=next;go('case');}else go('review');
        break;
      }
      case 'proof': showModal({type:'proof',id,page:EVIDENCE[id].page,zoom:100}); break;
      case 'notes': showModal({type:'notes',page:18,zoom:100}); break;
      case 'page':
        showModal({...modalState,page:Number(page),zoom:100});
        modal.querySelector('[aria-current="page"]').focus();
        break;
      case 'smaller':
      case 'larger':
        showModal({...modalState,zoom:modalState.zoom+(action==='larger'?25:-25)});
        (modal.querySelector('[data-jury="'+action+'"]:enabled') || modal.querySelector('[data-jury="close"]')).focus();
        break;
      case 'help':
      case 'restart': showModal({type:action}); break;
      case 'close': modal.close(); break;
      case 'undo': session.undo(); break;
      case 'confirm-reset': session.reset(); modal.close(); v.index=-1; go('archive'); break;
      case 'retry': await session.flush(); break;
      case 'local':
      case 'remote': session.resolve(action); break;
      case 'verify': {
        const result = await session.submit();
        if (signal.aborted) return;
        if (result!=='approved') {
          v.result=result;
          if (v.step==='review') render(true);
          break;
        }
        onComplete(session.state.receipt);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) { go('final'); break; }
        go('seals');
        endTimer=setTimeout(()=>go('final'),1500);
        break;
      }
      case 'final': clearTimeout(endTimer); go('final'); break;
    }
  },{signal});
  render();
  if (!session.state.receipt) void session.load();
  mounts.set(root,()=>{
    abort.abort();
    unsubscribe();
    clearTimeout(endTimer);
    if (session.state.receipt) v.step='final';
  });
}

export function detachJury(root) {
  mounts.get(root)?.();
  mounts.delete(root);
}
