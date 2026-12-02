import {createRoomEntryRecorder} from './m3-observation-entry.mjs?v=phase7-2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { ARROWS, createAudit, changeScope, reverseArrow, swapLegend, score, seal, complete, snapshotAudit, restoreAudit } from './m3-map-audit.mjs?v=m3-fase6-neutral1';
import { CLUES, CARDS, SLOTS, CARTOON_PAGES, QUIZ, quizScore, quizReady, quizComplete, chooseQuiz, sealQuiz, createCartoon, observe, selectCard, place, activateSlot, remove as removeCartoonAnswer, resetPage, ready as cartoonReady, score as cartoonScore, sealCartoon, completeCartoon } from './m3-cartoon.mjs?v=m3-fase6-neutral1';
import { itineraryHeaderMarkup } from './m3-itinerary.mjs?v=jury-persist1';
import {createMission3RoomStore,createMission3Rpc} from './m3-team-store.mjs?v=m3-feedback2';
import {createFeedback,mark,legend} from './m3-formative-feedback.mjs?v=1';
import {berlinDraft,restoreBerlinDraft} from './m3-berlin-draft.mjs?v=m3-fase6-neutral1';
import {mountMission3ClassProgress} from './m3-classroom-progress.mjs?v=m3-museoa1';
import {createEnigma,finished as enigmaFinished} from './m3-enigma.mjs?v=m3-fase6-enigma1';
import {attachEnigma,detachEnigma} from './m3-enigma-ui.mjs?v=feedback2';
import {enigmaDraft,restoreEnigmaDraft} from './m3-enigma-draft.mjs?v=m3-fase6-enigma1';
const enigma=createEnigma();
import { createAtlas, finished as atlasFinished } from './m3-atlas.mjs?v=m3-fase6-atlas1';
import { attachAtlas, detachAtlas } from './m3-atlas-ui.mjs?v=feedback2';
import {atlasDraft,restoreAtlasDraft} from './m3-atlas-draft.mjs?v=m3-fase6-atlas1';
const atlas=createAtlas();
import { finished as fachodaFinished, createFachoda } from './m3-fachoda.mjs?v=m3-fase6-fachoda1';
import { attachFachoda, detachFachoda } from './m3-fachoda-ui.mjs?v=feedback2';
import {fachodaDraft,restoreFachodaDraft} from './m3-fachoda-draft.mjs?v=m3-fase6-fachoda1';
const fachoda=createFachoda();
import { createCinema, finished as cinemaFinished } from './m3-cinema.mjs?v=m3-fase6-cine1';
import { attachCinema, detachCinema } from './m3-cinema-ui.mjs?v=m3-fase6-cine1';
import {cinemaDraft,restoreCinemaDraft} from './m3-cinema-draft.mjs?v=m3-fase6-cine1';
const cinema=createCinema();
let recordRoomEntry=null;
let currentExercise=1,teacherSecondPreview=false,teacherPreviewAuthenticated=false,teacherPreviewDb=null;
let berlinStore=null,lastProjection='',restoring=false,studentPoll,studentAuthorized=false;
let fachodaStore=null,fachodaLoading=null,fachodaProjection='',fachodaRestoring=false,studentIdentity=null,fachodaMessage='';
let atlasStore=null,atlasLoading=null,atlasProjection='',atlasRestoring=false,atlasMessage='';
let enigmaStore=null,enigmaLoading=null,enigmaProjection='',enigmaRestoring=false,enigmaMessage='';
const thirdExerciseComplete=()=>berlinStore?!!atlasStore?.state.completedAt:atlasFinished(atlas);
let cinemaStore=null,cinemaLoading=null,cinemaProjection='',cinemaRestoring=false,cinemaMessage='';
const fourthExerciseComplete=()=>berlinStore?!!enigmaStore?.state.completedAt:enigmaFinished(enigma);
const activeStore=()=>currentExercise===5&&cinemaStore?cinemaStore:currentExercise===4&&enigmaStore?enigmaStore:currentExercise===3&&atlasStore?atlasStore:currentExercise===2&&fachodaStore?fachodaStore:berlinStore;
const secondExerciseComplete=()=>berlinStore?!!fachodaStore?.state.completedAt:fachodaFinished(fachoda);
const projection=d=>JSON.stringify(Object.entries(d).sort(([a],[b])=>a.localeCompare(b)));
function syncItinerary(){const first=firstExerciseComplete(),second=secondExerciseComplete();for(const [id,step] of [['#m3-room-header',1],['#m3-dialog-header',currentExercise]]){const el=$(id),markup=itineraryHeaderMarkup(step,first,second,teacherSecondPreview,{atlasAvailable:true,atlasDone:berlinStore?!!atlasStore?.state.completedAt:atlasFinished(atlas),enigmaPreview:teacherPreviewAuthenticated,enigmaAvailable:!!berlinStore&&thirdExerciseComplete(),enigmaDone:berlinStore?!!enigmaStore?.state.completedAt:enigmaFinished(enigma),cinemaPreview:teacherPreviewAuthenticated,cinemaAvailable:!!berlinStore&&fourthExerciseComplete(),cinemaDone:berlinStore?!!cinemaStore?.state.completedAt:cinemaFinished(cinema),juryPreview:teacherPreviewAuthenticated,juryAvailable:!!berlinStore&&!!cinemaStore?.state.completedAt,juryDone:!!cinemaStore?.state.missionCompletedAt,integratedThrough:6});if(el&&el._markup!==markup){el.innerHTML=markup;el._markup=markup;}}}
const $=s=>document.querySelector(s);
const berlinFeedback=createFeedback();
function berlinFeedbackDraft(){const d=berlinDraft(data);for(const id of data.act)d['clause_'+id]=true;return d}
function paintBerlinFeedback(){const root=$('#station-body'),d=berlinFeedbackDraft(),get=k=>berlinFeedback.get(k,d);if(!root)return;
 for(const el of root.querySelectorAll('[data-clause]'))mark(el.closest('.act-clause'),el.checked?get('clause_'+el.dataset.clause):null);
 for(const el of root.querySelectorAll('[data-chain]'))mark(el.closest('label'),get('chain_'+el.dataset.chain));
 for(const el of root.querySelectorAll('[data-audit-scope]'))mark(el,el.dataset.auditScope===data.audit.scope?get('map_scope'):null);
 for(const el of root.querySelectorAll('[data-audit-arrow]'))mark(el,get('arrow_'+(Number(el.dataset.auditArrow)-1)));
 for(const el of root.querySelectorAll('[data-audit-legend],[data-audit-legend-card],[data-audit-swap]'))mark(el,get('map_legend'));
 for(const el of root.querySelectorAll('[data-quiz-clue]'))mark(el,get('quiz_'+el.dataset.quizClue));
 for(const el of root.querySelectorAll('[data-quiz-answer]'))mark(el,el.dataset.quizAnswer===data.cartoon.quizAnswers[data.cartoon.quizActive]?get('quiz_'+data.cartoon.quizActive):null);
 for(const el of root.querySelectorAll('[data-karik-slot]'))mark(el,get('cartoon_'+el.dataset.karikSlot));
 for(const el of root.querySelectorAll('[data-karik-page]')){const p=CARTOON_PAGES[Number(el.dataset.karikPage)];if(p){const a=p.slots.map(id=>get('cartoon_'+id));mark(el,a.includes(false)?false:a.every(x=>x===true)?true:null)}}
 if(root.querySelector('[data-m3-feedback]'))legend(root.querySelector('.act-check-feedback,.audit-feedback,.karik-feedback'));
}
const data={act:new Set(),actChecked:false,chain:['','',''],audit:createAudit(),cartoon:createCartoon(),cartoonPage:-1,cartoonReveal:false};
const clauses=[['c1','1898an egin zen Berlingo Konferentzia.'],['c2','Potentzia nagusiek Afrika kontinente ia osoa beren artean banatu zuten.'],['c3','Helburua hedapen koloniala amaitzea zen.'],['c4','1884–1885ean egin zen konferentzia.'],['c5','Potentziek Asia kontinente osoa banatu zuten.'],['c6','Hedapen kolonialak sortutako gatazkak eta tirabirak konpontzea zen helburua.']];
const chainOptions=[[['expansion','Hedapen koloniala'],['end','Hedapenaren amaiera'],['religion','Misio erlijiosoak']],[['tension','Gatazkak eta tirabirak'],['peace','Gatazka guztien amaiera'],['independence','Independentzia']],[['berlin','Berlingo Konferentzia'],['fashoda','Fachodako gatazka'],['war','1898ko gerra']]];
let berlinChecking=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const checked=(a,b)=>a===b?' checked':'';
const options=(items,name,value)=>'<div class="choices">'+items.map(([id,label])=>'<label><input type="radio" name="'+name+'" value="'+id+'"'+checked(id,value)+'>'+esc(label)+'</label>').join('')+'</div>';
const actReady=()=>data.act.size===3&&data.chain.every(Boolean);
const actFilled=()=>data.actChecked&&actReady();
function sealAct(result){data.actFeedback=result;data.actChecked=actReady()&&result.approved===true;return actFilled();}
async function checkBerlin(stage,button){if(berlinChecking)return null;const db=berlinStore?studentIdentity?.db:teacherPreviewDb;if(!db)return null;const draft=berlinDraft(data),before=projection(draft),body=$('#station-body');berlinChecking=true;body.dataset.verifying='true';button.disabled=true;try{const {data:result,error}=await db.rpc('mission3_check_berlin',{p_stage:stage,p_draft:draft});if(error||typeof result?.approved!=='boolean')throw Error('verification unavailable');if(!button.isConnected||!$('#station').open||projection(berlinDraft(data))!==before)return null;const results={...result.fields};for(const [id,ok] of Object.entries(result.clauseResults||{}))results['clause_'+id]=ok;for(const [id,ok] of Object.entries(result.quiz||{}))results['quiz_'+id]=ok;berlinFeedback.remember(berlinFeedbackDraft(),results);return result;}catch{const feedback=body.querySelector('.act-check-feedback,.audit-feedback,.karik-feedback');if(feedback)feedback.textContent='Ezin izan da egiaztatu. Saiatu berriro.';return null;}finally{berlinChecking=false;delete body.dataset.verifying;if(button.isConnected)button.disabled=false;}}
const mapFilled=()=>complete(data.audit);
const cartoonFilled=()=>completeCartoon(data.cartoon);
const localExerciseComplete=()=>actFilled()&&mapFilled()&&cartoonFilled();
const firstExerciseComplete=()=>berlinStore?!!berlinStore.state.completedAt:localExerciseComplete();
function paint(){
 if(berlinStore&&!restoring){
  const d=berlinDraft(data),p=projection(d);
  if(p!==lastProjection){lastProjection=p;berlinStore.edit(d);}
 }
 const n=[actFilled(),mapFilled(),cartoonFilled()].filter(Boolean).length;const done=firstExerciseComplete();
 $('#count').textContent=n+' / 3 atalak';$('#verify').disabled=berlinStore?(!studentAuthorized||done||!localExerciseComplete()||berlinStore.state.checking||berlinStore.state.conflicts.length>0):!done;
 $('#verify').textContent=berlinStore&&done?'✓ Zigilatuta':'Egiaztatu';
 $('#next-exercise').hidden=!(done||teacherPreviewAuthenticated);$('#next-exercise').disabled=!(done||teacherPreviewAuthenticated);
 syncItinerary();if(!done&&$('#status').classList.contains('success')){$('#status').textContent='';$('#status').className='status';}
}
function paintSyncBars(){
 for(const bar of document.querySelectorAll('.m3-berlin-sync')){
 const s=(bar.closest('#station')?activeStore():berlinStore)?.state;if(!s)continue;
 const summary=s.completedAt?'✓ Ariketa zerbitzarian zigilatuta':s.checking?'Egiaztatzen…':s.conflicts.length?'Taldekideak erantzun bera aldatu du.':s.status==='error'?'Konexioa eten da · Saiatu berriro':s.status==='confirmed'?'✓ Taldeko erantzunak gordeta':'Erantzunak gordetzen…';
  bar.hidden=false;bar.querySelector('[data-sync-label]').textContent=summary+(s.storageError?' · Gailuko kopia ezin da gorde.':'');
  bar.querySelector('[data-sync-retry]').hidden=s.status!=='error';
  for(const el of bar.querySelectorAll('[data-sync-choice]'))el.hidden=!s.conflicts.length;
 }
}
function renderStudentSync(s){
 paintSyncBars();
 const p=projection(s.draft);
 if(p!==projection(berlinDraft(data))){
  restoring=true;
  restoreBerlinDraft(data,s.draft);auditHistory.length=0;lastProjection=projection(berlinDraft(data));
  if($('.act-scene')){syncAct();document.querySelectorAll('[data-chain]').forEach(el=>{el.value=data.chain[Number(el.dataset.chain)]});}
  if($('.audit-scene'))syncMap();
  if($('.karik-scene')||$('[data-quiz-seal]')){if(data.cartoonPage!==-1&&!quizComplete(data.cartoon)){data.cartoonPage=-1;$('#station-body').innerHTML=cartoonMarkup();}syncCartoon();}
  restoring=false;
 }
 paint();
}
function mountStudentSync(){
 for(const target of [$('#berlin .notice'),$('#station .dialog-foot')]){
  const bar=document.createElement('div');bar.className='m3-berlin-sync';bar.innerHTML='<span data-sync-label role="status" aria-live="polite"></span><button type="button" data-sync-retry hidden>Berriz saiatu</button><button type="button" data-sync-choice="local" hidden>Nire aldaketa</button><button type="button" data-sync-choice="remote" hidden>Taldearen aldaketa</button>';
  target.append(bar);bar.addEventListener('click',e=>{const choice=e.target.closest('[data-sync-choice]');if(choice){const store=bar.closest('#station')?activeStore():berlinStore;store?.resolve(choice.dataset.syncChoice);void store?.flush();}else if(e.target.closest('[data-sync-retry]'))void refreshStudent();});
 }
}
let studentRefresh;
async function refreshStudent(){
 if(!berlinStore||studentRefresh||berlinStore.state.checking||document.hidden)return;
 studentRefresh=true;try{if(await berlinStore.load())await berlinStore.flush();if(berlinStore.state.completedAt){if(!fachodaStore)await ensureFachodaStore();else if(!fachodaStore.state.checking&&await fachodaStore.load())await fachodaStore.flush();}if(secondExerciseComplete()){if(!atlasStore)await ensureAtlasStore();else if(!atlasStore.state.checking&&await atlasStore.load())await atlasStore.flush();}if(thirdExerciseComplete()){if(!enigmaStore)await ensureEnigmaStore();else if(!enigmaStore.state.checking&&await enigmaStore.load())await enigmaStore.flush();}if(fourthExerciseComplete()){if(!cinemaStore)await ensureCinemaStore();else if(!cinemaStore.state.checking&&await cinemaStore.load())await cinemaStore.flush();}}finally{studentRefresh=false;}
}
function renderFachodaSync(s){
 const p=projection(s.draft);
 if(p!==projection(fachodaDraft(fachoda))){fachodaRestoring=true;restoreFachodaDraft(fachoda,s.draft);fachodaProjection=projection(fachodaDraft(fachoda));if(currentExercise===2&&$('.fach-scene')){detachFachoda($('#station-body'));attachStudentFachoda($('#station-body'));}fachodaRestoring=false;}
 paintSyncBars();syncItinerary();if(currentExercise===2)$('#station-body')._fachSync?.();
}
function ensureFachodaStore(){
 if(!firstExerciseComplete()||!studentIdentity)return Promise.resolve(false);
 if(fachodaLoading)return fachodaLoading;
 if(fachodaStore)return Promise.resolve(true);
 fachodaLoading=(async()=>{const {db,teamId,userId,storage}=studentIdentity;fachodaProjection=projection(fachodaDraft(fachoda));fachodaStore=createMission3RoomStore({transport:createMission3Rpc(db,2),teamId,userId,exercise:2,storage,notify:renderFachodaSync});if(!await fachodaStore.load()){fachodaStore.dispose();fachodaStore=null;return false;}restoreFachodaDraft(fachoda,fachodaStore.state.draft,true);fachodaProjection=projection(fachodaDraft(fachoda));syncItinerary();return true;})().finally(()=>{fachodaLoading=null;});return fachodaLoading;
}
async function openStudentFachoda(){
 if(!await ensureFachodaStore()){$('#status').textContent='Ezin izan da 2. ariketa ireki. Saiatu berriro.';$('#status').className='status error';return;}
 if(!studentAuthorized)return;open('exercise2');
}
async function checkFachodaPhase(db,s,phase){const args={p_phase:phase,p_draft:fachodaDraft(s)};const {data,error}=await db.rpc('mission3_check_fachoda_detail',args);if(!error&&typeof data?.approved==='boolean')return data;if(error?.code==='PGRST202'||(!error&&typeof data==='boolean')){const old=await db.rpc('mission3_check_fachoda_phase',args);if(!old.error&&typeof old.data==='boolean')return old.data;}throw Error('phase verification unavailable');}
function attachStudentFachoda(body){
 attachFachoda(body,fachoda,()=>{if(!fachodaRestoring){const d=fachodaDraft(fachoda),p=projection(d);if(p!==fachodaProjection){fachodaProjection=p;fachodaMessage='';fachodaStore.edit(d);}}syncItinerary();},{checkPhase:(s,phase)=>checkFachodaPhase(studentIdentity.db,s,phase),server:{state:()=>fachodaStore.state,message:()=>fachodaMessage,submit:async()=>{if(!fachodaFinished(fachoda))return;const r=await fachodaStore.submit();if(r==='completed')void ensureAtlasStore();fachodaMessage=r==='completed'?'✓ 2. ariketa zerbitzarian zigilatuta':r==='rejected'?'Ez da zuzena. Berrikusi erantzunak.':r==='conflict'?'Taldeko aldaketak ebatzi.':'Ezin izan da egiaztatu. Saiatu berriro.';if(currentExercise===2)body._fachSync?.();}}});paintSyncBars();
}
function renderAtlasSync(s){
 const p=projection(s.draft);
 if(p!==projection(atlasDraft(atlas))){
  atlasRestoring=true;restoreAtlasDraft(atlas,s.draft);atlasProjection=projection(atlasDraft(atlas));
  if(currentExercise===3)$('#station-body')._atlasSync?.(true);
  atlasRestoring=false;
 }else if(currentExercise===3)$('#station-body')._atlasSync?.(false);
 paintSyncBars();syncItinerary();
}
function ensureAtlasStore(){
 if(!secondExerciseComplete()||!studentIdentity)return Promise.resolve(false);
 if(atlasLoading)return atlasLoading;
 if(atlasStore)return Promise.resolve(true);
 atlasLoading=(async()=>{const {db,teamId,userId,storage}=studentIdentity;atlasProjection=projection(atlasDraft(atlas));atlasStore=createMission3RoomStore({transport:createMission3Rpc(db,3),teamId,userId,exercise:3,storage,notify:renderAtlasSync});
 if(!await atlasStore.load()){atlasStore.dispose();atlasStore=null;return false;}
 restoreAtlasDraft(atlas,atlasStore.state.draft);atlasProjection=projection(atlasDraft(atlas));syncItinerary();return true;})().finally(()=>{atlasLoading=null;});return atlasLoading;
}
async function openStudentAtlas(){
 if(!await ensureAtlasStore()){$('#status').textContent='Ezin izan da 3. ariketa ireki. Saiatu berriro.';$('#status').className='status error';return;}
 if(studentAuthorized)open('exercise3');
}
function attachStudentAtlas(body){
 attachAtlas(body,atlas,()=>{if(!atlasRestoring){const d=atlasDraft(atlas),p=projection(d);if(p!==atlasProjection){atlasProjection=p;atlasMessage='';atlasStore.edit(d);}}syncItinerary();},{server:{state:()=>atlasStore.state,message:()=>atlasMessage,submit:async()=>{if(!atlasFinished(atlas))return;const r=await atlasStore.submit();if(r==='completed')void ensureEnigmaStore();atlasMessage=r==='completed'?'✓ 3. ariketa zerbitzarian zigilatuta':r==='rejected'?'Ez da zuzena. Berrikusi erantzunak.':r==='conflict'?'Taldeko aldaketak ebatzi.':'Ezin izan da egiaztatu. Saiatu berriro.';if(currentExercise===3)body._atlasSync?.(false);}}});paintSyncBars();
}
function renderEnigmaSync(s){
 const p=projection(s.draft);
 if(p!==projection(enigmaDraft(enigma))){
  enigmaRestoring=true;restoreEnigmaDraft(enigma,s.draft,!!s.completedAt);enigmaProjection=projection(enigmaDraft(enigma));
  if(currentExercise===4)$('#station-body')._enigmaSync?.(true);
  enigmaRestoring=false;
 }else if(currentExercise===4)$('#station-body')._enigmaSync?.(false);
 paintSyncBars();syncItinerary();
}
function ensureEnigmaStore(){
 if(!thirdExerciseComplete()||!studentIdentity)return Promise.resolve(false);
 if(enigmaLoading)return enigmaLoading;
 if(enigmaStore)return Promise.resolve(true);
 enigmaLoading=(async()=>{const {db,teamId,userId,storage}=studentIdentity;enigmaProjection=projection(enigmaDraft(enigma));enigmaStore=createMission3RoomStore({transport:createMission3Rpc(db,4),teamId,userId,exercise:4,storage,notify:renderEnigmaSync});
 if(!await enigmaStore.load()){enigmaStore.dispose();enigmaStore=null;return false;}
 restoreEnigmaDraft(enigma,enigmaStore.state.draft,!!enigmaStore.state.completedAt);enigmaProjection=projection(enigmaDraft(enigma));syncItinerary();return true;})().finally(()=>{enigmaLoading=null;});return enigmaLoading;
}
async function openStudentEnigma(){
 if(!await ensureEnigmaStore()){$('#status').textContent='Ezin izan da 4. ariketa ireki. Saiatu berriro.';$('#status').className='status error';return;}
 if(studentAuthorized)open('exercise4');
}
async function verifyEnigma(db,stage,box){const {data,error}=await db.rpc('mission3_check_enigma',{p_stage:stage,p_box:box,p_draft:enigmaDraft(enigma)});if(error||!data||typeof data.approved!=='boolean')throw Error('enigma verification unavailable');return data;}
function attachStudentEnigma(body){
 attachEnigma(body,enigma,()=>{if(!enigmaRestoring){const d=enigmaDraft(enigma),p=projection(d);if(p!==enigmaProjection){enigmaProjection=p;enigmaMessage='';enigmaStore.edit(d);}}syncItinerary();},{draft:()=>enigmaDraft(enigma),verify:(stage,box)=>verifyEnigma(studentIdentity.db,stage,box),server:{state:()=>enigmaStore.state,message:()=>enigmaMessage,submit:async()=>{if(!enigmaFinished(enigma))return;const r=await enigmaStore.submit();if(r==='completed')void ensureCinemaStore();enigmaMessage=r==='completed'?'✓ 4. ariketa zerbitzarian zigilatuta':r==='rejected'?'Ez da zuzena. Berrikusi erantzunak.':r==='conflict'?'Taldeko aldaketak ebatzi.':'Ezin izan da egiaztatu. Saiatu berriro.';if(currentExercise===4)body._enigmaSync?.(false);}}});paintSyncBars();
}
function renderCinemaSync(s){
 const p=projection(s.draft);
 if(p!==projection(cinemaDraft(cinema))){
  cinemaRestoring=true;restoreCinemaDraft(cinema,s.draft);cinemaProjection=projection(cinemaDraft(cinema));
  if(currentExercise===5)$('#station-body')._cinemaSync?.(true);
  cinemaRestoring=false;
 }else if(currentExercise===5)$('#station-body')._cinemaSync?.(false);
 paintSyncBars();syncItinerary();
}
function ensureCinemaStore(){
 if(!fourthExerciseComplete()||!studentIdentity)return Promise.resolve(false);
 if(cinemaLoading)return cinemaLoading;
 if(cinemaStore)return Promise.resolve(true);
 cinemaLoading=(async()=>{const {db,teamId,userId,storage}=studentIdentity;cinemaProjection=projection(cinemaDraft(cinema));cinemaStore=createMission3RoomStore({transport:createMission3Rpc(db,5),teamId,userId,exercise:5,storage,notify:renderCinemaSync});
 if(!await cinemaStore.load()){cinemaStore.dispose();cinemaStore=null;return false;}
 restoreCinemaDraft(cinema,cinemaStore.state.draft,true);cinemaProjection=projection(cinemaDraft(cinema));syncItinerary();return true;})().finally(()=>{cinemaLoading=null;});return cinemaLoading;
}
async function openStudentCinema(){
 if(!await ensureCinemaStore()){$('#status').textContent='Ezin izan da 5. ariketa ireki. Saiatu berriro.';$('#status').className='status error';return;}
 if(studentAuthorized)open('exercise5');
}
async function checkCinemaDecision(db,field,value){const {data,error}=await db.rpc('mission3_check_cinema_decision',{p_field:field,p_value:value,p_draft:cinemaDraft(cinema)});if(error||typeof data!=='boolean')throw Error('decision verification unavailable');return data;}
function attachStudentCinema(body){
 attachCinema(body,cinema,()=>{if(!cinemaRestoring){const d=cinemaDraft(cinema),p=projection(d);if(p!==cinemaProjection){cinemaProjection=p;cinemaMessage='';cinemaStore.edit(d);}}syncItinerary();},{checkDecision:(field,value)=>checkCinemaDecision(studentIdentity.db,field,value),server:{state:()=>cinemaStore.state,message:()=>cinemaMessage,submit:async()=>{if(!cinemaFinished(cinema))return false;const r=await cinemaStore.submit();cinemaMessage=r==='completed'?'✓ 5. ariketa zerbitzarian zigilatuta':r==='rejected'?'Ez da zuzena. Berrikusi erantzunak.':r==='conflict'?'Taldeko aldaketak ebatzi.':'Ezin izan da egiaztatu. Saiatu berriro.';if(currentExercise===5)body._cinemaSync?.(false);return r==='completed';}}});paintSyncBars();
}
function blockStudentEdits(e){
 if(berlinChecking){e.preventDefault();e.stopImmediatePropagation();return;}
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 if(!berlinStore||(!berlinStore.state.completedAt&&!berlinStore.state.checking&&!berlinStore.state.conflicts.length))return;
 const mutation=e.target.closest('[data-clause],[data-chain],[data-remove-clause],[data-audit-arrow],[data-audit-scope],[data-audit-swap],[data-audit-legend-card],[data-audit-undo],[data-audit-reset],[data-quiz-answer],[data-karik-card],[data-karik-slot],[data-karik-remove],[data-karik-reset],[data-drag-clause],[data-drop-slot]');
 const sealAction=e.target.closest('[data-act-seal],[data-audit-seal],[data-quiz-seal],[data-karik-seal]');
 if(!mutation&&!(sealAction&&(berlinStore.state.checking||berlinStore.state.conflicts.length)))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.type==='change'){if($('.act-scene')){syncAct();document.querySelectorAll('[data-chain]').forEach(el=>{el.value=data.chain[Number(el.dataset.chain)]});}}
}

// Akta is completed only after explicit confirmation of the clauses and event chain.
const actOrder=['c1','c2','c5','c4','c3','c6'];
const clauseText=id=>clauses.find(c=>c[0]===id)?.[1]||'';
const actIcons={act:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 11h7M9 14h7M9 17h5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',map:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4l7-1 3 3 4 1-1 4-3 2-2 7-3-4-1-4-5-2z" fill="currentColor"/><path d="M19 15l-1 4" stroke="currentColor" stroke-width="1.4"/></svg>',cartoon:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="9" r="2" fill="currentColor"/><path d="M5 17l5-5 3 3 3-5 4 7z" fill="currentColor"/></svg>'};
function actSlots(){
  const chosen=[...data.act];
  return Array.from({length:3},(_,i)=>{const id=chosen[i];return id?'<div class="act-slot filled" data-drop-slot="'+i+'"><span class="act-slot-check" aria-hidden="true">✓</span><span>'+esc(clauseText(id))+'</span><button type="button" class="act-remove" data-remove-clause="'+id+'" aria-label="Kendu: '+esc(clauseText(id))+'">×</button></div>':'<div class="act-slot empty" data-drop-slot="'+i+'"><span aria-hidden="true">⊕</span><span>Klausula arrastatu edo hautatu</span></div>';}).join('');
}
function stationNav(current){
  return '<div class="act-nav" aria-label="Ikerketaren atalak">'+[['act','Akta'],['map','Afrikaren mapa'],['cartoon','Karikatura']].map(([id,label])=>'<button type="button" data-station="'+id+'" aria-label="'+label+'" title="'+label+'" '+(id===current?'aria-current="step"':'')+'>'+actIcons[id]+'</button>').join('<span class="act-nav-line" aria-hidden="true"></span>')+'</div>';
}
function actMarkup(){
  return '<div class="act-scene"><div class="act-halo-repair" aria-hidden="true"></div>'+stationNav('act')+'<section class="act-paper" aria-label="Berlingo Konferentziaren akta"><div class="act-paper-heading"><span>BERLINGO KONFERENTZIAREN AKTA</span><span class="act-selection-count" aria-live="polite">'+data.act.size+' / 3</span></div><div class="act-slots">'+actSlots()+'</div><div class="act-chain"><h2>Gertakarien katea</h2><div class="act-chain-row">'+chainOptions.map((items,i)=>'<label><span>'+['Abiapuntua','Arazoa','Erantzuna'][i]+'</span><select data-chain="'+i+'"><option value="">Aukeratu…</option>'+items.map(([id,label])=>'<option value="'+id+'"'+(data.chain[i]===id?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>').join('<span class="act-chain-arrow" aria-hidden="true">→</span>')+'</div></div></section><section class="act-bank" aria-label="Klausulak"><div class="act-bank-heading"><h2>Klausulak</h2><p>18. diapositibaren arabera, hautatu hiru klausula zuzenak.</p></div><div class="act-options">'+actOrder.map(id=>'<label class="act-clause'+(data.act.has(id)?' is-selected':'')+'" draggable="true" data-drag-clause="'+id+'"><input type="checkbox" data-clause="'+id+'"'+(data.act.has(id)?' checked':'')+'><span>'+esc(clauseText(id))+'</span></label>').join('')+'</div><p class="act-message" role="status"></p></section><div class="act-check-panel"><p class="act-check-feedback" role="status" aria-live="polite"></p><button type="button" class="act-confirm" data-act-seal>Egiaztatu</button></div></div>';
}
function syncAct(){
  const slots=$('.act-slots');if(!slots)return;
  slots.innerHTML=actSlots();$('.act-selection-count').textContent=data.act.size+' / 3';
  document.querySelectorAll('.act-clause').forEach(label=>{const input=label.querySelector('input');input.checked=data.act.has(input.dataset.clause);label.classList.toggle('is-selected',input.checked);});syncActCheck();
}
function syncActCheck(){const panel=$('.act-check-panel');if(!panel)return;const ready=actReady(),done=actFilled(),feedback=panel.querySelector('.act-check-feedback'),button=panel.querySelector('[data-act-seal]');panel.dataset.result=done?'correct':data.actFeedback?'wrong':'pending';feedback.textContent=done?'Akta zuzen osatuta!':data.actFeedback?'Berrikusi: '+data.actFeedback.clauses+'/3 klausula eta '+data.actFeedback.chain+'/3 kateko urrats zuzen.':ready?'Akta egiaztatzeko prest.':'Hautatu 3 klausula eta osatu gertakarien katea.';button.disabled=!ready;button.textContent=done?'Afrikaren mapa →':'Egiaztatu';paintBerlinFeedback();}

function setActClause(id,selected){
  if(!clauses.some(c=>c[0]===id))return;
  const message=$('.act-message');if(message)message.textContent='';
  if(selected&&data.act.size>=3&&!data.act.has(id)){if(message)message.textContent='Hiru klausula hautatuta. Kendu bat beste bat aukeratzeko.';}
  else if(selected&&!data.act.has(id)){data.act.add(id);data.actChecked=false;data.actFeedback=null;}else if(!selected&&data.act.delete(id)){data.actChecked=false;data.actFeedback=null;}
  syncAct();paint();
}
// Cartographic audit; the old point-classification exercise is no longer shown.
const coastline='M445 326 Q478 264 527 236L552 198 602 165 670 147 732 153 815 140 796 165 808 194 862 216 892 220 905 198 939 195 971 211 1013 208 1046 217 1074 209 1086 248 1078 267 1101 304 1123 347 1142 374 1178 409 1225 410 1264 391 1262 421 1246 466 1214 503 1162 533 1138 565 1123 602 1105 617 1114 656 1144 669 1133 696 1090 729 1082 775 1046 813 1027 853 1003 888 958 930 910 945 867 929 845 889 823 832 811 785 782 747 777 706 793 672 781 635 752 608 749 574 766 548 751 515 705 492 670 492 634 467 591 477 552 494 512 473 482 440 456 414 453 379 445 326Z';
const inner='M523 349Q563 260 635 220L680 183 744 176 773 191 789 222 837 244 884 269 933 267 978 243 1018 241 1035 281 1043 325 1061 361 1064 397 1092 410 1139 430 1193 438 1207 452 1181 478 1133 513 1094 550 1080 586 1089 625 1073 655 1084 683 1055 710 1037 745 1030 785 998 817 980 856 958 890 917 900 876 874 865 823 843 777 820 740 830 700 840 655 821 607 790 584 798 548 783 505 748 484 706 471 663 445 625 456 585 463 551 463 519 444 514 412Z';


const madagascar='M1251 646L1261 669 1255 695 1246 708 1241 739 1226 768 1214 800 1199 821 1184 815 1174 797 1178 768 1191 744 1192 716 1214 699 1231 679Z';
const scopeNames={small:'Afrikaren zati txiki bat',almost:'Afrika kontinente ia osoa',all:'Afrika kontinente osoa'};
const legendNames={control:'Kostaldeko kokalekuak',authority:'Barrualderako hedapen-eremua'};
const auditHistory=[];
const auditPatch='M535 260L590 234 622 258 600 302 553 312Z';
const auditSmall='M527 351L575 295 643 306 680 358 650 410 591 432 537 403Z';
function editAudit(action){
 const before=snapshotAudit(data.audit);action(data.audit);
 if(JSON.stringify(before)!==JSON.stringify(snapshotAudit(data.audit))){auditHistory.push(before);if(auditHistory.length>60)auditHistory.shift();}
 syncMap();paint();
}
function auditScopeCard(id){
 const land=coastline+' '+madagascar;
 return '<button type="button" class="audit-scope-card" data-audit-scope="'+id+'" aria-pressed="false"><svg viewBox="360 120 950 850" aria-hidden="true"><path d="'+land+'" fill="#ead9af" stroke="#705330" stroke-width="18"/>'+
 (id==='small'?'<path d="'+auditSmall+'" fill="#975c50"/>':'<path d="'+land+'" fill="#975c50" stroke="#705330" stroke-width="18"/>'+(id==='almost'?'<path d="'+auditPatch+'" fill="#ead9af"/>':''))+
 '</svg><span>'+scopeNames[id]+'</span><i aria-hidden="true"></i></button>';
}
function auditArrowMarkup(a){
 const x=(a.coast[0]+2*a.bend[0]+a.inside[0])/4,y=(a.coast[1]+2*a.bend[1]+a.inside[1])/4;
 return '<g class="audit-arrow-group" data-audit-arrow="'+a.id+'" tabindex="0" role="button" aria-label="'+a.id+'. gezia alderantzikatu"><title>'+a.id+'. gezia alderantzikatu</title><path class="audit-arrow-hit"/><path class="audit-arrow-shadow"/><path class="audit-arrow-line"/><circle class="audit-arrow-medal" cx="'+x+'" cy="'+y+'" r="24"/><text class="audit-arrow-number" x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="middle">'+a.id+'</text></g>';
}
function mapMarkup(){
 return '<div class="audit-scene audit-desk60 audit-unified63">'+
 '<header class="audit-header"><div class="audit-heading"><small>BERLINGO KONFERENTZIA · 1884–1885</small><div class="audit-title">Afrikaren mapa</div></div>'+stationNav('map')+'</header>'+
 '<div class="audit-unified-brief"><span>✦</span><div><h2>Zuzendu kartografoaren mapa</h2><p>Aztertu hedadura, lau geziak eta legenda. Berrikusi sei erabakiak eta egiaztatu mapa osoa.</p></div></div>'+
 '<div class="audit-workspace"><aside class="audit-parchment audit-brief audit-notebook"><span class="audit-eyebrow">KARTOGRAFOAREN KOADERNOA</span><h2>Zure lana</h2><p>1884–1885eko konferentziak kolonizazioaren arauak ezarri zituen; ondorengo urteetan hedatu zen Europako nagusitasuna.</p><ol><li><strong>Hedadura</strong><span>Aukeratu Europako nagusitasunaren hedadura adierazten duen mapa.</span></li><li><strong>Norabidea</strong><span>Sakatu geziak hedapenaren norabidea zuzentzeko.</span></li><li><strong>Legenda</strong><span>Lotu mapako ikurrak dagozkien etiketekin.</span></li></ol><div class="audit-source">Iturria: 18. diapositiba · Mapa eskematikoa.</div><button type="button" class="audit-source-toggle" data-audit-source aria-expanded="false">Iturria ikusi ↗</button></aside>'+
 '<section class="audit-map" aria-label="Zuzendu Afrikaren mapa"><div class="audit-map-bar"><span>AFRIKA · MAPA ESKEMATIKOA</span><button type="button" data-audit-zoom aria-pressed="false" title="Mapa handitu edo txikitu">⊕ Handitu</button></div><div class="audit-map-sheet"><svg class="audit-cartography" viewBox="360 120 950 850" role="group" aria-label="Afrikako mapa eskematikoa, lau gezi interaktiborekin"><defs><clipPath id="audit-land"><path d="'+coastline+'"/><path d="'+madagascar+'"/></clipPath><pattern id="audit-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="14" height="14" fill="#975c50" fill-opacity=".24"/><path d="M0 0V14" stroke="#87503c" stroke-width="4" opacity=".72"/></pattern><mask id="audit-almost"><rect width="1536" height="1024" fill="white"/><path d="'+auditPatch+'" fill="black"/></mask><marker id="audit-arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#8c3026" stroke="#f8e2b5" stroke-width=".45"/></marker></defs><image href="./assets/m3-berlin-map-clean.webp" width="1536" height="1024"/><g clip-path="url(#audit-land)"><rect class="audit-full-fill" x="360" y="120" width="950" height="850" fill="url(#audit-stripes)"/><path class="audit-small-fill" d="'+auditSmall+'" fill="url(#audit-stripes)" stroke="#87503c" stroke-width="4"/><path class="audit-coastal-zone" d="'+coastline+' '+madagascar+'" fill="none" stroke="#568fa1" stroke-width="24" opacity=".9"/></g><g class="audit-arrows">'+ARROWS.map(auditArrowMarkup).join('')+'</g></svg><div class="audit-compass" aria-hidden="true"><b>I</b><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="none" stroke="currentColor"/><path d="M30 2L36 24 58 30 36 36 30 58 24 36 2 30 24 24Z" fill="none" stroke="currentColor"/><path d="M30 2L36 30 30 30 24 30Z" fill="currentColor"/></svg></div><div class="audit-final-stamp" aria-hidden="true">✦<br>ZIGILATUTA<br>1885</div></div><div class="audit-map-note">Banaketaren eskema · ez mapa historiko zehatza</div></section>'+
 '<aside class="audit-parchment audit-tools"><span class="audit-eyebrow">ZUZENTZEKO TRESNAK</span><section class="audit-tool-section"><h3>1 · Hedadura</h3><div class="audit-scopes">'+['small','all','almost'].map(auditScopeCard).join('')+'</div></section><section class="audit-tool-section"><h3>2 · Norabidea</h3><p>Sakatu mapako geziak edo zenbakiak.</p><div class="audit-arrow-controls">'+ARROWS.map(a=>'<button type="button" data-audit-arrow="'+a.id+'" aria-label="'+a.id+'. gezia alderantzikatu"><b>'+a.id+'</b><i aria-hidden="true">↻</i></button>').join('')+'</div></section><section class="audit-tool-section"><h3>3 · Legenda</h3><div class="audit-legend">'+[0,1].map(i=>'<div class="audit-legend-row"><i class="audit-swatch '+(i===0?'coast-swatch':'inland-swatch')+'"></i><button type="button" class="audit-legend-card" data-audit-legend-card="'+i+'" draggable="true"><span data-audit-legend="'+i+'"></span><b aria-hidden="true">↕</b></button></div>').join('')+'</div><button type="button" class="audit-swap" data-audit-swap>↕ Etiketak trukatu</button><p class="audit-drag-hint">Arrastatu etiketak edo sakatu trukatzeko.</p></section></aside></div><div class="audit-source-sheet" hidden><img src="./assets/m3-berlin-slide18.webp" alt="18. diapositiba: Berlingo Konferentzia"><button type="button" data-audit-source>Itxi iturria ×</button></div>'+
 '<footer class="audit-footer"><div class="audit-status"><strong>Mapa berrikusi eta zigilatu</strong><p class="audit-feedback" role="status" aria-live="polite">Egindako aldaketak mapan ikusiko dituzu. Egiaztatu amaitzean.</p></div><div class="audit-actions"><button type="button" class="audit-secondary" data-audit-undo disabled>↶ Desegin</button><button type="button" class="audit-secondary" data-audit-reset>Berriz hasi</button></div><button type="button" class="audit-seal" data-audit-seal><span aria-hidden="true">✦</span> Mapa zigilatu</button></footer></div>';
}
function syncMap(){
 const scene=$('.audit-scene');if(!scene)return;
 const s=data.audit,done=complete(s);
 scene.dataset.scope=s.scope;scene.classList.toggle('audit-complete',done);
 scene.querySelector('.audit-full-fill').setAttribute('mask',s.scope==='almost'?'url(#audit-almost)':'none');
 scene.querySelector('.audit-full-fill').style.display=s.scope==='small'?'none':'';
 scene.querySelector('.audit-small-fill').style.display=s.scope==='small'?'':'none';
 scene.querySelectorAll('[data-audit-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.auditScope===s.scope)));
 scene.querySelectorAll('[data-audit-legend]').forEach(b=>{b.textContent=legendNames[s.legend[Number(b.dataset.auditLegend)]];});
 ARROWS.forEach((a,i)=>{
 const [start,end]=s.directions[i]?[a.coast,a.inside]:[a.inside,a.coast],d='M'+start.join(' ')+' Q'+a.bend.join(' ')+' '+end.join(' ');
 const group=scene.querySelector('.audit-arrow-group[data-audit-arrow="'+a.id+'"]'),line=group.querySelector('.audit-arrow-line'),changed=line.hasAttribute('d')&&line.getAttribute('d')!==d;
 group.querySelectorAll('path').forEach(el=>el.setAttribute('d',d));
 const control=scene.querySelector('button[data-audit-arrow="'+a.id+'"]');control.setAttribute('aria-label',a.id+'. gezia: '+(s.directions[i]?'kostaldetik barrualdera':'barrualdetik kostaldera')+'. Sakatu alderantzikatzeko.');
 group.setAttribute('aria-label',a.id+'. gezia: '+(s.directions[i]?'kostaldetik barrualdera':'barrualdetik kostaldera')+'. Sakatu alderantzikatzeko.');
 if(changed){group.classList.remove('audit-flip');void group.getBoundingClientRect();group.classList.add('audit-flip');}
 });
 const feedback=scene.querySelector('.audit-feedback'),n=score(s);
 feedback.textContent=done?'Mapa zigilatuta! Sei erabakiak zuzenak dira.':s.checked?'Berrikusi mapa: '+(n.scope+n.arrows+n.legend)+'/6 erabaki zuzen. Zuzendu mapa eta saiatu berriro.':'Hautatu hedadura, zuzendu geziak eta antolatu legenda. Egiaztatu amaitzean.';
 feedback.dataset.result=done?'correct':s.checked?'wrong':'';
 scene.querySelector('[data-audit-seal]').innerHTML=done?'<span aria-hidden="true">✓</span> Karikatura →':'<span aria-hidden="true">✦</span> Mapa zigilatu';
 scene.querySelector('[data-audit-undo]').disabled=!auditHistory.length;paintBerlinFeedback();
}
// Shared museum details: all labels and correctness come from the existing quiz state.
const karikSymbols={search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg>',eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q12-1 22 12Q12 25 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',idea:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M9 21h6M8 14a7 7 0 1 1 8 0l-1 2H9Z"/></svg>',politician:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2Z"/></svg>',beneficiaries:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V3m0 1h15l-3 5 3 5H4"/></svg>',continent:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/></svg>',check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>'};
// Transparent, locally stored artwork. One sprite, nine equal 160px tiles.
const karikArtIds=['napoleon','bismarck','cavour','italyspain','germanyportugal','britainfrance','africa','asia','america'];
function engravedArt(id){const n=karikArtIds.indexOf(id);if(n<0)return '';return '<span class="engraved-art" data-art="'+id+'" style="--art-x:'+((n%3)*50)+'%;--art-y:'+(Math.floor(n/3)*50)+'%" aria-hidden="true"></span>';}
function collectedMedal(q){return '<span class="collected-emblem">'+engravedArt(data.cartoon.quizAnswers[q.id])+'</span>';}
function laurelArt(){return '<svg class="karik-laurel" viewBox="0 0 220 130" aria-hidden="true">'+[-1,1].map(side=>'<g transform="'+(side===-1?'translate(220 0) scale(-1 1)':'')+'"><path d="M110 120Q177 96 183 17" fill="none" stroke="#b68d4b" stroke-width="2.2"/>'+Array.from({length:8},(_,i)=>{const y=24+i*11,x=183-i*i*.85;return '<ellipse cx="'+(x-5)+'" cy="'+y+'" rx="5" ry="11" transform="rotate(-38 '+(x-5)+' '+y+')" fill="#d9b76d" stroke="#f2d490" stroke-width=".7"/><ellipse cx="'+(x+7)+'" cy="'+(y+4)+'" rx="4.5" ry="10" transform="rotate(39 '+(x+7)+' '+(y+4)+')" fill="#b78b46" stroke="#e9c77a" stroke-width=".7"/>';}).join('')+'</g>').join('')+'</svg>';}
const journalNames={politician:'Politikaria',beneficiaries:'Potentziak',continent:'Kontinentea'};
function journalMarkup(){return '<div class="karik-journal"><h3>Ikerketaren koadernoa</h3><div class="journal-list">'+QUIZ.map(q=>'<div class="journal-entry" data-journal="'+q.id+'"><span class="journal-medal" aria-hidden="true">'+karikSymbols[q.id]+'</span><div><strong>'+journalNames[q.id]+'</strong><span class="journal-value">Argitzeko zain…</span></div></div>').join('')+'</div><div class="journal-meter" role="progressbar" aria-label="Aztarna egiaztatuak" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><span></span></div><p id="journal-count" aria-live="polite"></p></div>';}
function syncJournal(){const s=data.cartoon,verified=s.quizChecked?quizScore(s):0;document.querySelectorAll('[data-journal]').forEach(el=>{const q=QUIZ.find(q=>q.id===el.dataset.journal),answer=s.quizAnswers[q.id],ok=s.quizChecked&&s.quizResults[q.id]===true;el.dataset.state=ok?'verified':answer?'recorded':'pending';el.querySelector('.journal-medal').innerHTML=ok?collectedMedal(q):karikSymbols[q.id];el.querySelector('.journal-value').textContent=ok?q.options.find(([id])=>id===answer)[1]:answer?'Erantzuna jasota':'Argitzeko zain…';});const meter=$('.journal-meter');if(meter){meter.setAttribute('aria-valuenow',String(verified));meter.firstElementChild.style.width=(verified/3*100)+'%';$('#journal-count').textContent='Aztarna egiaztatuak · '+verified+'/3';}}
// Numbered brass instruments: decorative parts never intercept pointer input.
function lensArt(i){return '<span class="lens-instrument" aria-hidden="true"><span class="lens-metal"><span class="lens-crystal"><span class="lens-number">'+(i+1)+'</span></span></span><span class="lens-grip"></span><span class="lens-beacon"></span></span>';}
function opticsMarkup(masked){return '<div class="karik-optics" aria-hidden="true" hidden><div class="optics-shade"></div><div class="optics-window"><div class="optics-enlarged"><img src="./assets/m3-berlin-karikatura-koloretan.webp" alt="" draggable="false">'+(masked?'<div class="karik-inscription-mask"></div>':'')+'</div></div><div class="optics-rim"><span class="optics-handle"></span><span class="optics-glass"></span></div></div>';}
function syncOptics(clue){const optics=$('.karik-optics');if(!optics)return;optics.hidden=!clue;if(!clue){delete optics.dataset.clue;return;}const moved=optics.dataset.clue!==clue.id;optics.style.setProperty('--lens-x',clue.x+'%');optics.style.setProperty('--lens-y',clue.y+'%');if(moved){optics.dataset.clue=clue.id;optics.classList.remove('is-focusing');void optics.offsetWidth;optics.classList.add('is-focusing');}}
function karikFinalStamp(){return '<div class="karik-final-stamp" role="status"><div class="reward-laurel-wrap">'+laurelArt()+'<div class="reward-wax"><span>✦</span><strong>IKERKETA<br>OSATUTA</strong><small>1884–1885</small></div></div><div class="reward-medals">'+QUIZ.map(q=>collectedMedal(q)).join('')+'</div><p>9/9 erantzun zuzen</p></div>';}
function karikTabs(){const s=data.cartoon,p=data.cartoonPage;return '<div class="karik-page-nav" aria-label="Ikerketaren faseak">'+[[-1,'Asmatu','search'],[0,'Behatu','eye'],[1,'Interpretatu','idea']].map(([id,label,icon])=>'<button type="button" data-karik-page="'+id+'" aria-pressed="'+(p===id)+'" '+(id>=0&&!quizComplete(s)?'disabled':'')+'><span class="phase-medal">'+karikSymbols[icon]+'</span><span>'+label+'</span></button>').join('')+'</div>';}
function quizMarkup(){
 return '<div class="karik-scene karik-quiz" data-karik-phase="asmatu">'+stationNav('cartoon')+
 '<aside class="karik-paper karik-brief"><h2>Zure ikerketa</h2><p>Sakatu irudiko hiru lupak. Aukeratu erantzun bana eta egiaztatu.</p>'+journalMarkup()+'<div class="karik-observation"><strong id="quiz-progress" aria-live="polite"></strong><p>Hiru galderak erantzun eta sakatu Egiaztatu.</p></div></aside>'+
 '<figure class="karik-figure"><div class="karik-picture"><img src="./assets/m3-berlin-karikatura-koloretan.webp" width="1200" height="800" alt="Karikatura: mahai inguruko pertsonak eta erdiko tarta; inskripzioa estalita." draggable="false"><div class="karik-inscription-mask" aria-hidden="true"></div>'+opticsMarkup(true)+QUIZ.map((q,i)=>'<button type="button" class="karik-lens" data-quiz-clue="'+q.id+'" style="left:'+q.x+'%;top:'+q.y+'%" aria-label="'+(i+1)+'. galdera" title="'+(i+1)+'. galdera">'+lensArt(i)+'</button>').join('')+'</div><figcaption>18. diapositiban oinarritutako kolorezko berrinterpretazioa.</figcaption></figure>'+
 '<section class="karik-paper karik-board quiz-board"><h2>Aztarnak eta interpretazioa</h2>'+karikTabs()+'<div class="quiz-chapter"><span>✦</span> ASMATU <span>✦</span></div><h3 id="quiz-question">Asmatu</h3><div id="quiz-options"></div><p class="karik-feedback" role="status" aria-live="polite"></p></section>'+
 '<div class="karik-footer"><button type="button" class="karik-confirm" data-quiz-seal>Egiaztatu</button></div></div>';
}
function syncQuiz(){
 const scene=$('.karik-quiz');if(!scene)return;
 const s=data.cartoon,q=QUIZ.find(q=>q.id===s.quizActive),done=quizComplete(s);
 scene.querySelectorAll('[data-quiz-clue]').forEach(b=>{const item=QUIZ.find(x=>x.id===b.dataset.quizClue),ok=s.quizChecked&&s.quizResults[item.id]===true;b.classList.toggle('is-seen',ok);b.classList.toggle('is-recorded',!!s.quizAnswers[item.id]&&!ok);b.setAttribute('aria-pressed',String(s.quizActive===b.dataset.quizClue));});syncOptics(q);syncJournal();
 $('#quiz-progress').textContent=Object.keys(s.quizAnswers).length+'/3 galdera erantzunda';
 $('#quiz-question').textContent=q?(QUIZ.indexOf(q)+1)+'. '+q.question:'Aukeratu lupa bat';
 $('#quiz-options').innerHTML=q?q.options.map(([id,label],i)=>'<button type="button" class="quiz-answer" data-quiz-answer="'+id+'" aria-pressed="'+(s.quizAnswers[q.id]===id)+'" '+(done?'disabled':'')+'><span class="answer-letter" aria-hidden="true">'+['A','B','C'][i]+'</span><span class="answer-art" aria-hidden="true">'+engravedArt(id)+'</span><span class="answer-copy"><span class="answer-label">'+esc(label)+'</span><span class="answer-selection" aria-hidden="true"><span class="selection-diamond">◆</span> HAUTATUTA</span></span></button>').join(''):'<div class="quiz-empty"><span aria-hidden="true">'+karikSymbols.search+'</span><p>Sakatu irudiko lupa bat galdera ikusteko.</p></div>';
 const f=$('.karik-feedback');f.textContent=done?'Hiru erantzunak zuzen! Jarraitu Behatu atalera.':s.quizChecked?'Berrikusi erantzunak: '+quizScore(s)+'/3 zuzen.':quizReady(s)?'Prest dago egiaztatzeko.':'Hautatu erantzun bat lupa bakoitzean.';
 f.dataset.result=done?'correct':s.quizChecked?'wrong':'';
 const next=$('[data-quiz-seal]');next.disabled=!quizReady(s);next.textContent=done?'Behatu →':'✓ Egiaztatu';
 scene.querySelectorAll('[data-karik-page]').forEach(b=>{b.disabled=Number(b.dataset.karikPage)>=0&&!done;});paintBerlinFeedback();
}
// Transparent illustrative cutouts for the four observation cards, not historical source images.
const behatuArtPositions={division:'0% 0%',local:'100% 0%',powers:'0% 100%',critique:'100% 100%'};
const frogakArtPositions={limits:'0% 0%',literal:'100% 0%',inscription:'0% 100%',symbol:'100% 100%'};
function behatuCardArt(c){const pos=behatuArtPositions[c.id];if(pos)return '<span class="behatu-card-art" style="--behatu-art-position:'+pos+'" aria-hidden="true"></span>';const frogak=frogakArtPositions[c.id];return frogak?'<span class="frogak-card-art" style="--frogak-art-position:'+frogak+'" aria-hidden="true"></span>':'<span aria-hidden="true">'+c.icon+'</span>';}
function cartoonMarkup(){
 if(data.cartoonPage===-1)return quizMarkup();
 const page=CARTOON_PAGES[data.cartoonPage];
 return '<div class="karik-scene" data-karik-phase="'+(data.cartoonPage===0?'behatu':'interpretatu')+'">'+stationNav('cartoon')+
 '<aside class="karik-paper karik-brief"><h2>Zure ikerketa</h2><p>'+ (data.cartoonPage===0?'Sakatu lupak irudia aztertzeko eta lotu kartelak dagokien hutsunearekin.':'Lotu kartelak dagokien hutsunearekin. Lupak aukerakoak dira.') +'</p>'+journalMarkup()+'<div class="karik-observation"><strong id="karik-clue-title">Aztarnak · 0/3</strong><div id="karik-zoom" aria-hidden="true"></div><p id="karik-clue-text" aria-live="polite">Sakatu lupa bat.</p></div></aside>'+
 '<figure class="karik-figure"><div class="karik-picture"><img src="./assets/m3-berlin-karikatura-koloretan.webp" width="1200" height="800" alt="Kolorezko berrinterpretazioa: mahai inguruko pertsonak, erdian labana eta AFRIQUE idatzita duen tarta." draggable="false">'+opticsMarkup(false)+(data.cartoonReveal?'<div class="karik-inscription-mask inscription-reveal" aria-hidden="true"></div>':'')+CLUES.map((c,i)=>'<button type="button" class="karik-lens" data-karik-clue="'+c.id+'" style="left:'+c.x+'%;top:'+c.y+'%" aria-label="'+(i+1)+'. aztarna: '+c.title+'" title="'+c.title+'">'+lensArt(i)+'</button>').join('')+karikFinalStamp()+'</div><figcaption>18. diapositiban oinarritutako kolorezko berrinterpretazioa.</figcaption></figure>'+
 '<section class="karik-paper karik-board"><h2>Aztarnak eta interpretazioa</h2>'+karikTabs()+'<p>Hautatu edo arrastatu kartela. Kentzeko, sakatu jarritako kartela edo Kendu. Txanda husteko, Berrezarri.</p><div class="karik-cards">'+page.cards.map(id=>CARDS.find(c=>c.id===id)).map(c=>'<button type="button" draggable="true" class="karik-card'+(data.cartoonPage===0?' behatu-card':' frogak-card')+'" data-karik-card="'+c.id+'">'+behatuCardArt(c)+'<span class="karik-card-label">'+esc(c.label)+'</span></button>').join('')+'</div><div class="karik-round-heading"><h3>'+esc(page.title)+'</h3><button type="button" class="karik-reset" data-karik-reset title="Txanda honetako erantzun guztiak kendu"><span aria-hidden="true">↺</span> Berrezarri</button></div><div class="karik-slots">'+page.slots.map(id=>SLOTS.find(s=>s.id===id)).map((s,i)=>'<div class="karik-slot-row"><span class="karik-question">'+(data.cartoonPage*3+i+4)+'. '+esc(s.question)+'</span><div class="karik-slot-wrap"><button type="button" class="karik-slot" data-karik-slot="'+s.id+'" aria-label="'+esc(s.question)+'"></button><button type="button" class="karik-remove" data-karik-remove="'+s.id+'" aria-label="Kendu: '+esc(s.question)+'" title="Erantzuna kendu"><span aria-hidden="true">↶</span> Kendu</button></div></div>').join('')+'</div><p class="karik-feedback" role="status" aria-live="polite"></p></section>'+
 '<div class="karik-footer"><button type="button" class="karik-confirm" data-karik-seal>✓ Egiaztatu interpretazioa</button></div></div>';
}
function syncCartoon(){
 if(data.cartoonPage===-1){syncQuiz();return;}
 const scene=$('.karik-scene');if(!scene)return;
 const s=data.cartoon,clue=CLUES.find(c=>c.id===s.active),done=completeCartoon(s),page=CARTOON_PAGES[data.cartoonPage];
 scene.querySelectorAll('[data-karik-clue]').forEach(b=>{b.classList.toggle('is-seen',s.seen.has(b.dataset.karikClue));b.setAttribute('aria-pressed',String(s.active===b.dataset.karikClue));});
 $('#karik-clue-title').textContent=clue?clue.title+(data.cartoonPage===0?' · '+s.seen.size+'/3':''):data.cartoonPage===0?'Aztarnak · '+s.seen.size+'/3':'Aukerako lupak';
 $('#karik-clue-text').textContent=clue?clue.description:data.cartoonPage===0?'Sakatu lupa bat irudia aztertzeko.':'Nahi izanez gero, erabili lupak xehetasunak ikusteko.';
 const zoom=$('#karik-zoom');zoom.hidden=!clue;if(clue)zoom.style.backgroundPosition=clue.position;syncOptics(clue);syncJournal();
 scene.querySelectorAll('[data-karik-card]').forEach(b=>{const id=b.dataset.karikCard;b.setAttribute('aria-pressed',String(s.selected===id));b.classList.toggle('is-placed',Object.values(s.answers).includes(id));});
 scene.querySelectorAll('[data-karik-slot]').forEach(b=>{const card=CARDS.find(c=>c.id===s.answers[b.dataset.karikSlot]);b.textContent=card?card.label:'Hautatu edo arrastatu';b.classList.toggle('is-filled',!!card);b.classList.toggle('can-place',!!s.selected);b.title=card&&!s.selected?'Sakatu erantzuna kentzeko':s.selected?'Sakatu hautatutako kartela jartzeko':'Hautatu edo arrastatu kartela';b.setAttribute('aria-label',SLOTS.find(x=>x.id===b.dataset.karikSlot).question+' '+b.textContent+'. '+b.title);});
 scene.querySelectorAll('[data-karik-remove]').forEach(b=>{b.hidden=false;b.disabled=!s.answers[b.dataset.karikRemove];});
 const reset=scene.querySelector('[data-karik-reset]');reset.disabled=!page.slots.some(id=>s.answers[id])&&!s.selected;
 const feedback=$('.karik-feedback');feedback.textContent=done?'Interpretazioa osatuta!':s.checked?'Berrikusi bi txandak: '+cartoonScore(s)+'/'+SLOTS.length+' zuzen.': 'Erantzunak: '+Object.keys(s.answers).length+'/'+SLOTS.length+' · '+(page.slots.every(id=>s.answers[id])?'Txanda osatuta.':'Osatu txanda honetako hutsuneak.');
 feedback.dataset.result=done?'correct':s.checked?'wrong':'';
 const confirm=$('[data-karik-seal]');confirm.disabled=done?false:data.cartoonPage===0?!page.slots.every(id=>s.answers[id]):!cartoonReady(s);confirm.textContent=done?'✓ Aretora itzuli':data.cartoonPage===0?'Hurrengo txanda →':'✓ Egiaztatu interpretazioa';scene.classList.toggle('karik-complete',done);paintBerlinFeedback();
}
function showCartoonPage(page){if(page!==-1&&(!CARTOON_PAGES[page]||!quizComplete(data.cartoon)))return;data.cartoonReveal=data.cartoonPage===-1&&page===0;data.cartoonPage=page;data.cartoon.selected=null;data.cartoon.active=null;$('#station-body').innerHTML=cartoonMarkup();syncCartoon();data.cartoonReveal=false;}
function closeRouteMenus(){}
function open(name,teacherDirect=false,startPhase=undefined){if(berlinStore&&(name==='exercise6'||(name==='exercise2'&&!fachodaStore)||(name==='exercise3'&&!atlasStore)||(name==='exercise4'&&!enigmaStore)||(name==='exercise5'&&!cinemaStore)))return;closeRouteMenus();if(name==='exercise2'&&!teacherPreviewAuthenticated&&!firstExerciseComplete())return;if(name==='exercise2'&&teacherDirect&&teacherPreviewAuthenticated)teacherSecondPreview=true;if(name==='exercise3'&&!teacherPreviewAuthenticated&&!(firstExerciseComplete()&&secondExerciseComplete()))return;if(name==='exercise4'&&!teacherPreviewAuthenticated&&!thirdExerciseComplete())return;if(name==='exercise5'&&!teacherPreviewAuthenticated&&!fourthExerciseComplete())return;currentExercise=name==='exercise5'?5:name==='exercise4'?4:name==='exercise3'?3:name==='exercise2'?2:1;syncItinerary();detachFachoda($('#station-body'));detachAtlas($('#station-body'));detachEnigma($('#station-body'));detachCinema($('#station-body'));$('#station').classList.toggle('atlas-station',name==='exercise3');$('#station').classList.toggle('enigma-station',name==='exercise4');$('#station').classList.toggle('cinema-station',name==='exercise5');$('#station').classList.toggle('fach-station',name==='exercise2');data.cartoonReveal=false;const title=$('#station-title'),body=$('#station-body');$('#status').textContent='';$('#station').classList.toggle('act-station',name==='act');$('#station').classList.toggle('map-station',name==='map');$('#station').classList.toggle('karik-station',name==='cartoon');if(name==='act'){title.textContent='Akta · Berlingo Konferentzia';body.innerHTML=actMarkup();syncActCheck();}
else if(name==='map'){title.textContent='Afrikaren mapa';body.innerHTML=mapMarkup();syncMap();}
else if(name==='cartoon'){title.textContent='Karikatura';body.innerHTML=cartoonMarkup();syncCartoon();}
else if(name==='exercise2'){title.textContent='3. misioa · Fachodako bidegurutzea';if(berlinStore)attachStudentFachoda(body);else attachFachoda(body,fachoda,syncItinerary,{teacherPreview:teacherPreviewAuthenticated,startPhase,checkPhase:(s,phase)=>checkFachodaPhase(teacherPreviewDb,s,phase)});}
else if(name==='exercise3'){title.textContent='3. misioa · Inperioen atlas ezkutua';if(berlinStore)attachStudentAtlas(body);else attachAtlas(body,atlas,syncItinerary,{previewVerify:async s=>{const {data,error}=await teacherPreviewDb.rpc('teacher_mission3_preview_atlas',{p_draft:atlasDraft(s)});if(error||typeof data!=='boolean')throw Error('preview unavailable');return data;}});}
else if(name==='exercise4'){title.textContent='Lau inperioen enigma';if(berlinStore)attachStudentEnigma(body);else attachEnigma(body,enigma,syncItinerary,{draft:()=>enigmaDraft(enigma),verify:(stage,box)=>verifyEnigma(teacherPreviewDb,stage,box)});}
else if(name==='exercise5'){title.textContent='Inperialismoa mugimenduan';if(berlinStore)attachStudentCinema(body);else attachCinema(body,cinema,syncItinerary,{checkDecision:(field,value)=>checkCinemaDecision(teacherPreviewDb,field,value)});}
else{title.textContent='Iturria · 18. diapositiba';body.innerHTML='<img class="source-image" src="./assets/m3-berlin-slide18.webp" alt="3.1 Berlingo Konferentzia (1884–85)" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><p hidden>Kontsultatu ikasgelako PDFko 18. diapositiba.</p>';}
if(!$('#station').open)$('#station').showModal();if(berlinStore&&name!=='source'&&!activeStore()?.state.completedAt)recordRoomEntry?.(currentExercise);paintSyncBars();}
for(const type of ['click','change','keydown','dragstart','drop'])$('#station-body').addEventListener(type,blockStudentEdits,true);
$('#station-body').addEventListener('change',e=>{const t=e.target;if(t.dataset.clause){setActClause(t.dataset.clause,t.checked);}else if(t.dataset.chain!==undefined){const i=Number(t.dataset.chain);if(data.chain[i]!==t.value){data.chain[i]=t.value;data.actChecked=false;data.actFeedback=null;}syncActCheck();}paint();});
$('#station-body').addEventListener('click',async e=>{if(e.target.closest('[data-act-seal]')){if(actFilled()){open('map');}else{const result=await checkBerlin('act',e.target.closest('[data-act-seal]'));if(result){sealAct(result);syncActCheck();paint();}}return;}const quizClue=e.target.closest('[data-quiz-clue]');if(quizClue){data.cartoon.quizActive=quizClue.dataset.quizClue;syncQuiz();return;}const quizAnswer=e.target.closest('[data-quiz-answer]');if(quizAnswer){const choiceId=quizAnswer.dataset.quizAnswer;chooseQuiz(data.cartoon,data.cartoon.quizActive,choiceId);syncQuiz();paint();document.querySelector('[data-quiz-answer="'+choiceId+'"]')?.focus({preventScroll:true});return;}if(e.target.closest('[data-quiz-seal]')){if(quizComplete(data.cartoon)){showCartoonPage(0);}else{const result=await checkBerlin('quiz',e.target.closest('[data-quiz-seal]'));if(result){sealQuiz(data.cartoon,result.quiz);syncQuiz();paint();}}return;}const page=e.target.closest('[data-karik-page]');if(page){showCartoonPage(Number(page.dataset.karikPage));return;}const clue=e.target.closest('[data-karik-clue]');if(clue){observe(data.cartoon,clue.dataset.karikClue);syncCartoon();paint();return;}const card=e.target.closest('[data-karik-card]');if(card){selectCard(data.cartoon,card.dataset.karikCard);syncCartoon();return;}const del=e.target.closest('[data-karik-remove]');if(del){const slotId=del.dataset.karikRemove;removeCartoonAnswer(data.cartoon,slotId);syncCartoon();paint();document.querySelector('[data-karik-slot="'+slotId+'"]')?.focus({preventScroll:true});return;}if(e.target.closest('[data-karik-reset]')){resetPage(data.cartoon,data.cartoonPage);syncCartoon();paint();return;}const slot=e.target.closest('[data-karik-slot]');if(slot){if(activateSlot(data.cartoon,slot.dataset.karikSlot)){syncCartoon();paint();}return;}if(e.target.closest('[data-karik-seal]')){if(completeCartoon(data.cartoon))$('#station').close();else if(data.cartoonPage===0){showCartoonPage(1);}else{const result=await checkBerlin('cartoon',e.target.closest('[data-karik-seal]'));if(result){sealCartoon(data.cartoon,result.count);syncCartoon();paint();}}return;}const scope=e.target.closest('[data-audit-scope]');if(scope){if(data.audit.scope!==scope.dataset.auditScope)editAudit(s=>changeScope(s,scope.dataset.auditScope));return;}const arrow=e.target.closest('[data-audit-arrow]');if(arrow){editAudit(s=>reverseArrow(s,Number(arrow.dataset.auditArrow)));return;}if(e.target.closest('[data-audit-swap],[data-audit-legend-card]')){editAudit(s=>swapLegend(s));return;}if(e.target.closest('[data-audit-source]')){const sheet=$('.audit-source-sheet');sheet.hidden=!sheet.hidden;$('.audit-source-toggle').setAttribute('aria-expanded',String(!sheet.hidden));return;}if(e.target.closest('[data-audit-undo]')){if(auditHistory.length){restoreAudit(data.audit,auditHistory.pop());syncMap();paint();}return;}if(e.target.closest('[data-audit-reset]')){restoreAudit(data.audit,createAudit());auditHistory.length=0;syncMap();paint();return;}const zoom=e.target.closest('[data-audit-zoom]');if(zoom){const scene=zoom.closest('.audit-scene'),active=scene.classList.toggle('audit-zoomed');zoom.setAttribute('aria-pressed',String(active));zoom.textContent=active?'⊖ Txikitu':'⊕ Handitu';return;}if(e.target.closest('[data-audit-seal]')){if(complete(data.audit))open('cartoon');else{const result=await checkBerlin('map',e.target.closest('[data-audit-seal]'));if(result){seal(data.audit,result.score);syncMap();paint();}}return;}const removeClauseButton=e.target.closest('[data-remove-clause]');if(removeClauseButton){const id=removeClauseButton.dataset.removeClause;setActClause(id,false);document.querySelector('.act-clause[data-drag-clause="'+id+'"] input')?.focus();return;}const station=e.target.closest('[data-station]');if(station)open(station.dataset.station);});
$('#station-body').addEventListener('keydown',e=>{const arrow=e.target.closest('[data-audit-arrow]');if(arrow&&arrow.classList.contains('audit-arrow-group')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(!e.repeat)editAudit(s=>reverseArrow(s,Number(arrow.dataset.auditArrow)));}});
$('#station-body').addEventListener('dragstart',e=>{const legend=e.target.closest('[data-audit-legend-card]');if(legend&&e.dataTransfer){e.dataTransfer.setData('application/x-audit-legend',legend.dataset.auditLegendCard);e.dataTransfer.effectAllowed='move';return;}const karik=e.target.closest('[data-karik-card]');if(karik&&e.dataTransfer){e.dataTransfer.setData('application/x-karik-card',karik.dataset.karikCard);e.dataTransfer.effectAllowed='copy';return;}const clause=e.target.closest('[data-drag-clause]');if(!clause||!e.dataTransfer)return;e.dataTransfer.setData('text/plain',clause.dataset.dragClause);e.dataTransfer.effectAllowed='copy';});
$('#station-body').addEventListener('dragover',e=>{const legend=e.target.closest('[data-audit-legend-card]');if(legend&&e.dataTransfer?.types.includes('application/x-audit-legend')){e.preventDefault();e.dataTransfer.dropEffect='move';legend.classList.add('is-drop-target');return;}const karik=e.target.closest('[data-karik-slot]');if(karik){e.preventDefault();karik.classList.add('is-drop-target');return;}const slot=e.target.closest('[data-drop-slot]');if(slot){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy';slot.classList.add('is-drop-target');}});
$('#station-body').addEventListener('dragleave',e=>{const legend=e.target.closest('[data-audit-legend-card]');if(legend&&!legend.contains(e.relatedTarget))legend.classList.remove('is-drop-target');e.target.closest('[data-karik-slot]')?.classList.remove('is-drop-target');e.target.closest('[data-drop-slot]')?.classList.remove('is-drop-target');});
$('#station-body').addEventListener('dragend',()=>document.querySelectorAll('[data-audit-legend-card].is-drop-target').forEach(el=>el.classList.remove('is-drop-target')));
$('#station-body').addEventListener('drop',e=>{const legend=e.target.closest('[data-audit-legend-card]');if(legend&&e.dataTransfer?.types.includes('application/x-audit-legend')){e.preventDefault();const from=e.dataTransfer.getData('application/x-audit-legend');document.querySelectorAll('[data-audit-legend-card].is-drop-target').forEach(el=>el.classList.remove('is-drop-target'));if(['0','1'].includes(from)&&from!==legend.dataset.auditLegendCard)editAudit(s=>swapLegend(s));return;}const karik=e.target.closest('[data-karik-slot]');if(karik&&e.dataTransfer){e.preventDefault();karik.classList.remove('is-drop-target');place(data.cartoon,karik.dataset.karikSlot,e.dataTransfer.getData('application/x-karik-card'));syncCartoon();paint();return;}const slot=e.target.closest('[data-drop-slot]');if(!slot||!e.dataTransfer)return;e.preventDefault();slot.classList.remove('is-drop-target');setActClause(e.dataTransfer.getData('text/plain'),true);});
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));$('#notes').addEventListener('click',()=>open('notes'));['#close','#return'].forEach(s=>$(s).addEventListener('click',()=>$('#station').close()));
$('#next-exercise').addEventListener('click',()=>{if(berlinStore){void openStudentFachoda();}else if(teacherPreviewAuthenticated||firstExerciseComplete())open('exercise2',teacherPreviewAuthenticated);});
for(const id of ['#m3-room-header','#m3-dialog-header'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-m3-room]');if(!b||b.disabled)return;closeRouteMenus();const n=Number(b.dataset.m3Room);if(n===1){if(currentExercise!==1)$('#station').close();currentExercise=1;syncItinerary();}else if(n===2&&(firstExerciseComplete()||teacherSecondPreview)){if(currentExercise!==2||!$('#station').open){if(berlinStore)void openStudentFachoda();else open('exercise2');}}else if(n===3&&(teacherPreviewAuthenticated||(firstExerciseComplete()&&secondExerciseComplete()))){if(currentExercise!==3||!$('#station').open){if(berlinStore)void openStudentAtlas();else open('exercise3');}}else if(n===4&&(teacherPreviewAuthenticated||thirdExerciseComplete())){if(currentExercise!==4||!$('#station').open){if(berlinStore)void openStudentEnigma();else open('exercise4');}}else if(n===5&&(teacherPreviewAuthenticated||fourthExerciseComplete())){if(currentExercise!==5||!$('#station').open){if(berlinStore)void openStudentCinema();else open('exercise5');}}else if(n===6&&(teacherPreviewAuthenticated||cinemaStore?.state.completedAt)){location.assign('./historiaren-epaimahaia.html'+(teacherPreviewAuthenticated?'?preview=1':''));}});
$('#station').addEventListener('close',()=>{detachFachoda($('#station-body'));detachAtlas($('#station-body'));detachEnigma($('#station-body'));detachCinema($('#station-body'));currentExercise=1;syncItinerary();paintSyncBars();});
$('#verify').addEventListener('click',async()=>{
 if(!localExerciseComplete())return;
 if(!berlinStore){$('#status').textContent='Berlingo akta zigilatuta · Irakaslearen aurrebista';$('#status').className='status success';return;}
 const result=await berlinStore.submit();if(result==='completed')void ensureFachodaStore();
 $('#status').textContent=result==='completed'?'Berlingo aretoa gaindituta · Zerbitzarian gordeta':result==='rejected'?'Ez da zuzena. Berrikusi erantzun guztiak.':result==='conflict'?'Taldeko aldaketak ebatzi.':'Ezin izan da egiaztatu. Saiatu berriro.';
 $('#status').className='status '+(result==='completed'?'success':'error');paint();
});
const art=$('#room-art');const assetError=$('#asset-error');let localUrl=null;function failed(){assetError.hidden=false;}art.addEventListener('error',failed);art.addEventListener('load',()=>{assetError.hidden=true});if(art.complete&&!art.naturalWidth)failed();$('#local-image').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(file);art.src=localUrl;});
async function init(){try{
 if(!window.supabase)throw Error('client');
 const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('user');
 const {data:profile,error:pe}=await db.from('profiles').select('role,team_id').eq('id',user.id).single();if(pe||!profile)throw Error('role');
 const preview=new URLSearchParams(location.search).get('preview')==='1';
 if(preview&&profile.role==='teacher'){
  teacherPreviewAuthenticated=true;teacherPreviewDb=db;teacherSecondPreview=true;mountMission3ClassProgress($('#berlin .toolbar'));mountMission3ClassProgress($('#station .dialog-foot'));$('#gate').hidden=true;$('#berlin').hidden=false;paint();
  const params=new URLSearchParams(location.search);if(params.get('station')==='act'){open('act');}else if(params.get('station')==='map'){open('map');}else if(params.get('station')==='cartoon'){data.cartoonPage=-1;open('cartoon');}else if(params.get('station')==='atlas'){open('exercise3');}else if(params.get('station')==='enigma'){open('exercise4');}else if(params.get('station')==='cinema'){open('exercise5');}else if(params.get('station')==='fachoda'){const phase=params.get('phase');open('exercise2',true,['1','2','3'].includes(phase)?Number(phase)-1:undefined);}
 }else if(!preview&&profile.role==='student'&&profile.team_id){
  const access=await db.rpc('mission3_access_status');if(access.error||access.data!==true)throw Error('closed');
  studentAuthorized=true;
  let storage;try{storage=window.localStorage;}catch{}
  studentIdentity={db,teamId:profile.team_id,userId:user.id,storage};recordRoomEntry=createRoomEntryRecorder(db);
  berlinStore=createMission3RoomStore({transport:createMission3Rpc(db,1),teamId:profile.team_id,userId:user.id,exercise:1,storage,notify:renderStudentSync});
  lastProjection=projection(berlinDraft(data));
  if(!await berlinStore.load()){berlinStore.dispose();berlinStore=null;throw Error('load');}
  restoring=true;restoreBerlinDraft(data,berlinStore.state.draft);lastProjection=projection(berlinDraft(data));restoring=false;
  $('#berlin .notice').textContent='1. ariketa · Taldeko ikerketa';
  $('#berlin .toolbar > a').href='./index.html';
  mountStudentSync();renderStudentSync(berlinStore.state);
  const boardOptions={preview:false,teamId:profile.team_id,loadRows:async()=>{const r=await db.rpc('mission3_class_progress_members',{});if(r.error)throw r.error;return r.data;}};mountMission3ClassProgress($('#berlin .toolbar'),boardOptions);mountMission3ClassProgress($('#station .dialog-foot'),boardOptions);
  $('#gate').hidden=true;$('#berlin').hidden=false;
  if(!berlinStore.state.completedAt)recordRoomEntry(1);
  window.addEventListener('online',refreshStudent);window.addEventListener('focus',refreshStudent);document.addEventListener('visibilitychange',refreshStudent);
  studentPoll=setInterval(refreshStudent,10000);
  window.addEventListener('pagehide',()=>{clearInterval(studentPoll);studentAuthorized=false;berlinStore?.dispose();fachodaStore?.dispose();atlasStore?.dispose();enigmaStore?.dispose();cinemaStore?.dispose();},{once:true});
  db.auth.onAuthStateChange?.(event=>{if(event==='SIGNED_OUT'){clearInterval(studentPoll);studentAuthorized=false;berlinStore?.dispose();fachodaStore?.dispose();atlasStore?.dispose();enigmaStore?.dispose();cinemaStore?.dispose();location.replace('./index.html');}});
  const station=new URLSearchParams(location.search).get('station');if(firstExerciseComplete()){await ensureFachodaStore();if(secondExerciseComplete())await ensureAtlasStore();if(thirdExerciseComplete())await ensureEnigmaStore();if(fourthExerciseComplete())await ensureCinemaStore();if(station==='fachoda')await openStudentFachoda();else if(station==='atlas'&&secondExerciseComplete())await openStudentAtlas();else if(station==='enigma'&&thirdExerciseComplete())await openStudentEnigma();else if(station==='cinema'&&fourthExerciseComplete())await openStudentCinema();}if(['act','map','cartoon','notes'].includes(station))open(station);
 }else throw Error('role');
 }catch{location.replace('./index.html');}}
window.addEventListener('load',init,{once:true});
