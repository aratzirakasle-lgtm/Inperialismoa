import {CASES,EVIDENCE,ERROR_GLOBAL,TOTAL,caseProgress,editDraft,fieldId,progress} from './m3-jury.mjs?v=iturri-bakarra1';
import {SAVE_CONFLICT,SAVE_ERROR} from './m3-jury-session.mjs';
import {sourceArt,TRANSCRIPT} from './m3-jury-sources.mjs?v=iturri-bakarra1';
import {argumentIcon} from './m3-jury-argument-icons.mjs?v=argudioa3';
import {renderMuseumPassport} from './museum-passport.js?v=hirugarren-zigilua1';
import {ROOMS} from './m3-itinerary.mjs?v=jury-nav6';

const art = './assets/m3-jury/';
const views = new WeakMap();
const mounts = new WeakMap();
const num = i => String(i+1).padStart(2,'0');
const pageArt = page => art+'iturriak/'+page+'.webp';
const folderArt = index => art+'iturriak/karpeta-'+(index+1)+'.webp';
// Higher-resolution visual introductions from the existing museum collection; document viewers stay unchanged.
const claimArt = index => ({
  0:'./assets/m3-berlin-original.webp',
  1:'./assets/m3-fachoda-encuentro53.webp',
  5:'./assets/m3-cinema/cuba.webp',
}[index] || folderArt(index));
const miniProgress = filled => '<span class="jury-mini-progress" aria-hidden="true">'+Array.from({length:3},(_,i)=>'<i'+(i<filled?' class="is-filled"':'')+'></i>').join('')+'</span>';
const uiIcon = {
  archive:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v14H3zM2 3h20v4H2zM9 12h6"/></svg>',
  notes:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v15M12 5C8 2 5 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-6-2-10 1z"/></svg>',
  help:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.01"/></svg>',
  undo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h10a6 6 0 0 1 0 12M4 9l5-5M4 9l5 5"/></svg>',
  restart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2 8M3 10V3m0 7h7"/></svg>',
  review:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h6"/></svg>',
};
const withIcon = (id,label) => '<span class="jury-action-icon">'+uiIcon[id]+'</span><span>'+label+'</span>';
const scale = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6v33m-10 1h20M7 14h34M12 14 5 28h14l-7-14Zm24 0-7 14h14l-7-14ZM5 28q7 11 14 0m10 0q7 11 14 0"/><circle cx="24" cy="11" r="3"/></svg>';
const glyph = {
  verdict:scale,
  evidence:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="20" cy="20" r="11"/><path d="m28 28 11 11M16 20h8m-4-4v8"/></svg>',
  argument:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 7h20l7 7v27H11Zm20 0v8h7M17 22h14m-14 6h14m-14 6h10"/></svg>',
};

const directions = [
  ['verdict','Epaia','Erabaki baieztapena egia ala gezurra den.'],
  ['evidence','Frogak','Egin klik erantzuna emateko erabili duzun dokumentuan. Luparekin handitu dezakezu.'],
  ['argument','Argudioa','Hautatu azalpen egokia.'],
];

function button(action,label,style = '',extra = '') {
  return '<button type="button" class="jury-btn '+style+'" data-jury="'+action+'" '+extra+'>'+label+'</button>';
}

function sceneTitle(title,eyebrow = '6. ARIKETA') {
  return '<header class="jury-plaque jury-heading"><span class="jury-emblem">'+scale+'</span><div><p>'+eyebrow+'</p><h2 tabindex="-1">'+title+'</h2></div></header>';
}

function instructions() {
  return '<ol class="jury-steps">'+directions.map(([id,title,body]) =>
    '<li><span class="jury-emblem">'+glyph[id]+'</span><div><b>'+title+'</b><p>'+body+'</p></div></li>'
  ).join('')+'</ol><p>Sei espedienteak nahi duzuen ordenan azter ditzakezue. Amaieran erantzun guztiak batera egiaztatuko dira. Gorriz agertzen diren atalak zuzendu eta berriro egiaztatu.</p>';
}

const feedbackKinds=[['verdict','Epaia'],['evidence','Froga'],['argument','Argudioa']];
const feedbackLabel={correct:'✓ Zuzena',incorrect:'✗ Okerra'};
function feedbackSummary(item,state){
 const feedback=state.feedback||{};
 if(!feedbackKinds.some(([k])=>feedback[fieldId(item,k)]))return '';
 return '<span class="jury-feedback-summary">'+feedbackKinds.map(([k,label])=>{
  const result=feedback[fieldId(item,k)];
  return '<span class="jury-feedback-chip"'+(result?' data-jury-feedback="'+result+'"':'')+'>'+label+': '+(feedbackLabel[result]||'— Egiaztatu gabe')+'</span>';
 }).join('')+'</span>';
}
function paintFeedback(scene,v,state){
 const feedback=state.feedback||{};
 if(v.step!=='case'||!CASES[v.index])return;
 const item=CASES[v.index];
 for(const [kind,label] of feedbackKinds){
  const result=feedback[fieldId(item,kind)],section=scene.querySelector('.jury-'+kind);
  if(!result||!section)continue;
  const title=section.querySelector('.jury-section-state');
  if(title){title.dataset.juryFeedback=result;title.textContent=feedbackLabel[result];title.setAttribute('aria-label',label+' · '+feedbackLabel[result])}
  for(const control of section.querySelectorAll('[data-jury="choose"][aria-pressed="true"]')){
   const target=kind==='evidence'?control.closest('.jury-proof'):control;
   if(target)target.dataset.juryFeedback=result;
   control.setAttribute('aria-label',(control.getAttribute('aria-label')||control.textContent.trim())+' · '+feedbackLabel[result]);
  }
 }
}
function folder(item,index,draft,active,sealed,state) {
  const filled=caseProgress(draft,item);
  return '<button type="button" class="jury-folder'+(active?' is-active':'')+'" data-jury="case" data-index="'+index+'" data-filled="'+filled+'" aria-label="'+num(index)+' · '+item.title+' · '+filled+'/3 beteta"'+(sealed?' disabled':'')+
    '><img src="'+art+'carpeta.webp" alt="" class="jury-folder-art"><span class="jury-folder-face"><span class="jury-folder-no" aria-hidden="true">'+num(index)+
    '</span><b>'+item.title+'</b><img class="jury-folder-print" src="'+claimArt(index)+'" width="400" height="224" alt=""><span class="jury-folder-count">'+filled+'/3 beteta'+miniProgress(filled)+'</span>'+(!sealed?feedbackSummary(item,state):'')+'<span class="jury-folder-open" aria-hidden="true">'+(filled===3?'Berrikusi':'Ireki')+' <span>→</span></span></span>'+
    (sealed?'<img class="jury-folder-seal" src="'+art+'sello-lacre.webp" alt="" style="--jury-delay:'+(index*95)+'ms">':'')+'</button>';
}
function activityBar(draft,actions) {
  const value = progress(draft);
  return '<div class="jury-activity"><div class="jury-meter"><b>Aurrerapena</b><progress aria-label="Ikerketaren aurrerapena" max="'+TOTAL+'" value="'+value+'"></progress><span>'+value+'/'+TOTAL+' beteta</span></div><div class="jury-actions">'+actions+'</div></div>';
}

function casePicker(active,draft) {
  return '<nav class="jury-case-nav" aria-label="Espedienteak">'+CASES.map((item,i) => {
    const filled=caseProgress(draft,item);
    return button('case','<span class="jury-tab-number">'+num(i)+'</span>'+miniProgress(filled),'jury-case-tab',
      'data-index="'+i+'" data-filled="'+filled+'" aria-label="'+num(i)+' · '+item.title+' · '+filled+'/3 beteta"'+(i===active?' aria-current="page"':''));
  }).join('')+'</nav>';
}
function choice(kind,id,label,selected,disabled = false) {
  return button('choose',label,'jury-option','data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+selected+'"'+(disabled?' disabled':''));
}

// The two verdicts have equally weighted illustrations. A gold seal means selected, not correct.
const verdictIcons = {
  egia:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 5h30l10 10v42H12z" fill="#f3dfb2" stroke="#594231" stroke-width="2" stroke-linejoin="round"/><path d="M42 5v10h10" fill="#ce9c53" stroke="#594231" stroke-width="2"/><path d="M19 20h18m-18 7h15m-15 7h12" stroke="#846c4b" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="42" r="15" fill="#488a77" stroke="#285649" stroke-width="2"/><path d="m35 42 5 5 10-12" fill="none" stroke="#fff0d2" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gezurra:'<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 5h30l10 10v42H12z" fill="#f3dfb2" stroke="#594231" stroke-width="2" stroke-linejoin="round"/><path d="M42 5v10h10" fill="#ce9c53" stroke="#594231" stroke-width="2"/><path d="M19 20h18m-18 7h15m-15 7h12" stroke="#846c4b" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="42" r="15" fill="#bb6759" stroke="#823d35" stroke-width="2"/><path d="m37 36 12 12m0-12-12 12" fill="none" stroke="#fff0d2" stroke-width="3.5" stroke-linecap="round"/></svg>',
};
function illustratedChoice(kind,id,label,selected,index) {
  const letter=String.fromCharCode(65+index);
  const icon=kind==='verdict'?verdictIcons[id]:argumentIcon(id);
  return button('choose','<span class="jury-argument-icon" aria-hidden="true">'+icon+'</span>'+
    '<span class="jury-argument-text">'+label+'</span><span class="jury-argument-token" aria-hidden="true">'+
    '<svg viewBox="0 0 32 38"><path class="jury-token-shape" d="M4 2h24v32l-12-7-12 7z"/><path class="jury-token-check" d="m9 16 5 5 10-11"/></svg>'+
    '<span class="jury-token-letter">'+letter+'</span></span>',
    'jury-option jury-argument-card'+(kind==='verdict'?' jury-verdict-card':''),
    'data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+selected+'" aria-label="'+letter+' · '+label+'"');
}
function caseMarkup(v,state,tools) {
  const item = CASES[v.index];
  const ids = state.draft[fieldId(item,'evidence')] || [];
  const proof = item.evidence.map((id,index) => {
    const {page,title} = EVIDENCE[id];
    const on = ids.includes(id);
    return '<article class="jury-proof jury-source-card" data-proof="'+id+'"'+(on?' data-selected="true"':'')+'>'+
      '<button type="button" class="jury-source-select" data-jury="choose" data-kind="evidence" data-id="'+id+'" aria-pressed="'+on+'" aria-label="'+title+' · Aukeratu iturri gisa">'+
      '<span class="jury-source-heading"><span class="jury-source-number">'+String.fromCharCode(65+index)+'</span><span class="jury-source-label">ITURRIA '+(index+1)+'</span><span class="jury-source-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12 5 5L19 7"/></svg></span></span>'+
      '<span class="jury-source-image"><img src="'+sourceArt(id)+'" alt="" decoding="async"></span>'+
      '<span class="jury-source-caption"><span class="jury-source-meta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h8"/></svg>'+page+'. diapositiba</span><b>'+title+'</b><span class="jury-source-hint" aria-hidden="true">'+(on?'AUKERATUTA':'AUKERATU')+' <span>›</span></span></span>'+
      '</button><button type="button" class="jury-source-zoom" data-jury="proof" data-id="'+id+'" aria-label="'+title+' · Handitu" title="Dokumentua handitu">'+glyph.evidence+'<span>Handitu</span></button></article>';
  }).join('');
  const groupTitle = (id,title) => {
    const complete=id==='evidence'?ids.length===1:Boolean(state.draft[fieldId(item,id)]);
    const step={verdict:'01',evidence:'02',argument:'03'}[id];
    return '<h3 class="jury-section-title"><span class="jury-emblem">'+glyph[id]+'</span><span class="jury-section-name"><small>'+step+' · ATALA</small><strong>'+title+'</strong></span><span class="jury-section-state"'+(complete?' data-complete="true"':'')+' aria-label="'+(complete?'Erantzunda':'Erantzun gabe')+'">'+(complete?'✓':'—')+'</span></h3>';
  };
  const nav = (offset,label) => button('case',label,offset===1?'jury-next-action':'jury-secondary','data-index="'+(v.index+offset)+'"'+(!CASES[v.index+offset]?' disabled':''));
  return '<div class="jury-work jury-case"><div class="jury-case-head">'+sceneTitle(item.title,'ESPEDIENTEA · '+num(v.index)+'/06')+casePicker(v.index,state.draft)+'</div>'+
    '<div class="jury-case-paper jury-paper jury-case-modern"><div class="jury-claim" data-claim><img class="jury-claim-print" src="'+claimArt(v.index)+'" width="400" height="224" alt="">'+
    '<div class="jury-claim-copy"><span>Baieztapena</span><p>'+item.claim+'</p></div><div class="jury-claim-counter" aria-label="Espedientearen aurrerapena"><b>'+caseProgress(state.draft,item)+'<small>/3</small></b><span>BETETA</span><span class="jury-claim-segments" aria-hidden="true">'+Array.from({length:3},(_,i)=>'<i'+(i<caseProgress(state.draft,item)?' class="is-filled"':'')+'></i>').join('')+'</span></div></div>'+
    '<div class="jury-case-grid">'+
    '<section class="jury-verdict">'+groupTitle('verdict','Epaia eman')+'<div class="jury-verdict-options" role="group" aria-label="Epaia">'+
    ['Egia','Gezurra'].map((label,index)=>illustratedChoice('verdict',label.toLowerCase(),label,state.draft[fieldId(item,'verdict')]===label.toLowerCase(),index)).join('')+'</div></section>'+
    '<section class="jury-evidence">'+groupTitle('evidence','Frogak')+'<div class="jury-evidence-instruction"><p>Zein dokumentuk lagundu dizu erantzun zuzena aukeratzen? Egin klik hiru iturrietako batean.</p><b aria-label="Aukeratutako iturria">'+ids.length+'/1</b></div>'+
    '<div class="jury-proof-grid" role="group" aria-label="Aukeratu informazio-iturria" data-proof-count="'+item.evidence.length+'">'+proof+'</div></section>'+
    '<section class="jury-argument">'+groupTitle('argument','Argudioa')+'<div class="jury-arguments" role="group" aria-label="Argudioa">'+item.arguments.map(([id,label],index)=>illustratedChoice('argument',id,label,state.draft[fieldId(item,'argument')]===id,index)).join('')+'</div></section>'+
    '</div></div>'+activityBar(state.draft,nav(-1,'← Aurrekoa')+button('archive',withIcon('archive','Espedienteak'),'jury-secondary')+nav(1,'Hurrengoa →')+button('review',withIcon('review','Laburpena'),'jury-secondary'))+tools+'</div>';
}

function review(v,state,tools,canVerify=true) {
  const ready = progress(state.draft) === TOTAL;
  const message = {
    rejected:Object.keys(state.feedback||{}).length?'Berrikusi gorriz markatutako atalak. Berdeak zuzen daude. Sakatu espedientea akatsak zuzentzeko.':ERROR_GLOBAL,
    unavailable:'Egiaztapena ez dago erabilgarri. Saiatu berriro konexioa berreskuratzean.',
    incomplete:'Erantzun gabe dauden atalak bete.',
    conflict:'Taldeko aldaketak ebatzi.', 'save-error':'Ezin izan da lana gorde. Saiatu berriro.',
  }[v.result];
  return '<div class="jury-work jury-review"><div class="jury-review-desk"><img class="jury-review-board" src="'+art+'tablero-decorativo.webp" alt="">'+
    '<div class="jury-review-paper jury-paper"><h2 tabindex="-1">Ikerketaren laburpena</h2>'+
    '<ol class="jury-review-list">'+CASES.map((item,i) => '<li>'+button('case','<span aria-hidden="true">'+num(i)+'</span><b>'+item.title+'</b><small>'+
      caseProgress(state.draft,item)+'/3 beteta</small>'+feedbackSummary(item,state),'jury-review-row','data-index="'+i+'"')+'</li>').join('')+'</ol>'+
    (Object.keys(state.feedback||{}).length?'<p class="jury-feedback-legend" role="status">✓ Berdea: zuzena · ✗ Gorria: okerra · — Egiaztatu gabe. Aldaketak egin ondoren, sakatu Egiaztatu berriro.</p>':'')+(message?'<p class="jury-message" role="alert">'+message+'</p>':!ready?'<p>Erantzun gabe dauden atalak bete.</p>':'')+(!canVerify?'<p class="jury-message">Irakaslearen aurrebista · Zerbitzariko egiaztapena ez dago oraindik erabilgarri.</p>':'')+'</div></div>'+
    activityBar(state.draft,button('archive',v.result==='rejected'?'Espedienteetara itzuli':'Espedienteak','jury-secondary')+
      button('verify',state.checking?'Egiaztatzen…':'Egiaztatu','','aria-busy="'+state.checking+'"'+(!ready||state.checking||state.conflict||!canVerify?' disabled':'')))+tools+'</div>';
}

function toolsMarkup(session) {
  const {save,conflict,checking} = session.state;
  const label = {preview:'Irakaslearen aurrebista · Aldaketak saio honetan bakarrik',pending:'Gordetzeko zain',confirmed:'Gordeta',error:SAVE_ERROR,conflict:SAVE_CONFLICT}[save];
  return '<div class="jury-tools"><div class="jury-actions">'+button('notes',withIcon('notes','Apunteak ikusi'),'jury-secondary')+
    button('help',withIcon('help','Laguntza'),'jury-secondary')+button('undo',withIcon('undo','Desegin'),'jury-secondary',session.canUndo()?'':'disabled')+
    button('restart',withIcon('restart','Berriz hasi'),'jury-secondary',checking?'disabled':'')+'</div><div class="jury-sync"><span role="status">'+label+'</span>'+
    (save==='error'?button('retry','Saiatu berriro','jury-secondary'):'')+
    (conflict?button('local','Nire bertsioa','jury-secondary')+button('remote','Taldearen bertsioa','jury-secondary'):'')+'</div></div>';
}

// A demonstration is presentation only: it never sets session.state.receipt or calls onComplete.
function finale(receipt,museumUrl,{demonstration=false}={}) {
  const preview=demonstration||receipt?.scope==='preview';
  const team=preview?'Probako taldea':receipt.teamName;
  const completedIds=preview?[1,2,3]:[...new Set([...(Array.isArray(receipt.previousMissionIds)?receipt.previousMissionIds:[]).filter(id=>id===1||id===2),3])];
  const passport=renderMuseumPassport({
    teamName:team,completedIds,completedAt:preview?{}:{...receipt.previousCompletedAt,3:receipt.completedAt},
    preview,animate:true,animateMission:3,variant:'ceremony',
  });
  const rooms=demonstration?ROOMS.map((_,i)=>i+1):receipt.rooms;
  const files=rooms.map(id=>'<li><span class="jury-certificate-seal" aria-hidden="true">✓</span><span><small>ARETOA '+String(id).padStart(2,'0')+'</small><strong>'+ROOMS[id-1].title+'</strong></span><small class="jury-certificate-mark">'+(preview?'SIMULAZIOA':'ZIGILATUA')+'</small></li>').join('');
  return '<div class="jury-work jury-mission-ceremony" data-ceremony-preview="'+preview+'"><div class="jury-ceremony-frame">'+
    '<header class="jury-ceremony-header"><span class="jury-ceremony-overline">MUSEOKO ARTXIBOA · III. MISIOA</span><span class="jury-ceremony-label">'+(preview?'IRAKASLEAREN AURREBISTA · EZ DA GORDE':'3. MISIOA GAINDITUTA')+'</span>'+
    '<h2 tabindex="-1">'+(preview?'Hirugarren misioaren amaiera':'Zorionak, ikertzaileak!')+'</h2><p>Inperioen banaketa · Historiaren epaimahaia</p></header>'+
    '<div class="jury-ceremony-layout"><article class="jury-certificate jury-paper"><header><span>IKERKETA HISTORIKOAREN EGIAZTAGIRIA</span><h3>Sei areto, ikerketa bat</h3><div class="jury-victory-ribbon">✦ &nbsp; SEI ARIKETAK OSATUTA &nbsp; ✦</div></header>'+
    '<ol class="jury-certificate-files" aria-label="Sei ikerketa-aretoak">'+files+'</ol><p class="jury-certificate-reflection">Inperioen hedapena, gatazkak eta lurraldeen banaketa ikertu dituzue. Iturri historikoak aztertu eta zuen erabakiak arrazoitu dituzue.</p></article>'+
    '<section class="jury-ceremony-reward"><div class="jury-ceremony-award-title">HIRUGARREN MISIOAREN DOMINA ETA ZIGILUA</div><div class="jury-ceremony-medal"><img src="'+art+'medallon-iii.webp" alt="III. misioaren domina"><span>III. MISIOA</span></div>'+passport+'</section></div>'+
    '<footer class="jury-ceremony-footer"><p>'+(preview?'<strong>Irakaslearen aurrebista.</strong> Zigiluak eta dominak simulatuak dira. Ez da aurrerapenik gordetzen.':'<strong>Hirugarren misioa osatuta.</strong> Taldearen zigilua egiaztatuta dago.')+'<br>4. misioa · Irakaslearen baimenaren zain</p><div class="jury-actions">'+
    (demonstration?'<a class="jury-btn jury-secondary" href="./historiaren-epaimahaia.html?preview=1">6. ariketara itzuli</a>':'')+'<a class="jury-btn" href="'+museumUrl+'">Museora itzuli →</a></div></footer></div></div>';
}

export function renderJuryCeremonyPreview(root,{museumUrl='./index.html?teacherpanel=1'}={}) {
  detachJury(root);
  root.innerHTML='<section class="jury-scene" data-jury-scene="final" aria-label="Hirugarren misioaren amaieraren aurrebista">'+finale(null,museumUrl,{demonstration:true})+'</section>';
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
        '<p>Bost aretoetako ikerketak amaitu dituzue. Baina zuen azken zeregina falta da: historiari buruzko baieztapenak egiaztatzea. Sei espediente dituzue aurrean. Aztertu dokumentuak, bereizi egia eta gezurra, aukeratu informazio-iturria eta arrazoitu zuen erabakia.</p>'+
        '<p>Historialari batek ez du baieztapen bat frogarik gabe sinesten. Prest al zaudete azken epaia emateko?</p>'+
        button('instructions','Hasi ikerketa')+'<img class="jury-letter-seal" src="'+art+'sello-lacre.webp" alt=""></article></div>';
    case 'instructions':
      return '<div class="jury-intro"><article class="jury-paper jury-letter"><h2 tabindex="-1">Nola jokatu</h2>'+instructions()+button('archive','Ulertuta, jarraitu')+'</article></div>';
    case 'archive':
    case 'seals': {
      const sealed = v.step==='seals';
      return '<div class="jury-work jury-archive">'+sceneTitle(sealed?'Espedienteak zigilatuta':'Historiaren epaimahaia')+
        '<div class="jury-folders">'+CASES.map((item,i)=>folder(item,i,state.draft,v.index===i,sealed,state)).join('')+'</div>'+
        (sealed?'<div class="jury-actions jury-ceremony">'+button('final','Jarraitu')+'</div>':
          activityBar(state.draft,button('review','Ikerketaren laburpena'))+tools)+'</div>';
    }
    case 'case': return caseMarkup(v,state,tools);
    case 'review': return review(v,state,tools,session.canVerify());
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
  let modalState, opener, endTimer, verifying=false;
  const getKey = el => el?.dataset.jury ? JSON.stringify([el.dataset.jury,el.dataset.index,el.dataset.kind,el.dataset.id]) : '';
  function focusKey(key) {
    if (!key) return;
    [...scene.querySelectorAll('[data-jury]')].find(el=>getKey(el)===key)?.focus({preventScroll:true});
  }
  function render(reset=false) {
    const active = getKey(document.activeElement);
    scene.dataset.juryScene = v.step;
    scene.innerHTML = markup(v,session,museumUrl);
    paintFeedback(scene,v,session.state);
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
    if (session.state.receipt && !['seals','final'].includes(v.step) && !session.state.checking && !verifying) {if(modal.open)modal.close();go('final');}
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
        verifying=true;
        let result;try{result=await session.submit();}finally{verifying=false;}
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
