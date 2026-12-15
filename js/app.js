import {collectMission1} from "./ww1-m1-storage.mjs?v=1";
import {showWorldScreen,hideWorldScreen,mountWorldReturn} from "./world-selector.mjs?v=ww1m4-v1";
import {readWarMissionCompletions} from "./ww1-soldier-progress.mjs?v=2";
import {mission4Route,readMission4Completions} from './m4-access.mjs';
import {mountMission4Header} from './m4-mission-header.mjs?v=33';
import {renderMission4Observations} from './m4-teacher-observations.mjs?v=1';
import {renderMission3Observations,tickMission3Timers} from './m3-teacher-observations.mjs?v=phase7-3';
import { renderTeacherLiveProgress,indexTeacherActivity } from "./teacher-live-progress.js?v=20261124-atlas2";
import { startClassAccess, stopClassAccess, renderClassAccessControls } from "./class-access.js?v=20261124-access2";
import { SUPABASE_URL, SUPABASE_ANON_KEY, DEMO_MODE } from "./config.js";
import { renderVestibuloC } from "./vestibulo-c-auth.js?v=cartela-fina1";
import { renderMission1ClassProgress } from "./classroom-progress.js?v=m3-taldeak1";
import { renderTeacherRoster } from "./teacher-roster.js?v=20261124-4b1";
import { mountClassroomProgressPanel, unmountClassroomProgressPanel } from "./classroom-progress-overlay.js?v=20261125-emblems2";
import { euskaratuMisioa } from "./euskara-ikasleak.js";
import { mountGallery, ITEMS as GALLERY_ITEMS } from "./galeria-potencias.js?v=20261125-emblems2";
import { createGallerySharedDraft } from "./galeria-borrador-compartido.js?v=20261123-talde1";
import { renderMuseumPassport, confirmedStamp } from "./museum-passport.js?v=20261125-signatures29";
import {readExpedition,renderExpedition,activateAtlasPhoto} from "./museum-expedition.js?v=m4-access1";
import {walletContext,prepareWallet} from "./museum-wallet.js?v=20261124-atlas2";
import { MISSION2_OPEN, MISSION2_LOCKED_TEXT } from './mission-release.js?v=20261124-lock1';
const $ = s => document.querySelector(s);
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = s => s ? new Date(s).toLocaleString("eu-ES",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:"Europe/Madrid"}) : "Pendiente";
const time = () => new Date().toISOString();
const DEMO_TEAMS = [{id:"atlas",name:"Atlas inperioa",members:["Ane","Iker","Leire"]},{id:"nilo",name:"Niloko taldea",members:["Maialen","Jon","Irati"]},{id:"brujula",name:"Iparrorratza",members:["Unai","June","Oier"]},{id:"horizonte",name:"Zerumuga",members:["Nora","Aitor","Miren"]}];
const DEMO_MISSIONS = [
{id:1,title:"¿Por qué expandirse?",subtitle:"Las causas del imperialismo",intro:"Investiga las razones económicas, políticas y culturales que impulsaron la expansión imperial europea.",questions:[{id:"a1",text:"¿Qué buscaban obtener las potencias industriales en las colonias?",options:["Materias primas y nuevos mercados","El cierre de sus fábricas","El fin del comercio exterior"],correct:0,explanation:"La industrialización intensificó la búsqueda de materias primas y mercados."},{id:"a2",text:"¿Qué motivación política favoreció la expansión colonial?",options:["La desaparición del nacionalismo","El prestigio y la rivalidad entre potencias","La abolición de los Estados europeos"],correct:1,explanation:"Competir por territorios se convirtió en una expresión de poder internacional."},{id:"a3",text:"¿Qué idea se utilizó para justificar ideológicamente la dominación?",options:["La igualdad efectiva de todos los pueblos","La superioridad racial y la supuesta misión civilizadora","La autodeterminación colonial"],correct:1,explanation:"Estas ideologías racistas pretendieron legitimar la conquista."}]},
{id:2,title:"El reparto de África",subtitle:"La Conferencia de Berlín",intro:"Analiza cómo las potencias europeas establecieron reglas para expandir su dominio sin participación de los pueblos africanos.",questions:[{id:"b1",text:"¿En qué años se celebró la Conferencia de Berlín?",options:["1789–1791","1884–1885","1919–1920"],correct:1,explanation:"La conferencia se celebró entre noviembre de 1884 y febrero de 1885."},{id:"b2",text:"¿Participaron representantes de las sociedades africanas en las decisiones?",options:["Sí, con el mismo poder que Europa","No, fueron excluidos de las negociaciones","Sí, como únicos participantes"],correct:1,explanation:"Las potencias negociaron sobre territorios africanos sin representación africana."},{id:"b3",text:"¿Qué principio favoreció el reconocimiento de nuevas posesiones costeras?",options:["Ocupación efectiva","Sufragio universal","Neutralidad permanente"],correct:0,explanation:"El principio de ocupación efectiva buscó acreditar el control territorial."}]},
{id:3,title:"Los imperios coloniales",subtitle:"Potencias y territorios",intro:"Reconoce la distribución desigual de poder entre distintos imperios y territorios dominados.",questions:[{id:"c1",text:"¿Qué país gobernaba la India en el cambio del siglo XIX al XX?",options:["Francia","Reino Unido","Portugal"],correct:1,explanation:"India era el principal territorio del Raj británico."},{id:"c2",text:"¿Qué país controló el Estado Libre del Congo hasta 1908 como posesión personal de su rey?",options:["Bélgica, mediante Leopoldo II","Alemania, mediante Bismarck","España, mediante Alfonso XIII"],correct:0,explanation:"Leopoldo II fue soberano del Estado Libre del Congo hasta su anexión por Bélgica en 1908."},{id:"c3",text:"¿Qué territorio estuvo bajo dominio colonial francés?",options:["Argelia","Canadá","Australia"],correct:0,explanation:"Francia conquistó Argelia desde 1830 y extendió allí su control."}]},
{id:4,title:"Voces de las colonias",subtitle:"Fuentes e impactos",intro:"Examina cómo la colonización transformó vidas, recursos, trabajo y culturas, considerando perspectivas colonizadas.",questions:[{id:"d1",text:"¿Cuál fue una consecuencia frecuente del dominio colonial?",options:["La desaparición de toda desigualdad","La explotación de recursos y del trabajo","La independencia inmediata"],correct:1,explanation:"Numerosos sistemas coloniales recurrieron al trabajo forzado y a la extracción de recursos."},{id:"d2",text:"Al analizar una fuente colonial, ¿qué conviene preguntarse?",options:["Quién la creó, para quién y con qué propósito","Solo si es antigua","Si contiene muchas imágenes"],correct:0,explanation:"La autoría, el contexto y la intención son fundamentales para interpretar fuentes."},{id:"d3",text:"¿Por qué una frontera colonial podía causar conflictos?",options:["Porque siempre seguía las comunidades locales","Porque podía ignorar poblaciones, relaciones y realidades previas","Porque eliminaba cualquier rivalidad"],correct:1,explanation:"Muchos límites se establecieron sin considerar las realidades sociales previas."}]},
{id:5,title:"Resistencias y consecuencias",subtitle:"Conflictos y legados",intro:"Descubre las respuestas de las poblaciones colonizadas y reflexiona sobre los legados del imperialismo.",questions:[{id:"e1",text:"¿Qué describe mejor la respuesta de las poblaciones colonizadas?",options:["No hubo oposición","Hubo distintas formas de resistencia y negociación","Todos apoyaron el control europeo"],correct:1,explanation:"Hubo resistencia armada, política y cultural, además de negociaciones."},{id:"e2",text:"¿Qué levantamiento se desarrolló en China alrededor de 1900 contra la influencia extranjera?",options:["La rebelión de los bóxers","La Revolución de los Claveles","La Comuna de París"],correct:0,explanation:"El levantamiento de los bóxers fue parte de un contexto de fuertes tensiones con las potencias extranjeras."},{id:"e3",text:"¿Cuál es una forma rigurosa de estudiar el legado del imperialismo?",options:["Escuchar solo a los colonizadores","Comparar fuentes y estudiar efectos a largo plazo","Ignorar los hechos de violencia"],correct:1,explanation:"La historia requiere contrastar perspectivas, evidencias y consecuencias."}]},
{id:6,title:"El desafío final",subtitle:"Mapas, elección y presentación",intro:"La simulación final permite reclamar un territorio disponible en África o Asia y entregar una investigación en PDF. La reclamación es una mecánica crítica para debatir el reparto colonial: no implica derechos reales sobre los pueblos ni territorios.",questions:[]}
];
const TERRITORIES=[
["DZ","Argelia","Africa"],["AO","Angola","Africa"],["BJ","Benín","Africa"],["BW","Botsuana","Africa"],["BF","Burkina Faso","Africa"],["BI","Burundi","Africa"],["CM","Camerún","Africa"],["CV","Cabo Verde","Africa"],["CF","República Centroafricana","Africa"],["TD","Chad","Africa"],["KM","Comoras","Africa"],["CD","R. D. del Congo","Africa"],["CG","República del Congo","Africa"],["CI","Costa de Marfil","Africa"],["DJ","Yibuti","Africa"],["EG","Egipto","Africa"],["GQ","Guinea Ecuatorial","Africa"],["ER","Eritrea","Africa"],["SZ","Esuatini","Africa"],["ET","Etiopía","Africa"],["GA","Gabón","Africa"],["GM","Gambia","Africa"],["GH","Ghana","Africa"],["GN","Guinea","Africa"],["GW","Guinea-Bisáu","Africa"],["KE","Kenia","Africa"],["LS","Lesoto","Africa"],["LR","Liberia","Africa"],["LY","Libia","Africa"],["MG","Madagascar","Africa"],["MW","Malaui","Africa"],["ML","Malí","Africa"],["MR","Mauritania","Africa"],["MU","Mauricio","Africa"],["MA","Marruecos","Africa"],["MZ","Mozambique","Africa"],["NA","Namibia","Africa"],["NE","Níger","Africa"],["NG","Nigeria","Africa"],["RW","Ruanda","Africa"],["ST","Santo Tomé y Príncipe","Africa"],["SN","Senegal","Africa"],["SC","Seychelles","Africa"],["SL","Sierra Leona","Africa"],["SO","Somalia","Africa"],["ZA","Sudáfrica","Africa"],["SS","Sudán del Sur","Africa"],["SD","Sudán","Africa"],["TZ","Tanzania","Africa"],["TG","Togo","Africa"],["TN","Túnez","Africa"],["UG","Uganda","Africa"],["ZM","Zambia","Africa"],["ZW","Zimbabue","Africa"],
["AF","Afganistán","Asia"],["SA","Arabia Saudí","Asia"],["AM","Armenia","Asia"],["AZ","Azerbaiyán","Asia"],["BH","Baréin","Asia"],["BD","Bangladés","Asia"],["BT","Bután","Asia"],["BN","Brunéi","Asia"],["KH","Camboya","Asia"],["CN","China","Asia"],["CY","Chipre","Asia"],["GE","Georgia","Asia"],["IN","India","Asia"],["ID","Indonesia","Asia"],["IR","Irán","Asia"],["IQ","Irak","Asia"],["IL","Israel","Asia"],["JP","Japón","Asia"],["JO","Jordania","Asia"],["KZ","Kazajistán","Asia"],["KW","Kuwait","Asia"],["KG","Kirguistán","Asia"],["LA","Laos","Asia"],["LB","Líbano","Asia"],["MY","Malasia","Asia"],["MV","Maldivas","Asia"],["MN","Mongolia","Asia"],["MM","Myanmar","Asia"],["NP","Nepal","Asia"],["KP","Corea del Norte","Asia"],["KR","Corea del Sur","Asia"],["OM","Omán","Asia"],["PK","Pakistán","Asia"],["PS","Palestina","Asia"],["PH","Filipinas","Asia"],["QA","Catar","Asia"],["RU","Rusia","Asia"],["SG","Singapur","Asia"],["LK","Sri Lanka","Asia"],["SY","Siria","Asia"],["TW","Taiwán","Asia"],["TJ","Tayikistán","Asia"],["TH","Tailandia","Asia"],["TL","Timor Oriental","Asia"],["TR","Turquía","Asia"],["TM","Turkmenistán","Asia"],["AE","Emiratos Árabes Unidos","Asia"],["UZ","Uzbekistán","Asia"],["VN","Vietnam","Asia"],["YE","Yemen","Asia"]];
const territories=TERRITORIES.map(([code,name,continent])=>({code,name,continent}));
const flag = code => /^[A-Z]{2}$/.test(code)?[...code].map(c=>String.fromCodePoint(127397+c.charCodeAt(0))).join(""):"🌐";
const key = "inperialismoa-demo-v1";
// El vestíbulo C es el menú oficial. La vista anterior se conserva como alternativa explícita.
let conceptCHome=new URLSearchParams(location.search).get("museo")!=="anterior";
let demoData; let db=null; let demo=false; let user=null; let teams=[],missions=[],progress=[],claims=[],submissions=[],profiles=[],attempts=[],answerDetails=[],assessments=[],classes=[],mission1FifthStates=[];let teacherClassId="";let teacherPreview=false;let teacherPreviewTeamId=null;let currentMission=0,teacherTab="overview",continent="Africa",selectedCountry=null;let galleryQuestionsOpen=false;let galleryStates=[];let galleryTeamDrafts=[];let galleryHistory=[];let biSistemaStates=[];let biSistemaTeamDrafts=[];let biSistemaAttempts=[];let empireDossierStates=[];let empireDossierAttempts=[];let responses={},checkFeedback=null;let realtimeChannel=null;let realtimeRefreshing=false,realtimeDirty=false;
let mission2Open=false,m2Rows=[],m2Error=false;
let mission4Open=false,m4Release=[],m4Rows=[],m4Observations=[],m4Error=true,m4ObservationError=true,m4ObservationAnchor=0;
let mission3Open=false,m3Release=[],m3Rows=[],m3Error=false,m3Observations=[],m3ObservationError=true,m3ObservationAnchor=0,m3TimerTicker=null;
let teacherActivity=new Map(),teacherActivityError=true,teacherLastSync=null,teacherActivityRequest=null,teacherMissionDates=new Map(),teacherDatesError=true;
let classProgressRows=[],classProgressError=false,classProgressTicker=null;
let classStudentRoster=[],issuedClassCredentials=[];
const storage = {read(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}},save(){if(demo)localStorage.setItem(key,JSON.stringify(demoData))}};
function initDemo(){demoData=storage.read()||{progress:[{team_id:"nilo",mission_id:1,completed_at:time(),completed_by:"demo",attempt_count:1},{team_id:"atlas",mission_id:1,completed_at:time(),completed_by:"demo",attempt_count:2},{team_id:"nilo",mission_id:2,completed_at:time(),completed_by:"demo",attempt_count:1}],claims:[{country_code:"EG",team_id:"nilo",claimed_at:time()}],submissions:[],attempts:[]};teams=DEMO_TEAMS;missions=DEMO_MISSIONS.map(euskaratuMisioa);progress=demoData.progress;claims=demoData.claims;submissions=demoData.submissions;attempts=demoData.attempts}
const accountIsTeacher=()=>user?.role==="teacher";
const isTeacher=()=>accountIsTeacher()&&!teacherPreview;
const viewTeamId=()=>teacherPreview?teacherPreviewTeamId:user?.team_id;
const mine=()=>teams.find(t=>t.id===viewTeamId());
// La insignia antigua se conserva en progress y en el panel docente.
// En el recorrido actual del alumno, el quinto juego confirmado por Supabase
// es el único que concede OSATUTA a la misión 1 y abre la misión 2.
// Mismo progreso real del primer itinerario para alumnado, profesor y vista previa.
// Los sellos anteriores se conservan en progress SOLO como archivo histórico.
const completed=(team,id)=>Number(id)===1&&!demo
 ?mission1FifthStates.some(e=>String(e.team_id)===String(team)&&Number(e.exercise)===5)
 :progress.some(p=>String(p.team_id)===String(team)&&Number(p.mission_id)===Number(id));
const countDone=team=>missions.filter(m=>completed(team,m.id)).length;
const available=id=>accountIsTeacher()||(id===1||id===2&&mission2Open&&completed(viewTeamId(),1)||id===3&&mission3Open&&completed(viewTeamId(),2)||id===4&&mission4Open);
const displayName=()=>teacherPreview?"Ikaslearen aurrebista":isTeacher()?"Irakaslea":(user?.name||"Ikaslea");
const missionById=id=>missions.find(m=>Number(m.id)===Number(id));
const cleanHtml = s=>esc(s).replace(/\n/g,"<br>");
function toast(message){const el=$("#toast");el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,3600)}
function modal(html){$("#modal-body").innerHTML=html;$("#modal").hidden=false}
function closeModal(){atlasRequest++;const atlas=$('#expedition-live');if(atlas){atlas.remove();document.querySelector('.c-museo-globe')?.focus({preventScroll:true});}const classBoard=$("#m1-class-modal-board");$("#modal").hidden=true;
 if(classBoard){classBoard.textContent="";document.querySelector('[data-m1-class-progress]')?.focus();}
 if(issuedClassCredentials.length){issuedClassCredentials=[];$("#modal-body").textContent="";}
}
let worldChoice="selector";
let teacherWorldChoice="museum";
function leaveTeacherWorld(){if(!accountIsTeacher())return;teacherPreview=false;teacherPreviewTeamId=null;teacherWorldChoice="museum";currentMission=0;galleryQuestionsOpen=false;responses={};checkFeedback=null;render();window.scrollTo(0,0)}
function rememberWorld(value){worldChoice=value;try{if(user?.id)sessionStorage.setItem("inperialismoa:world:"+user.id,value)}catch{}}
function restoreWorld(freshLogin,hash){if(freshLogin)return "selector";if(hash==="#mission1gallery"||hash==="#mission2"||hash==="#mission4")return "museum";try{const saved=sessionStorage.getItem("inperialismoa:world:"+user.id);return ["selector","museum","war"].includes(saved)?saved:"selector"}catch{return "selector"}}
function selectWorld(value){if(!user||accountIsTeacher()&&!teacherPreview)return;if(accountIsTeacher())teacherWorldChoice=value;else rememberWorld(value);currentMission=0;galleryQuestionsOpen=false;responses={};checkFeedback=null;render();window.scrollTo(0,0)}
function switchScreen(logged){if(!logged){worldChoice="selector";teacherWorldChoice="museum";hideWorldScreen();if($('#expedition-live'))closeModal();walletContext(null);stopClassAccess();if($('#m1-class-modal-board')){closeModal();$('#modal-body').textContent='';}issuedClassCredentials=[];classStudentRoster=[];unmountClassroomProgressPanel();$("#view")?.__galleryCleanup?.();teacherPreview=false;teacherPreviewTeamId=null}$("#loading").hidden=true;$("#login-screen").hidden=logged;$("#app-shell").hidden=!logged;$("#demo-banner").hidden=!demo;$("#demo-access").hidden=!demo;$("#mode-badge").hidden=!demo;if(logged)render()}
function render(){if(!user)return;const visibleWorld=accountIsTeacher()?(teacherPreview?teacherWorldChoice:"museum"):worldChoice;if(visibleWorld!=="museum"){unmountClassroomProgressPanel();$("#view")?.__galleryCleanup?.();$("#app-shell").hidden=true;showWorldScreen(visibleWorld,{warPreview:accountIsTeacher(),warDraftScope:!accountIsTeacher()&&user?.id&&viewTeamId()?user.id+":"+viewTeamId():null,readWarProgress:()=>demo?[]:readWarMissionCompletions(db,viewTeamId()),validateWarMission3:async (scope,p_answers)=>{
 if(demo||accountIsTeacher()||!user?.id||!viewTeamId()||scope!==user.id+":"+viewTeamId())return null;
 const {data,error}=await db.rpc("ww1_validate_mission3",{p_answers});
 if(error)throw error;
 return data;
},validateWarMission4:async (scope,p_answers)=>{
 if(demo||accountIsTeacher()||!user?.id||!viewTeamId()||scope!==user.id+":"+viewTeamId())return null;
 const {data,error}=await db.rpc("ww1_validate_mission4",{p_answers});
 if(error)throw error;
 return data;
},completeWarMission2:async p_answers=>{
 if(demo||accountIsTeacher()||!user?.id||!viewTeamId())return null;
 const {data,error}=await db.rpc("ww1_complete_mission2",{p_answers});
 if(error)throw error;
 return data||null;
},completeWarMission1:async()=>{if(demo||accountIsTeacher()||!user?.id||!viewTeamId())return null;const p_answers=collectMission1(user.id+":"+viewTeamId());const {data,error}=await db.rpc("ww1_complete_mission1",{p_answers});if(error)throw error;return data||null;},museum:()=>selectWorld("museum"),war:()=>selectWorld("war"),back:()=>selectWorld("selector"),logout:accountIsTeacher()?leaveTeacherWorld:()=>$("#logout-btn").click(),logoutLabel:accountIsTeacher()?"← Irakaslearen panelera":"Irten ↗"});return;}hideWorldScreen();$("#app-shell").hidden=false;if(!(currentMission===0&&conceptCHome&&!accountIsTeacher()))unmountClassroomProgressPanel();const showGallery=currentMission===1&&!galleryQuestionsOpen&&!isTeacher();if(!showGallery&&$("#view").__galleryCleanup)$("#view").__galleryCleanup();$("#app-shell").classList.toggle("gallery-active",showGallery);$("#app-shell").classList.toggle("museum-replica-home",!isTeacher()&&currentMission===0&&!conceptCHome);$("#app-shell").classList.toggle("museo-c-enabled",!isTeacher()&&currentMission===0&&conceptCHome&&(!!viewTeamId()||teacherPreview));$("#topbar-user").textContent=displayName();$("#team-summary").innerHTML=isTeacher()?'<div class="team-name">Irakaslearen ikuspegia</div><p class="team-members">Kudeaketa eta jarraipen pribatua</p>':('<div class="team-name">'+esc(mine()?.name||"Taldea")+'</div><div class="team-members">'+(mine()?.members||[]).map(esc).join(" · ")+'</div><div class="team-progress"><span style="width:'+Math.round(100*[1,2,3,4].filter(id=>completed(viewTeamId(),id)).length/4)+'%"></span></div><div class="team-members">'+[1,2,3,4].filter(id=>completed(viewTeamId(),id)).length+' / 4 misio osatuta</div>');$("#mission-count").textContent=isTeacher()?missions.length:4;
$("#mission-nav").innerHTML=(isTeacher()?'<button class="nav-mission '+(currentMission===0&&!teacherPreview?'active':'')+'" data-view="teacher"><span class="nav-number">⌂</span><span class="nav-title">Irakaslearen panela</span></button><button class="nav-mission '+(teacherPreview?'active':'')+'" data-view="preview"><span class="nav-number">👁</span><span class="nav-title">Ikaslearen ikuspegia</span></button>':'<button class="nav-mission '+(currentMission===0?'active':'')+'" data-view="home"><span class="nav-number">⌂</span><span class="nav-title">Nire espedizioa</span></button>')+(isTeacher()?missions:missions.filter(m=>m.id>=1&&m.id<=4)).map(m=>{const locked=!available(m.id),done=!isTeacher()&&completed(viewTeamId(),m.id);return '<button class="nav-mission '+(currentMission===m.id?'active ':'')+(done?'done':'')+'" data-mission="'+m.id+'" '+(locked?'disabled':'')+'><span class="nav-number">'+(done?'✓':locked?'🔒':m.id)+'</span><span><span class="nav-title">'+esc(m.title)+'</span><br><span class="nav-sub">'+(done?'Osatuta':m.id===3&&!accountIsTeacher()&&mission3Open?(locked?'IREKITA · Amaitu II. misioa':'IREKITA · HASI'):locked?(m.id>=3?'Prestatzen':'Blokeatuta'):'Eskuragarri')+'</span></span></button>'}).join("");
paintScoreboard();
if(isTeacher()&&currentMission===0)renderTeacher();else if(currentMission===0)renderHome();else if(currentMission===6)renderFinal();else renderMission();
$("#view").dataset.museumPage=isTeacher()?"teacher":currentMission===0?"home":currentMission===6?"final":"mission";
 if((!accountIsTeacher()||teacherPreview)&&currentMission===0)mountWorldReturn(()=>selectWorld("selector"));
if(teacherPreview)$("#view").insertAdjacentHTML("afterbegin",'<div class="notice amber" style="margin:12px auto;max-width:1100px"><strong>Ikaslearen aurrebista · '+esc(mine()?.name||"probako taldea")+'</strong> — Ikaslearen interfazea ikusten ari zara. Ezingo duzu erantzunik, PDF-rik edo lurralderik gorde. <button type="button" class="btn outline" id="return-to-teacher" style="margin-left:10px">← Irakaslearen panelera</button></div>');
}
// El marcador se pinta aparte: una actualización no desmonta ni reinicia los juegos.
function paintScoreboard(){
 paintClassProgressModal();
 const board=$("#scoreboard");
 if(!board||!user)return;
 const first=currentMission===0||currentMission===1;
 const title=document.querySelector(".sidebar-section-title .live-pulse")?.parentElement?.querySelector("span:first-child");
 const hint=document.querySelector(".sidebar .aside-explainer");
 if(title)title.textContent=first?'1. MISIOA · TALDEEN AURRERAPENA':'MISIOA HONETAKO TALDEAK';
 if(hint)hint.textContent=first?'1–5: ariketa gaindituta · M: misio osoa. Ikusten dena taldearen aurrerapen baieztatua da.':
   '✓ ikurrak hautatutako misioa osorik gainditu duen taldea adierazten du.';
 let html;
 if(first&&!demo){
   const selectedClass=teacherPreview?mine()?.class_id:
     accountIsTeacher()?(teacherClassId||null):mine()?.class_id;
   html=renderMission1ClassProgress(classProgressRows,{
     ownTeamId:viewTeamId(),classId:selectedClass??null,error:classProgressError
   });
 }else{
   const visibleTeams=teacherPreview?teams.filter(t=>t.class_id===mine()?.class_id):
     !accountIsTeacher()?teams.filter(t=>!mine()?.class_id||t.class_id===mine()?.class_id):
     (teacherClassId?teams.filter(t=>String(t.class_id)===String(teacherClassId)):teams);
   html=visibleTeams.map(t=>'<div class="score-row"><span>'+esc(t.name)+'</span><span aria-label="'+
     (completed(t.id,currentMission)?'Osatuta':'Zain')+'" class="'+
     (completed(t.id,currentMission)?'score-check':'score-pending')+'">'+
     (completed(t.id,currentMission)?'✓':'○')+'</span></div>').join('');
 }
 board.classList.toggle('scoreboard-m1',first&&!demo);
 if(board.innerHTML!==html)board.innerHTML=html;
}
// Consulta mínima y periódica: incluye también los equipos de clase que RLS
// no permite consultar directamente en las tablas privadas de cada juego.
async function syncClassProgress(){
 if(!db||!user||demo)return;
 const forUser=user.id;
 try{
   const {data,error}=await db.rpc('mission1_class_progress_members');
   if(!user||user.id!==forUser)return; // Evitar mezclar datos de dos sesiones.
   if(error)throw error;
   classProgressRows=Array.isArray(data)?data:[];
   classProgressError=false;
 }catch(error){
   if(!user||user.id!==forUser)return;
   console.warn('Taldeen aurrerapena ezin da eguneratu',error);
   classProgressError=true; // Sin datos: nunca se inventan sellos.
 }
 paintScoreboard();
 await syncMission2Status(forUser);
 await syncMission3Status(forUser);
 await syncMission4Status(forUser);
 if(user?.id===forUser&&isTeacher())void refreshWarTeacherBoard();
}
async function syncMission2Status(forUser=user?.id){
 if(!user||demo)return;
 if(accountIsTeacher()){
  if(!isTeacher()||!['overview','mission2'].includes(teacherTab))return;
  try{const {data,error}=await db.rpc('mission2_class_progress_members');if(error)throw error;if(user?.id!==forUser)return;m2Rows=Array.isArray(data)?data:[];m2Error=false;}catch(e){m2Error=true;}
  if(user?.id!==forUser||!isTeacher())return;
  if(teacherTab==='mission2'&&$('#teacher-panel'))$('#teacher-panel').innerHTML=teacherPanel();
  if(teacherTab==='overview')await syncTeacherActivity(forUser);
 }else{
  let next=false;try{const {data,error}=await db.rpc('mission2_access_status',{});next=!error&&data===true}catch{}
  if(user?.id!==forUser)return;
  if(next!==mission2Open){mission2Open=next;if(currentMission===0)render();}
 }
}
async function syncMission3Status(forUser=user?.id,{paint=true}={}){
 if(!user||demo)return;
 if(accountIsTeacher()){
  const [release,board,observation]=await Promise.all([db.rpc('teacher_mission3_release_status',{}),db.rpc('mission3_class_progress_members',{}),db.rpc('teacher_mission3_observations',{})].map(x=>Promise.resolve(x).catch(error=>({error}))));
  if(user?.id!==forUser)return;
  m3Release=release.error?[]:release.data||[];m3Rows=board.error?[]:board.data||[];m3Error=!!board.error;m3Observations=Array.isArray(observation.data)?observation.data:[];m3ObservationError=!!observation.error;m3ObservationAnchor=Date.now();
  const target=$('#m3-teacher-controls');if(paint&&target&&!target.contains(document.activeElement))target.innerHTML=mission3TeacherControls();else if(paint&&$('#m3-observations'))$('#m3-observations').innerHTML=renderMission3Observations(m3Observations,{classId:teacherClassId||null,error:m3ObservationError,anchor:m3ObservationAnchor});
 }else{
  let next=false;try{const r=await db.rpc('mission3_access_status',{});next=!r.error&&r.data===true;}catch{}
  if(user?.id!==forUser)return;
  if(next!==mission3Open){mission3Open=next;if(paint&&currentMission===0&&!$('#expedition-live'))render();}
 }
}
async function syncMission4Status(forUser=user?.id,{paint=true}={}){
 if(!user||demo)return;
 const call=async(name)=>{try{return await db.rpc(name,{})}catch(error){return {error}}};
 if(accountIsTeacher()){
  const [release,board,observation,exceptions]=await Promise.all(['teacher_mission4_release_status','mission4_class_progress_members','teacher_mission4_live_observations','teacher_mission4_exception_status'].map(call));
  if(user?.id!==forUser)return;
  m4Release=Array.isArray(release.data)?release.data.map(r=>({...r,allow_without_m3:!exceptions.error&&Array.isArray(exceptions.data)?exceptions.data.find(e=>String(e.class_id)===String(r.class_id))?.allow_without_m3:undefined})):[];m4Rows=Array.isArray(board.data)?board.data:[];m4Observations=Array.isArray(observation.data)?observation.data:[];m4Error=!!board.error||!Array.isArray(board.data);m4ObservationError=!!observation.error||!Array.isArray(observation.data);m4ObservationAnchor=Date.now();
  const target=$('#m4-teacher-controls');if(paint&&target&&!target.contains(document.activeElement))target.innerHTML=mission4TeacherControls();else if(paint&&$('#m4-observations'))$('#m4-observations').innerHTML=renderMission4Observations(m4Observations,{classId:teacherClassId||null,error:m4ObservationError,anchor:m4ObservationAnchor});
 }else{
  const result=await call('mission4_access_status');if(user?.id!==forUser)return;
  const open=!result.error&&result.data===true;if(open!==mission4Open){mission4Open=open;if(paint&&currentMission===0&&!$('#expedition-live'))render()}
 }
}
function stopClassProgressPolling(){
 if(m3TimerTicker!==null)clearInterval(m3TimerTicker);m3TimerTicker=null;
 if(classProgressTicker!==null)clearInterval(classProgressTicker);
 classProgressTicker=null;
}
function startClassProgressPolling(){
 stopClassProgressPolling();
 if(demo)return;
 if(accountIsTeacher())m3TimerTicker=setInterval(()=>{if(user&&isTeacher()&&!document.hidden){tickMission3Timers($('#m3-observations'));tickMission3Timers($('#m4-observations'));}},1000);
 classProgressTicker=setInterval(()=>{
   if(user&&!document.hidden)void syncClassProgress();
 },15000);
}
function refreshClassProgressWhenVisible(){
 if(user&&!document.hidden&&!demo)void syncClassProgress();
}
window.addEventListener('focus',refreshClassProgressWhenVisible);
window.addEventListener('online',refreshClassProgressWhenVisible);
document.addEventListener('visibilitychange',refreshClassProgressWhenVisible);
function pageHeading(eyebrow,title,desc,pill){return '<div class="page-top"><div><div class="eyebrow">'+esc(eyebrow)+'</div><h1>'+esc(title)+'</h1><p class="page-desc">'+esc(desc)+'</p></div>'+(pill?'<span class="step-pill">'+esc(pill)+'</span>':'')+'</div>'}
function renderHome(){
 if(conceptCHome && (viewTeamId()||teacherPreview)){
  if(!demo&&!accountIsTeacher()&&db&&!document.querySelector('.m1-class-widget'))
    mountClassroomProgressPanel(db,viewTeamId());
  const id=viewTeamId();
  const completedIds=[1,2,3,4].filter(missionId=>completed(id,missionId));
  // Desacoplar temporalmente el marcador para preservar eventos y temporizador.
  const classWidget=document.querySelector('.m1-class-widget');
  classWidget?.remove();
  $("#view").innerHTML=renderVestibuloC({teamName:mine()?.name||"Taldea",completedIds,preview:teacherPreview,mission2Open:mission2Open||accountIsTeacher(),mission3Open:mission3Open||accountIsTeacher(),mission4Open:mission4Open||accountIsTeacher()&&completedIds.includes(3)});
  if(classWidget)document.querySelector('.c-museo-toolbar-actions')?.append(classWidget);
  return;
 }
 const museumMissions=missions.filter(m=>m.id>=1&&m.id<=4);
 const total=4;
 const n=[1,2,3,4].filter(id=>completed(viewTeamId(),id)).length;
 const pct=total?Math.round(100*n/total):0;
 const active=(mission4Open&&!completed(viewTeamId(),4)?museumMissions.find(m=>Number(m.id)===4):null)||museumMissions.find(m=>!completed(viewTeamId(),m.id))||museumMissions.at(-1);
 const next=active?museumMissions.find(m=>m.id===Number(active.id)+1):null;
 const ownDone=active?completed(viewTeamId(),active.id):false;
 const question=active?.questions?.[0];
 const progressRows=museumMissions.map(m=>{
   const done=completed(viewTeamId(),m.id);
   return `<li><span class="museum-progress-dot ${done?'is-complete':''}">${done?'✓':''}</span><span>Misioa ${esc(m.id)}</span></li>`;
 }).join("");
 const action=(m,label,extra="")=>m?`<button type="button" class="btn ${extra}" ${available(m.id)?`data-mission="${m.id}"`:"disabled"}>${label}</button>`:"";
 const heading=active?`<div class="museum-gallery-heading"><div class="eyebrow">IBILBIDE DIDAKTIKOA · XIX. MENDEA</div><h1>${esc(active.title)}</h1><p>${esc(active.intro||"Munduko botereen hedapena eta haren ondorioak ikertzeko ibilbidea.")}</p></div>`:"";
 const featured=active?`
 <section class="museum-showcase" aria-label="Misioaren aurkezpena">
  <article class="museum-feature museum-feature-primary">
   <div class="museum-feature-photo museum-art museum-art--factory" role="img" aria-label="Industria eta lantegi historikoen grabatua"></div>
   <div class="museum-feature-copy">
    <span class="museum-object-label">MISIOA ${String(active.id).padStart(2,"0")}</span>
    <h2>${esc(active.subtitle||active.title)}</h2>
    <p>${esc(active.intro||"Aztertu testuinguru historikoa eta osatu ikerketa.")}</p>
    ${action(active,ownDone?"Misioa berrikusi →":"Misioa hasi →","primary")}
   </div>
  </article>
  <article class="museum-feature museum-feature-question">
   <div class="museum-feature-copy">
    <span class="museum-object-label">GALDERA GAKOA</span>
    <h2>${esc(question?.text||"Zein izan ziren inperialismoaren kausak eta ondorioak?")}</h2>
    <p>Ikerketari ekin eta erantzunak aztertu.</p>
    ${action(active,"Galderak ikusi →","outline")}
   </div>
   <div class="museum-feature-photo museum-art museum-art--globe" role="img" aria-label="Atlas eta munduko globo historikoa"></div>
  </article>
 </section>`:"";
 const third=next?`
  <div class="museum-next-body">
    <div class="museum-next-photo museum-art museum-art--ship" aria-hidden="true"></div>
    <div><strong>${esc(next.title)}</strong><p>${esc(next.subtitle||"Hurrengo atala")}</p></div>
  </div>
  ${action(next,available(next.id)?"Hurrengo misiora →":next.id>=3?"🔒 Prestatzen":!mission2Open?"🔒 Irakasleak irekiko du":"🔒 Aurreko misioa amaitu","outline museum-next-cta")}
 `:`<p class="museum-next-completed">${n===total?"✓ Ibilbide osoa gainditu duzue.":"Misioaren hurrengo urratsa prestatzen ari da."}</p>`;
 $("#view").innerHTML=`
 <div class="content-width museum-gallery-home">
  <div class="notice amber" style="margin:0 0 13px"><strong>Museoaren atari nagusia:</strong> Taldearen benetako aurrerapena ikusi. <button class="btn primary" type="button" data-c-toggle="1">Museora itzuli →</button></div>
  ${heading}
  ${featured}
  <section class="museum-gallery-lower" aria-label="Aurrerapena eta testuingurua">
    <article class="card museum-progress-panel">
      <div class="museum-panel-title"><span class="museum-panel-emblem">◉</span> ZURE AURRERAPENA</div>
      <div class="museum-progress-content">
        <div class="museum-progress-ring" style="--progress:${pct}%" role="img" aria-label="${n} / ${total} misio osatuta">
          <div><strong>${pct}%</strong><small>${n} / ${total}</small></div>
        </div>
        <ol class="museum-progress-list">${progressRows}</ol>
      </div>
    </article>
    <article class="card museum-context-panel">
      <div class="museum-context-text">
        <div class="museum-panel-title"><span class="museum-panel-emblem">▣</span> TESTUINGURUA</div>
        <h3>Inperialismoa: kausak eta ondorioak</h3>
        <p>Kapitalismoaren hazkundearen itzalean, Europaren handinahiak munduaren mapa berridazten. Zer gertatu zen kolonizatutako herriekin?</p>
        <span class="museum-panel-note">Aztertu, alderatu eta hausnartu.</span>
      </div>
      <div class="museum-context-photo museum-art museum-art--context" aria-hidden="true"></div>
    </article>
    <article class="card museum-next-panel">
      <div class="museum-panel-title"><span class="museum-panel-emblem">»</span> HURRENGO MISIOA</div>
      ${third}
    </article>
  </section>
  <h2 class="museum-gallery-section-heading">Ibilbide historikoa <span>· ${total} misio</span></h2>
  <div class="mission-grid museum-mission-index">${museumMissions.map(m=>{
    const done=completed(viewTeamId(),m.id),locked=!available(m.id);
    return `<article class="card mission-card"><div class="card-top"><span class="chapter-index">MISIOA ${String(m.id).padStart(2,"0")}</span><span class="tag ${done?'done':locked?'':'active'}">${done?'✓ Gainditua':locked?(m.id>=3?'🔒 Prestatzen':'🔒 Blokeatua'):'Eskuragarri'}</span></div><h3>${esc(m.title)}</h3><p>${esc(m.subtitle||"Ikerketa historikoa")}</p><button type="button" class="btn ${locked?'':'outline'}" ${locked?'disabled':`data-mission="${m.id}"`}>${done?'Berrikusi →':locked?'Desblokeatu gabe':'Sartu →'}</button></article>`;
  }).join("")}</div>
  <p class="footer-note">Ariketa historiko kritikoa: kolonialismoaren eraginak, ustiapena eta erresistentziak ere aztertuko ditugu.</p>
 </div>`;
}
const M1_ARTXIBOA=["Potentzien galeriaren inbentarioa","Bi sistemen txostena","Inperialismoaren kontzeptu-fitxa","Inperioen espedienteak","Azken sintesiaren zigilua"];
function m1Pieces(team){
 const same=r=>String(r.team_id)===String(team);
 const earned=new Set(mission1FifthStates.filter(same).map(r=>Number(r.exercise)).filter(n=>n===3||n===5));
 // Ejercicios 1, 2 y 4 registran su finalización en tablas específicas.
 if(galleryStates.some(r=>same(r)&&!!r.completed_at))earned.add(1);
 if(biSistemaStates.some(r=>same(r)&&!!r.completed_at))earned.add(2);
 if(empireDossierStates.some(r=>same(r)&&!!r.completed_at))earned.add(4);
 return earned;
}
// The RPC also provides the class ID when the team row has not yet been loaded.
function m1ProgressClassId(){
 const team=viewTeamId();
 if(!team)return null;
 return mine()?.class_id||classProgressRows.find(row=>String(row.team_id)===String(team))?.class_id||null;
}
function canViewM1ClassProgress(){
 return !!user&&!demo&&!!viewTeamId()&&currentMission===1&&!isTeacher();
}
function paintClassProgressModal(){
 const board=$("#m1-class-modal-board");
 if(!board||$("#modal").hidden)return;
 if(!canViewM1ClassProgress()){
   closeModal();board.textContent="";return;
 }
 const classId=m1ProgressClassId();
 // Never show unfiltered rows while the class is unknown.
 const html=renderMission1ClassProgress(classId?classProgressRows:[],{ownTeamId:viewTeamId(),classId,error:classProgressError,showEmblems:true});
 if(board.innerHTML!==html)board.innerHTML=html;
}
function m1ClassProgress(){
 if(!canViewM1ClassProgress())return;
 modal('<div class="m1-archive m1-class-archive"><p class="m1-overline">MUSEOKO ARTXIBOA · I. MISIOA</p><h2 id="modal-title">Taldeen aurrerapena</h2><p>Gelako taldeen aurrerapena · 15 segundoan behin eguneratzen da.</p><div id="m1-class-modal-board" aria-live="polite" aria-atomic="true"></div></div>');
 paintClassProgressModal();
 $("#modal-close").focus();
 void syncClassProgress();
}
function m1Dossier(){
 const team=viewTeamId();if(!team)return;
 const pieces=m1Pieces(team),done=completed(team,1);
 const rows=M1_ARTXIBOA.map((name,i)=>'<li class="'+(pieces.has(i+1)?'m1-sealed':'')+'"><span class="m1-medal">'+(pieces.has(i+1)?'✓':String(i+1).padStart(2,'0'))+'</span><span>'+name+'</span><small>'+(pieces.has(i+1)?'ZIGILATUA':'ZAIN')+'</small></li>').join('');
 modal('<div class="m1-archive"><p class="m1-overline">MUSEOKO ARTXIBOA · I. MISIOA</p><h2 id="modal-title">Ikerketa-espedientea</h2><p class="m1-team">'+esc(mine()?.name||'Taldea')+'</p><p>Ariketak gainditu ahala, bost dokumentuak zigilatuko dira.</p><ol>'+rows+'</ol><p class="m1-note">'+pieces.size+' / 5 · '+(done?'Lehen misioa osatuta.':'Bosgarren ariketa gainditzean, pasaportea zigilatuko da.')+'</p>'+(done?'<button type="button" class="btn" data-m1-ceremony="1">Ikusi pasaportea eta domina ✧</button>':'')+'</div>');
}
let atlasRequest=0;
function previewExpedition(team){
 const earned=[1,2].filter(id=>completed(team,id));
 return {completedIds:earned,completedAt:{},steps:[earned.includes(1)?[1,2,3,4,5]:[...m1Pieces(team)],earned.includes(2)?[1,2,3,4,5]:[],null,null],known:[true,true,false,false],next:earned.includes(2)?0:earned.includes(1)?2:1};
}
async function openExpedition(mode='atlas'){
 const team=viewTeamId();if(!user||(!team&&!teacherPreview))return;
 const request=++atlasRequest,forUser=user.id,preview=teacherPreview,sim=demo;
 const teamName=mine()?.name||'Taldea',open=mission2Open||accountIsTeacher()||demo;
 const ownProfiles=profiles.filter(p=>p.role==='student'&&p.team_id===team).map(p=>p.display_name);
 const rosterNames=accountIsTeacher()?classStudentRoster.filter(p=>p.team_id===team).sort((a,b)=>a.slot-b.slot).map(p=>p.display_name):[];
 const memberNames=[...new Set((rosterNames.length?rosterNames:ownProfiles.length?ownProfiles:sim?(mine()?.members||[]):[]).filter(n=>typeof n==='string'&&n.trim()).map(n=>n.trim()))];
 modal('<div id="expedition-live"></div>');
 const node=$('#expedition-live');
 const paint=summary=>{
  if(request!==atlasRequest||user?.id!==forUser||viewTeamId()!==team||!node.isConnected||$('#modal').hidden)return;
  if(mode==='atlas'){
   const photo=new URLSearchParams(location.search).get('atlas')!=='classic'&&matchMedia('(min-width:1100px) and (min-height:620px)').matches;
   const renderAtlas=layout=>renderExpedition({teamName,memberNames,summary,preview,demo:sim,layout});
   node.innerHTML=renderAtlas(photo?'photo':'classic');
   if(preview&&accountIsTeacher()){const nav=document.createElement('nav');nav.className='atlas-preview-missions';nav.setAttribute('aria-label','Irakaslearen aurrebista: lau misioak');nav.innerHTML=[1,2,3,4].map(n=>'<button type="button" class="btn outline" data-atlas-preview-mission="'+n+'">'+n+'. MISIOA · IREKITA</button>').join('');node.prepend(nav)}
   const art=activateAtlasPhoto(node);
   if(art){const fallback=()=>{if(art.isConnected&&node.isConnected)node.innerHTML=renderAtlas('classic')};art.addEventListener('error',fallback,{once:true});if(art.complete&&!art.naturalWidth)fallback();}
  }
  else node.innerHTML='<h2 id="modal-title">Ikerketa-pasaportea</h2>'+renderMuseumPassport({teamName,completedIds:summary?.completedIds||[],completedAt:summary?.completedAt||{},preview:preview||sim,variant:'ceremony',otherUnknown:!summary||!summary.known.slice(0,2).every(Boolean)})+'<div class="mp-ledger-actions"><button type="button" class="m1-ledger-open" data-c-globe="1">Ikertzailearen atlasa →</button><button type="button" class="m1-ledger-open" data-m1-dossier="1">Lehen misioaren espedientea</button></div>';
 };
 paint(preview||sim?previewExpedition(team):null);
 $('#modal-close')?.focus();
 if(!preview&&!sim)paint(await readExpedition(db,team,{mission2Open:open,mission3Open,mission4Open}));
}
function museumPassport(){
 void openExpedition('passport');
}
function m1Ceremony(){
 if(!completed(viewTeamId(),1))return;
 modal('<div class="m1-certificate"><p>MUSEOKO ARTXIBOA · XIX. MENDEA</p><h2 id="modal-title">LEHEN MISIOA OSATUTA</h2><p class="m1-team">'+esc(mine()?.name||'Taldea')+'</p>'+renderMuseumPassport({teamName:mine()?.name||'Taldea',completedIds:[1,2,3,4].filter(id=>completed(viewTeamId(),id)),completedAt:{1:mission1FifthStates.find(r=>String(r.team_id)===String(viewTeamId())&&Number(r.exercise)===5)?.completed_at},preview:teacherPreview||demo})+'<p>ESPEDIENTEA ZIGILATUTA</p><p>Bost ariketako ikerketa amaitu duzue. '+(available(2)?'Bigarren misioa desblokeatuta dago.':MISSION2_LOCKED_TEXT)+'</p>'+(available(2)?'<button type="button" class="btn" data-m1-next="2">Joan bigarren misiora →</button>':'')+'</div>');
}
function renderGallery(){
 const team=viewTeamId();
 walletContext({client:db,team,mission:1,preview:demo||teacherPreview});prepareWallet();
 const current=galleryStates.find(x=>x.team_id===team)||{};
 const canSkip=teacherPreview||!!current.completed_at;
 const sharedDraft=(!demo&&!teacherPreview&&team&&user?.id)
   ?createGallerySharedDraft(db,team):null;
 mountGallery($("#view"),{
   initial:teacherPreview?{}:current,preview:demo||teacherPreview,
   draftKey:(!demo&&!teacherPreview&&user?.id)?'inperialismoa:gallery:draft:'+user.id+':'+team:null,
   canSkip,navigationEnabled:true,navigationPreview:teacherPreview,
    navigationCompleted:()=>m1Pieces(team),
   dossierProgress:()=>m1Pieces(team).size,
   classProgressEnabled:canViewM1ClassProgress(),
   sharedDraft,onTeamCompleted:()=>refreshFromRealtime(),
   onBack:()=>{galleryQuestionsOpen=false;currentMission=0;render()},
   onContinue:()=>{if(teacherPreview){location.assign("./bi-sistema.html?preview=1")}else if(demo){galleryQuestionsOpen=true;render()}else location.assign("./bi-sistema.html")},
   onSubmit:async answers=>{
     const {data,error}=await db.rpc("submit_gallery_attempt",{p_answers:answers});
     if(error)throw error;
     const {data:rows,error:stateError}=await db.from("gallery_team_state").select("team_id,locked_ids,locked_positions,completed_at,updated_at").eq("team_id",team);
     if(!stateError&&rows?.length)galleryStates=[...galleryStates.filter(x=>x.team_id!==team),rows[0]];
     return data;
   }
 });
}
function renderMission4(){
 const exercises=[
  {number:1,title:'Boterearen makina',description:'Menderatze-metodoak',url:'./boterearen-makina.html?preview=1&v=ahotsak1'},
  {number:2,title:'Inperioaren balantza',description:'Aberastasunaren ibilbidea · Balantza desorekatua · Museoko gezurrak',url:'./inperioaren-balantza.html?preview=1&v=ahotsak1'},
  {number:3,title:'Itxuraren atzean',description:'Ondorio sozio-kulturalak',url:'./itxuraren-atzean.html?preview=1&v=ahotsak1'},
  {number:4,title:'Mugen ebakuntza',description:'Muga kolonialak · Hausturaren aztarnak · Bakearen haustura',url:'./mugen-ebakuntza.html?preview=1&v=ahotsak1'},
  {number:5,title:'Naturaren orbainak',description:'Ondorio ekologikoak · Oihana, ibaia eta bisontea',url:'./naturaren-orbainak.html?preview=1&v=ahotsak1'},
  {number:6,title:'Isilarazi gabeko ahotsak',description:'Boxerren matxinada · Little Big Horneko gudua · Erresistentziaren murala',url:'./isilarazi-gabeko-ahotsak.html?preview=1&v=8'}
 ];
 $("#view").innerHTML='<div class="content-width">'+'<div id="m4-header-host"></div>'+pageHeading('4. MISIOA · INPERIALISMOAREN HISTORIA','Inperioen itzalak','Hautatu museoko sei ariketetako bat.','IRAKASLEAREN AURREBISTA')+'<div class="notice">Irakaslearen aurrebista · Ez da ikasleen aurrerapen ofizialik gordetzen.</div>'+exercises.map(e=>'<article class="card mission-card" style="border:2px solid #b89956;margin-top:12px"><div class="eyebrow">'+e.number+'. ARIKETA</div><h3>'+esc(e.title)+'</h3><p class="card-sub">'+esc(e.description)+'</p>'+(e.url?'<a class="btn primary" href="'+esc(e.url)+'">'+'Ariketa ireki'+' →</a>':'<button class="btn outline" disabled>Prestatzen</button>')+'</article>').join('')+'<p><button class="btn outline" data-view="teacher">← Irakaslearen panelera</button></p></div>';
 mountMission4Header($('#m4-header-host'),0,user.id);
}
function renderMission(){if(currentMission===4&&accountIsTeacher()&&!demo){renderMission4();return;}if(currentMission===2&&!available(2)){currentMission=0;return render()}if(currentMission===2&&!demo){location.assign('./inperialismoaren-faktoreak.html'+(accountIsTeacher()?'?preview=1':''));return;}if(currentMission===1&&(!galleryQuestionsOpen||!demo)&&!isTeacher())return renderGallery();const m=missionById(currentMission);if(!m)return;const done=!isTeacher()&&completed(viewTeamId(),m.id);const qs=m.questions||[];const answered=qs.filter(q=>responses[q.id]!==undefined).length;$("#view").innerHTML='<div class="content-width">'+pageHeading("MISIOA "+String(m.id).padStart(2,"0")+" · INPERIALISMOAREN HISTORIA",m.title,m.intro,done?'✓ OSATUTA':'AURRERA EGITEKO % 100')+'<div class="card"><div class="eyebrow">HASI AURRETIK</div><h3>'+esc(m.subtitle)+'</h3><p class="card-sub">Irakurri arretaz. '+qs.length+' galdera daude. Guztiak asmatu behar dituzu; ondo erantzundakoak gordeko dira, eta berriro saia zaitezke.</p><div class="progressbar"><span style="width:'+(qs.length?100*qs.filter(q=>checkFeedback?.correct?.includes(q.id)).length/qs.length:0)+'%"></span></div><div class="card-sub">'+answered+' / '+qs.length+' erantzunda</div></div>'+qs.map((q,i)=>'<section class="card question-card"><div class="eyebrow">GALDERA '+String(i+1).padStart(2,"0")+'</div><div class="question-title">'+esc(q.text)+'</div><div class="question-options">'+q.options.map((opt,j)=>'<label class="option '+(checkFeedback?.correct?.includes(q.id)&&responses[q.id]===j?'locked-correct':'')+'"><input type="radio" name="question-'+esc(q.id)+'" value="'+j+'" data-question="'+esc(q.id)+'" '+(responses[q.id]===j?'checked':'')+' '+(checkFeedback?.correct?.includes(q.id)||done||isTeacher()?'disabled':'')+'><span>'+esc(opt)+'</span></label>').join("")+'</div>'+(checkFeedback?.correct?.includes(q.id)?'<div class="question-feedback ok">✓ Erantzun zuzena</div>':checkFeedback?.incorrect?.includes(q.id)?'<div class="question-feedback bad">Berrikusi erantzuna eta saiatu berriro.</div>':'')+'</section>').join("")+(done?'<div class="complete-banner"><h3>✓ Misioa gaindituta!</h3><p>Zuen taldeak erantzun guztiak asmatu ditu. Hurrengo misioa desblokeatu da.</p><button class="btn primary" data-mission="'+Math.min(m.id+1,6)+'">Espedizioarekin jarraitu →</button></div>':isTeacher()?'<div class="notice">Irakaslearen aurrebista. Erantzunak ez dira pantaila honetatik bidaltzen.</div>':'<div class="mission-actions"><button class="btn primary" id="check-mission" '+(answered!==qs.length?'disabled':'')+'>Egiaztatu '+qs.length+' erantzunak →</button><span class="card-sub">Saiakera mugagabeak · Aurrerapena gordeta</span></div>')+'</div>';
}
async function submitMission(){if(teacherPreview)return toast("Aurrebista: erabili probako ikasle-kontu bat benetako zuzenketa probatzeko.");const m=missionById(currentMission);if(!m||!user||isTeacher())return;if(m.id===1)return toast("Lehen misioa bost ariketa interaktiboak gainditzean osatzen da.");const qs=m.questions||[];if(qs.some(q=>responses[q.id]===undefined))return toast("Erantzun galdera guztiei.");let correct=[],incorrect=[],complete=false,attemptNo=0;
if(demo){correct=qs.filter(q=>Number(responses[q.id])===q.correct).map(q=>q.id);incorrect=qs.filter(q=>!correct.includes(q.id)).map(q=>q.id);attemptNo=attempts.filter(a=>a.team_id===viewTeamId()&&a.mission_id===m.id).length+1;attempts.push({team_id:viewTeamId(),mission_id:m.id,created_at:time(),correct_count:correct.length});complete=correct.length===qs.length;if(complete&&!completed(viewTeamId(),m.id))progress.push({team_id:viewTeamId(),mission_id:m.id,completed_by:user.id,completed_at:time(),attempt_count:attemptNo});storage.save()}
else{try{const payload=Object.fromEntries(Object.entries(responses).map(([k,v])=>[k,v]));const {data,error}=await db.rpc("submit_mission",{p_mission_id:m.id,p_answers:payload});if(error)throw error;correct=data.correct||[];incorrect=data.incorrect||[];complete=!!data.completed;attemptNo=data.attempt_count||0;await refreshData()}catch(e){toast("Ezin izan dira erantzunak zuzendu: "+e.message);return}}
checkFeedback={correct,incorrect};if(complete){render();modal('<div class="eyebrow">MISIOA GAINDITUTA</div><h2 id="modal-title">Erantzun guztiak zuzen! ✓</h2><p>Habéis conseguido '+qs.length+' de '+qs.length+' erantzun zuzen lortu dituzue '+attemptNo+' saiakeratan. Hurrengo misioa desblokeatuta dago eta zuen taldeak marka berdea du.</p><button class="btn primary full" data-next="'+Math.min(m.id+1,6)+'">Jarraitu →</button>');toast("Misioa gaindituta!")}else{render();toast(correct.length+" / "+qs.length+" erantzun zuzen dituzue. Berrikusi gainerakoak.")}}
function renderFinal(){const done=completed(viewTeamId(),5);if(!isTeacher()&&!done){currentMission=5;return render()}const ownClaim=claims.find(c=>String(c.team_id)===String(viewTeamId()));const ownSubmission=submissions.filter(s=>String(s.team_id)===String(viewTeamId())).at(-1);const total=territories.filter(t=>t.continent===continent).length;$("#view").innerHTML='<div class="content-width">'+pageHeading("MISIÓN 06 · DESAFÍO FINAL","El reparto y sus consecuencias","Una simulación crítica para reflexionar sobre la apropiación colonial. Elige un territorio disponible y entrega vuestra investigación histórica en PDF.","ETAPA FINAL")+'<div class="notice amber"><strong>Reflexión histórica:</strong> la reclamación de países es una simulación educativa. Los países actuales, representados con banderas contemporáneas, no equivalen a las colonias y fronteras del siglo XIX. Los pueblos colonizados tenían historia y agencia propias.</div><div class="stats-grid"><div class="card"><div class="stat-number">'+claims.length+'</div><div class="stat-label">Territorios reclamados</div></div><div class="card"><div class="stat-number">'+(territories.length-claims.length)+'</div><div class="stat-label">Territorios disponibles</div></div><div class="card"><div class="stat-number">'+submissions.length+'</div><div class="stat-label">Entregas registradas</div></div></div><h3 class="section-title">01 / Seleccionad un territorio</h3><div class="two-col"><div class="card"><div class="continent-tabs"><button class="btn '+(continent==="Africa"?'primary':'outline')+'" data-continent="Africa">África</button><button class="btn '+(continent==="Asia"?'primary':'outline')+'" data-continent="Asia">Asia</button></div><div class="map-wrap" id="world-map"><div class="map-loading">Cargando mapa interactivo…</div></div><p class="map-caption">Haz clic en un país del mapa o selecciónalo en la lista. Los colores distinguen territorios libres y reclamados.</p></div><div class="card"><div class="eyebrow">TERRITORIOS · '+(continent==="Africa"?"ÁFRICA":"ASIA")+'</div><h3>'+total+' países para explorar</h3><p class="card-sub">Una elección por equipo (regla inicial modificable por el profesor). La selección se bloquea al confirmarse.</p><div class="territory-controls" id="territory-list">'+territories.filter(t=>t.continent===continent).sort((a,b)=>a.name.localeCompare(b.name,"es")).map(t=>{const claim=claims.find(c=>c.country_code===t.code);const owner=teams.find(x=>x.id===claim?.team_id);return '<button type="button" class="territory-item '+(selectedCountry===t.code?'active':'')+'" data-country="'+t.code+'" '+(claim||ownClaim||isTeacher()?'disabled':'')+'><span><span class="territory-flag">'+flag(t.code)+'</span> '+esc(t.name)+'</span><span class="'+(claim?'status-taken':'status-free')+'">'+(claim?'✓ '+esc(owner?.name||"Ocupado"):'Libre')+'</span></button>'}).join("")+'</div>'+(ownClaim?'<div class="notice success">✓ Vuestro equipo ha elegido '+esc(territories.find(t=>t.code===ownClaim.country_code)?.name||ownClaim.country_code)+'.</div>':'')+'<button class="btn primary full" id="claim-button" '+(!selectedCountry||ownClaim||isTeacher()?'disabled':'')+'>Confirmar territorio →</button></div></div><h3 class="section-title">02 / Entrega del trabajo final</h3><div class="card"><div class="two-col"><div><h3>Presentación histórica en PDF</h3><p class="card-sub">Preparad una presentación en PowerPoint y exportadla a PDF (máximo 20 MB). Incluid las causas del imperialismo, potencias, reparto, consecuencias y una reflexión crítica.</p><ul class="list-small"><li>Explicación histórica con fuentes citadas.</li><li>Mapa y datos contextualizados.</li><li>Perspectivas de las poblaciones colonizadas.</li><li>Conclusiones elaboradas por el equipo.</li></ul></div><div><div class="upload-area"><h3>↑ Subid vuestro PDF</h3><form id="upload-form"><input type="file" id="pdf-input" accept=".pdf,application/pdf" required '+(isTeacher()||teacherPreview?'disabled':'')+'><button type="submit" class="btn primary full" '+(isTeacher()||teacherPreview?'disabled':'')+'>Entregar trabajo →</button></form><p class="card-sub">Archivo .pdf · Máximo 20 MB</p></div>'+(ownSubmission?'<p class="review-status">✓ Último PDF entregado: '+fmt(ownSubmission.created_at)+' · '+esc(ownSubmission.status||"Pendiente de revisión")+'</p>':'')+'</div></div></div><p class="footer-note">En modo demostración, los PDF no se suben a ningún servidor; únicamente se simula el registro de entrega.</p></div>';renderMap();}
async function claimCountry(code){if(teacherPreview)return toast("Vista previa: no se reclamará ningún territorio.");if(isTeacher()||claims.some(c=>c.team_id===viewTeamId()))return;const t=territories.find(t=>t.code===code);if(!t||claims.some(c=>c.country_code===code))return toast("Este país ya ha sido reclamado.");modal('<div class="eyebrow">ELECCIÓN TERRITORIAL</div><h2 id="modal-title">¿Confirmar '+flag(code)+' '+esc(t.name)+'?</h2><p>El territorio aparecerá con el nombre de <strong>'+esc(mine()?.name)+'</strong> y dejará de estar disponible para los demás equipos.</p><div class="notice amber">Esta elección representa una simulación crítica del reparto colonial, no una posesión real.</div><button class="btn primary full" data-confirm-country="'+code+'">Confirmar reclamación</button>')}
async function confirmClaim(code){if(teacherPreview)return toast("Vista previa: no se guardan reclamaciones.");try{if(demo){if(claims.some(c=>c.country_code===code||c.team_id===viewTeamId()))throw Error("Territorio ya reclamado o equipo sin turno disponible.");claims.push({country_code:code,team_id:viewTeamId(),claimed_at:time()});storage.save()}else{const {error}=await db.rpc("claim_territory",{p_country_code:code});if(error)throw error;await refreshData()}closeModal();selectedCountry=null;render();toast("Territorio registrado y bloqueado para otros equipos.")}catch(e){closeModal();toast("No se pudo reclamar: "+e.message);await refreshData();render()}}
async function uploadPdf(e){e.preventDefault();if(teacherPreview)return toast("Vista previa: no se guardan archivos.");if(isTeacher())return;const input=$("#pdf-input"),file=input?.files?.[0];if(!file)return;if(file.size>20*1024*1024)return toast("El PDF supera los 20 MB.");if(file.type!=="application/pdf"&&!file.name.toLowerCase().endsWith(".pdf"))return toast("Solo se admiten PDF.");try{if(demo){submissions.push({team_id:viewTeamId(),created_at:time(),filename:file.name,status:"Simulación (sin archivo almacenado)",file_path:null});storage.save()}else{const path=viewTeamId()+"/"+crypto.randomUUID()+".pdf";const {error}=await db.storage.from("entregas").upload(path,file,{contentType:"application/pdf",upsert:false});if(error)throw error;const {error:recordError}=await db.rpc("register_submission",{p_path:path,p_filename:file.name,p_size:file.size});if(recordError)throw recordError;await refreshData()}render();toast(demo?"Entrega simulada (el archivo no se ha guardado).":"PDF entregado correctamente.")}catch(err){toast("No se pudo enviar: "+err.message)}}
async function renderMap(){const host=$("#world-map");if(!host)return;const list=territories.filter(t=>t.continent===continent);try{const [d3,topo]=await Promise.all([import("https://cdn.jsdelivr.net/npm/d3-geo@3/+esm"),import("https://cdn.jsdelivr.net/npm/topojson-client@3/+esm")]);const res=await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");if(!res.ok)throw Error("Mapa no disponible");const topology=await res.json();if(!$("#world-map"))return;const features=topo.feature(topology,topology.objects.countries).features;
const codeMap={"Algeria":"DZ","Angola":"AO","Benin":"BJ","Botswana":"BW","Burkina Faso":"BF","Burundi":"BI","Cameroon":"CM","Cape Verde":"CV","Central African Republic":"CF","Chad":"TD","Comoros":"KM","Democratic Republic of the Congo":"CD","Republic of the Congo":"CG","Congo":"CG","Ivory Coast":"CI","Djibouti":"DJ","Egypt":"EG","Equatorial Guinea":"GQ","Eritrea":"ER","eSwatini":"SZ","Eswatini":"SZ","Ethiopia":"ET","Gabon":"GA","Gambia":"GM","Ghana":"GH","Guinea":"GN","Guinea-Bissau":"GW","Kenya":"KE","Lesotho":"LS","Liberia":"LR","Libya":"LY","Madagascar":"MG","Malawi":"MW","Mali":"ML","Mauritania":"MR","Mauritius":"MU","Morocco":"MA","Mozambique":"MZ","Namibia":"NA","Niger":"NE","Nigeria":"NG","Rwanda":"RW","São Tomé and Principe":"ST","Senegal":"SN","Seychelles":"SC","Sierra Leone":"SL","Somalia":"SO","South Africa":"ZA","South Sudan":"SS","Sudan":"SD","Tanzania":"TZ","Togo":"TG","Tunisia":"TN","Uganda":"UG","Zambia":"ZM","Zimbabwe":"ZW","Afghanistan":"AF","Saudi Arabia":"SA","Armenia":"AM","Azerbaijan":"AZ","Bahrain":"BH","Bangladesh":"BD","Bhutan":"BT","Brunei":"BN","Cambodia":"KH","China":"CN","Cyprus":"CY","Georgia":"GE","India":"IN","Indonesia":"ID","Iran":"IR","Iraq":"IQ","Israel":"IL","Japan":"JP","Jordan":"JO","Kazakhstan":"KZ","Kuwait":"KW","Kyrgyzstan":"KG","Laos":"LA","Lebanon":"LB","Malaysia":"MY","Maldives":"MV","Mongolia":"MN","Myanmar":"MM","Nepal":"NP","North Korea":"KP","South Korea":"KR","Oman":"OM","Pakistan":"PK","Palestine":"PS","Philippines":"PH","Qatar":"QA","Russia":"RU","Singapore":"SG","Sri Lanka":"LK","Syria":"SY","Taiwan":"TW","Tajikistan":"TJ","Thailand":"TH","Timor-Leste":"TL","Turkey":"TR","Turkmenistan":"TM","United Arab Emirates":"AE","Uzbekistan":"UZ","Vietnam":"VN","Yemen":"YE"};
const active=features.filter(f=>{const c=codeMap[f.properties?.name];return c&&list.some(t=>t.code===c)});const projection=d3.geoNaturalEarth1().fitExtent([[15,18],[765,415]],{type:"FeatureCollection",features:active});const path=d3.geoPath(projection);const pieces=active.map(f=>{const c=codeMap[f.properties.name],t=list.find(t=>t.code===c),cl=claims.find(x=>x.country_code===c);return '<path class="country '+(cl?'taken':selectedCountry===c?'selected':'available')+'" data-country="'+esc(c)+'" d="'+esc(path(f))+'"><title>'+esc(t?.name||c)+' — '+(cl?esc(teams.find(x=>x.id===cl.team_id)?.name||"Reclamado"):"Libre")+'</title></path>'}).join("");host.innerHTML='<svg viewBox="0 0 780 440" role="img" aria-label="Mapa interactivo de '+(continent==="Africa"?"África":"Asia")+'; elige un territorio o usa la lista accesible">'+pieces+'</svg>';if(!pieces)throw Error("Sin geometrías")}catch(e){host.innerHTML='<div class="empty" style="margin:40px 16px">No se ha podido cargar el mapa gráfico. Puedes seleccionar un país usando la lista de la derecha.</div>'}}
const visibleTeacherTeams=()=>teams.filter(t=>!teacherClassId||t.class_id===teacherClassId);
const visibleTeacherIds=()=>new Set(visibleTeacherTeams().map(t=>t.id));
function teacherLiveBoard(){
 return renderTeacherLiveProgress({teams:visibleTeacherTeams(),m1:classProgressRows,m2:m2Rows,activity:teacherActivity,missionDates:teacherMissionDates,datesError:teacherDatesError,classId:teacherClassId||null,
  errors:[...(classProgressError?['m1']:[]),...(m2Error?['m2']:[]),...(teacherActivityError?['activity']:[])],lastSync:teacherLastSync,demo});
}
async function syncTeacherActivity(forUser=user?.id){
 if(!isTeacher()||demo||teacherTab!=='overview'||teacherActivityRequest===forUser)return;
 teacherActivityRequest=forUser;
 const specs=[
  ['gallery_team_drafts','team_id,updated_at',1,1],
  ['bi_sistema_team_drafts','team_id,updated_at',1,2],
  ['mission1_team_drafts','team_id,exercise,updated_at',1,null],
  ['mission2_team_drafts','team_id,exercise,updated_at',2,null],
  ['empire_dossier_attempts','team_id,created_at',1,4]
 ];
 try{
  const dateQueries=Promise.all([1,2].map(async n=>{try{const r=await db.from('mission'+n+'_exercise_completions').select('team_id,exercise,completed_at').eq('exercise',5);return r.error?null:r.data||[]}catch{return null}}));
  const results=await Promise.all(specs.map(async ([table,fields,mission,exercise])=>{
   try{let q=db.from(table).select(fields);if(table==='empire_dossier_attempts')q=q.order('created_at',{ascending:false}).limit(1000);
    const {data,error}=await q;if(error)throw error;return {mission,exercise,rows:data||[]};
   }catch{return {mission,exercise,rows:null};}
  }));
  const dateRows=await dateQueries;
  if(user?.id!==forUser||!isTeacher())return;
  teacherDatesError=dateRows.some(x=>x===null);
  const visible=new Set(teams.map(t=>String(t.id))),newDates=new Map();
  dateRows.forEach((rows,i)=>{if(rows===null){for(const [key,value] of teacherMissionDates)if(key.endsWith(':'+(i+1)))newDates.set(key,value);return}for(const r of rows){const stamp=confirmedStamp(r.completed_at);if(!visible.has(String(r.team_id))||Number(r.exercise)!==5||!stamp)continue;const key=r.team_id+':'+(i+1);if(!newDates.has(key)||stamp<newDates.get(key))newDates.set(key,stamp)}});
  teacherMissionDates=newDates;
  teacherActivityError=results.some(x=>x.rows===null);
  const next=indexTeacherActivity(results);
  if(teacherActivityError){for(const [key,value] of teacherActivity){const current=next.get(key);if(!current||Date.parse(value)>Date.parse(current))next.set(key,value);}}
  teacherActivity=next;
  if(!teacherActivityError&&!teacherDatesError&&!classProgressError&&!m2Error)teacherLastSync=new Date().toISOString();
  const el=$('#teacher-live-board');if(teacherTab==='overview'&&el){const html=teacherLiveBoard();if(el.innerHTML!==html)el.innerHTML=html;}
 }finally{if(teacherActivityRequest===forUser)teacherActivityRequest=null;}
}
function mission3TeacherControls(){
 const rows=classes.map(c=>{const r=m3Release.find(x=>String(x.class_id)===String(c.id));const open=r?.is_open===true;return '<tr><td>'+esc(c.name)+'</td><td>'+(!r?'Estado no confirmado':!r.ready?'En pruebas · Cerrada':open?'IREKITA · Abierta':'ITXITA · Cerrada')+'</td><td><button class="btn '+(open?'outline':'primary')+'" data-m3-class="'+esc(c.id)+'" data-m3-open="'+(!open)+'" '+(!r||!r.ready&&!open?'disabled':'')+'>'+(open?'Cerrar misión 3':'Abrir misión 3')+'</button></td></tr>'}).join('');
 return '<div class="m3-priority-heading"><div><h3>Misión 3 · Seguimiento en directo</h3><p class="card-sub">Consulta intentos, dificultades y cronómetros sin salir del panel.</p></div><span class="m3-live-label">Actualización cada 15 s</span></div>'+'<section id="m3-observations" aria-label="Seguimiento formativo">'+renderMission3Observations(m3Observations,{classId:teacherClassId||null,error:m3ObservationError,anchor:m3ObservationAnchor})+'</section>'+'<div class="m3-priority-controls">'+'<h3>3. misioa · Control de apertura por clase</h3><p class="card-sub">La apertura requiere autorización global y que el equipo haya superado la segunda misión.</p><div class="table-scroll"><table><thead><tr><th>Clase</th><th>Estado</th><th>Acción</th></tr></thead><tbody>'+rows+'</tbody></table></div><p id="m3-access-result" role="status"></p><h4>Taldeen aurrerapena · 6 ariketa</h4>'+renderMission1ClassProgress(m3Rows,{classId:teacherClassId||null,missionId:3,error:m3Error})+'</div>';
}
function mission4TeacherControls(){
 const rows=classes.map(c=>{const r=m4Release.find(x=>String(x.class_id)===String(c.id)),open=r?.is_open===true,known=typeof r?.allow_without_m3==='boolean',exception=r?.allow_without_m3===true;return '<tr><td>'+esc(c.name)+'</td><td>'+(!r?'Estado no confirmado':!r.ready?'En pruebas · Cerrada':open?'IREKITA · Abierta':'ITXITA · Cerrada')+'</td><td><button class="btn '+(open?'outline':'primary')+'" data-m4-class="'+esc(c.id)+'" data-m4-open="'+(!open)+'" '+(!r||!r.ready&&!open?'disabled':'')+'>'+(open?'Cerrar misión 4':'Abrir misión 4')+'</button></td><td><span>'+(!known?'No confirmado':exception?'Excepción activada':'Misión 3 obligatoria')+'</span> <button class="btn outline" data-m4-exception="'+esc(c.id)+'" data-m4-allow="'+(!exception)+'" '+(!known?'disabled':'')+'>'+(exception?'Restaurar requisito M3':'Permitir sin misión 3')+'</button></td></tr>'}).join('');
 return '<div class="m3-priority-heading"><div><h3>Misión 4 · Seguimiento en directo</h3><p class="card-sub">Ejercicio y fase actual, tiempo y posibles atascos por equipo.</p></div><span class="m3-live-label">Actualización cada 15 s</span></div><section id="m4-observations" aria-label="Seguimiento formativo de la cuarta misión">'+renderMission4Observations(m4Observations,{classId:teacherClassId||null,error:m4ObservationError,anchor:m4ObservationAnchor})+'</section><div class="m3-priority-controls"><h3>4. misioa · Control de apertura</h3><p class="card-sub">Requiere autorización global y apertura de clase. Puedes permitir el acceso sin la misión 3 por separado; no concede logros anteriores ni salta los seis ejercicios. Los logros se conservan al cerrar.</p><div class="table-scroll"><table><thead><tr><th>Clase</th><th>Estado</th><th>Acción</th><th>Requisito de misión 3</th></tr></thead><tbody>'+rows+'</tbody></table></div><p id="m4-access-result" role="status"></p><h4>Taldeen aurrerapena · 6 ariketa</h4>'+renderMission1ClassProgress(m4Rows,{classId:teacherClassId||null,missionId:4,error:m4Error})+'</div>';
}
function mission2TeacherControls(){
 const rows=classes.map(c=>{const known=typeof c.mission2_open==='boolean',open=c.mission2_open===true;return '<tr><td>'+esc(c.name)+'</td><td>'+(!known?'Estado no confirmado':open?'IREKITA · Abierta':'ITXITA · Cerrada')+'</td><td><button class="btn '+(open?'outline':'primary')+'" data-m2-class="'+esc(c.id)+'" data-m2-open="'+(!open)+'" '+(known?'':'disabled')+'>'+(open?'🔒 Cerrar misión 2':'🔓 Abrir misión 2')+'</button></td></tr>'}).join('');
 return '<section class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>2. misioa · Control de apertura por clase</h3><p class="card-sub">Solo modifica el acceso a la segunda misión. Conserva los logros. La clase debe estar abierta y el equipo debe haber superado la primera misión.</p><div class="table-scroll"><table><thead><tr><th>Clase</th><th>Estado</th><th>Acción</th></tr></thead><tbody>'+rows+'</tbody></table></div><p id="m2-access-result" role="status"></p><a class="btn outline" href="./inperialismoaren-faktoreak.html?preview=1">Vista previa de los cinco ejercicios →</a></section>';
}
function mission2TeacherBoard(){
 return '<div class="card"><h3>Segunda misión · Seguimiento por equipo</h3><p class="card-sub">Cinco ejercicios confirmados. Actualización cada 15 segundos; no confunde borradores con logros.</p>'+renderMission1ClassProgress(m2Rows,{classId:teacherClassId||null,missionId:2,error:m2Error})+'</div>';
}
// Official WWI completions are separate from museum missions. RLS limits rows to the teacher's own teams.
async function warThirdBoard(board,rows,owner,classId,mission=3){
 const target=board.querySelector(mission===3?"[data-war-third]":"[data-war-fourth]");
 target.textContent="Consultando…";
 try{
  const {data,error}=rows.length?await db.from("ww1_m"+mission+"_progress").select("team_id,passed,attempts,updated_at,started_at").in("team_id",rows.map(t=>t.id)):{data:[]};
  if(error)throw error;
  if(!board.isConnected||user?.id!==owner||teacherClassId!==classId||!isTeacher())return;
  const results=new Map(data.map(r=>[r.team_id,r]));
  target.innerHTML='<div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Siguiente fase</th><th>Envíos</th><th>Primera actividad</th><th>Última actividad</th></tr></thead><tbody>'+rows.map(t=>{
   const r=results.get(t.id),n=r?.passed||0;
   return '<tr><td>'+esc(t.name)+'</td><td>'+(n===18?'Sello confirmado':mission+'.'+(Math.floor(n/3)+1)+' · '+(n%3+1))+'</td><td>'+(r?.attempts||0)+'</td><td>'+(r?esc(fmt(r.started_at)):'—')+'</td><td>'+(r?esc(fmt(r.updated_at)):'—')+'</td></tr>';
  }).join('')+'</tbody></table></div>';
 }catch{target.textContent="Registro de la misión "+mission+" no disponible."}
}
async function refreshWarTeacherBoard(){
 const board=document.getElementById("ww1-teacher-board");if(!board||!isTeacher()||demo||!db)return;
 const owner=user?.id,classId=teacherClassId,rows=visibleTeacherTeams();
 const output=board.querySelector("[data-war-results]");
 const refresh=board.querySelector("[data-war-refresh]");
 if(refresh.disabled)return;refresh.disabled=true;output.setAttribute("aria-busy","true");
 void warThirdBoard(board,rows,owner,classId);
 void warThirdBoard(board,rows,owner,classId,4);
 try{
  let data=[];if(rows.length){const res=await db.from("ww1_mission_completions").select("team_id,completed_at").eq("mission_id",1).in("team_id",rows.map(t=>t.id));if(res.error)throw res.error;data=res.data||[]}
  if(!board.isConnected||user?.id!==owner||teacherClassId!==classId||!isTeacher())return;
  const byId=new Map(data.map(r=>[r.team_id,r.completed_at]));
  const format=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?"—":new Intl.DateTimeFormat("es-ES",{dateStyle:"short",timeStyle:"short",timeZone:"Europe/Madrid"}).format(d)};
  output.innerHTML='<p><strong>'+rows.filter(t=>byId.has(t.id)).length+' / '+rows.length+' equipos con sello oficial</strong></p><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Estado</th><th>Fecha y hora</th></tr></thead><tbody>'+rows.map(t=>'<tr><td>'+esc(t.name)+'</td><td>'+(byId.has(t.id)?'GAINDITUTA':'EGIN GABE')+'</td><td>'+(byId.has(t.id)?esc(format(byId.get(t.id))):'—')+'</td></tr>').join("")+'</tbody></table></div>';
 }catch(error){if(board.isConnected&&user?.id===owner)output.textContent="No se ha podido consultar el registro oficial. Pulsa Actualizar."}
 finally{if(board.isConnected){refresh.disabled=false;output.removeAttribute("aria-busy")}}
}
function mountWarTeacherBoard(){
 if(demo||!isTeacher())return;
 const view=document.getElementById("view"),anchor=document.getElementById("teacher-class-select")?.closest(".card");if(!view||!anchor)return;
 const board=document.createElement("section");board.className="card";board.id="ww1-teacher-board";board.style.cssText="margin-bottom:12px;border:2px solid #b89956";
 board.innerHTML='<h3>Lehen Mundu Gerra · Gerraren atarian</h3><p class="card-sub">Registro oficial por equipo, independiente del museo. Solo se muestra el resultado completo de la misión.</p><button type="button" class="btn outline" data-war-refresh>Actualizar resultados</button><div data-war-results role="status" aria-live="polite">Consultando…</div><h3>3. misioa · Urte erabakigarria</h3><div data-war-third role="status"></div><h3>4. misioa · Bakearen antolaketa</h3><div data-war-fourth role="status"></div>';
 anchor.after(board);board.querySelector("[data-war-refresh]").addEventListener("click",refreshWarTeacherBoard);void refreshWarTeacherBoard();
}
function renderTeacher(){const visibleIds=visibleTeacherIds();const missionIds=[1,2,3,4];const done=teams.filter(t=>visibleIds.has(t.id)).reduce((n,t)=>n+missionIds.filter(m=>completed(t.id,m)).length,0);const total=visibleIds.size*missionIds.length;$("#view").innerHTML='<div class="content-width">'+pageHeading("ÁREA DE ADMINISTRACIÓN","Panel del profesor","Consulta el progreso y los registros de la clase. Las respuestas y datos privados solo están disponibles para el docente.","CONTROL DOCENTE")+'<div class="card" style="margin-bottom:12px;border:2px solid #b89956"><h3>Aukeratu zure mundua · Ikaslearen aurrebista</h3><p class="card-sub">Recorre el selector de mundos y entra en Inperialismoa o Lehen Mundu Gerra sin cerrar tu sesión ni guardar progreso.</p><button type="button" class="btn primary" id="teacher-preview-worlds">👁 Abrir selector de mundos →</button></div><div class="card" style="margin-bottom:12px"><label for="teacher-class-select"><strong>Clase que quieres consultar</strong></label><select id="teacher-class-select" style="max-width:360px;margin-left:12px"><option value="">Todas mis clases</option>'+classes.map(c=>'<option value="'+esc(c.id)+'" '+(teacherClassId===c.id?'selected':'')+'>'+esc(c.name)+' · '+esc(c.school_year)+'</option>').join("")+'</select></div>'+(demo?'<div class="notice amber"><strong>Demostración:</strong> los datos son ficticios. Este panel no representa accesos reales ni guarda PDF.</div>':'<section id="m3-teacher-controls" class="card m3-teacher-priority">'+mission3TeacherControls()+'</section>'+'<section id="m4-teacher-controls" class="card m3-teacher-priority">'+mission4TeacherControls()+'</section>'+renderClassAccessControls(classes)+mission2TeacherControls())+'<div class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>4. misioa · Sei ariketa</h3><p class="card-sub">Vista previa docente: no guarda intentos oficiales ni modifica el progreso del alumnado.</p><p><button class="btn outline" data-mission="4">4. misioa ireki →</button></p><a class="btn primary" href="./boterearen-makina.html?preview=1&v=ahotsak1">1. ariketa · Boterearen makina →</a> <a class="btn primary" href="./inperioaren-balantza.html?preview=1&amp;v=ahotsak1">2. ariketa · Inperioaren balantza →</a> <a class="btn primary" href="./itxuraren-atzean.html?preview=1&v=ahotsak1">3. ariketa · Itxuraren atzean →</a> <a class="btn outline" href="./mugen-ebakuntza.html?preview=1&amp;v=ahotsak1">4. ariketa · Mugen ebakuntza · Aurrebista →</a> <a class="btn primary" href="./naturaren-orbainak.html?preview=1&amp;v=ahotsak1">5. ariketa · Naturaren orbainak →</a> <a class="btn primary" href="./isilarazi-gabeko-ahotsak.html?preview=1&amp;v=ahotsak3">6. ariketa · Isilarazi gabeko ahotsak →</a> <a class="btn outline" href="./isilarazi-gabeko-ahotsak.html?preview=1&amp;phase=3&amp;v=ahotsak3">VI · Murala · Aurrebista →</a><p class="card-sub">2. ariketa: Aberastasunaren ibilbidea → Balantza desorekatua → Museoko gezurrak. Hiru fase, ariketa bakarra: balantza egiaztatu eta hurrengo fasera igaro.</p></div><div class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>3. misioa · Berlingo areto sekretua</h3><p class="card-sub">Vista previa docente de los seis ejercicios disponibles · acceso libre sin guardar progreso.</p><a class="btn primary" href="./berlingo-areto-sekretua.html?preview=1">Abrir la sala de Berlín →</a> <a class="btn primary" href="./berlingo-areto-sekretua.html?preview=1&amp;station=fachoda&amp;phase=1">2. ariketa · Fachodako bidegurutzea →</a> <a class="btn primary" href="./berlingo-areto-sekretua.html?preview=1&amp;station=atlas">3. ariketa · Inperioen atlas ezkutua →</a> <a class="btn primary" href="./historiaren-epaimahaia.html?preview=1">6. ariketa · Historiaren epaimahaia →</a><p class="card-sub" style="margin-top:12px">Acceso directo a los desafíos de Fachoda:</p><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn outline" href="./berlingo-areto-sekretua.html?preview=1&amp;station=fachoda&amp;phase=1">1. Hedapen-ardatzak</a><a class="btn outline" href="./berlingo-areto-sekretua.html?preview=1&amp;station=fachoda&amp;phase=2">2. Talka-puntua</a><a class="btn outline" href="./berlingo-areto-sekretua.html?preview=1&amp;station=fachoda&amp;phase=3">3. Telegrama sekretua</a></div></div>'+'<div class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>🏛 Misión 1 · Primer juego: Potentzia handien galeria</h3><p class="card-sub">Acceso directo a todas las vitrinas y a las pantallas de prueba. No requiere progreso del equipo ni guarda respuestas.</p><button type="button" class="btn primary" id="teacher-preview-gallery">👁 Abrir el primer juego ahora →</button></div><div class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>📰 Misión 1 · Quinto juego: Esaldiak osatu</h3><p class="card-sub">Imprenta histórica interactiva: cinco afirmaciones y ocho palabras para completar los huecos. Vista docente: puedes revisar el juego sin guardar resultados. Con una cuenta de alumno, los aciertos se registran en Supabase.</p><a class="btn primary" href="./esaldiak-osatu.html?preview=1">🏛 Abrir el quinto juego →</a></div><div class="card" style="margin-bottom:16px;border:2px solid #b89956"><h3>📜 Misión 1 · Tercer juego: Inperialismoaren definizioa</h3><p class="card-sub">Nueva mesa interactiva del museo: arrastrar cinco cartonas al esquema histórico de la página 5. Vista docente sin guardar resultados; los alumnos completan el ejercicio y su progreso se registra en Supabase.</p><a class="btn primary" href="./inperialismoaren-definizioa.html?preview=1">🏛 Abrir el tercer juego →</a></div><div class="card" style="margin-bottom:16px;border:2px solid #bb9554"><h3>🌍 Misión 1 · Cuarto juego: Inperioen aztarnak</h3><p class="card-sub">Abre el observatorio de los imperios con cuatro expedientes históricos. Modo docente de prueba: no registra intentos ni modifica el progreso del alumnado.</p><a class="btn primary" href="./inperioen-aztarnak.html?preview=1">🏛 Abrir el cuarto juego →</a></div><div class="card" style="margin-bottom:16px;border:2px solid #c7a464"><h3>🏛 Misión 1 · Segundo juego: Bi sistema, bi Europa</h3><p class="card-sub">Abre directamente la nueva sala del trono y el parlamento. Esta vista previa es exclusiva para el profesor: no requiere acabar el primer juego ni guarda intentos.</p><a class="btn primary" href="./bi-sistema.html?preview=1" style="display:inline-flex;align-items:center;gap:8px">👁 Abrir el segundo juego ahora →</a></div><div class="card" style="margin-bottom:12px"><h3>Ver la web como un alumno</h3><p class="card-sub">Entra en una vista previa sin cerrar tu sesión. Los datos docentes permanecen ocultos y no se guarda ninguna acción.</p><button type="button" class="btn primary" id="student-preview">👁 Ver la página del alumno</button><button type="button" class="btn outline" id="teacher-preview-bi" style="margin-left:10px">🏛 Ver segundo juego sin registrar intentos</button></div><div class="stats-grid"><div class="card"><div class="stat-number">'+visibleIds.size+'</div><div class="stat-label">Equipos de clase</div></div><div class="card"><div class="stat-number">'+done+' / '+total+'</div><div class="stat-label">Misiones 1–4 completadas</div></div><div class="card"><div class="stat-number">'+submissions.filter(s=>visibleIds.has(s.team_id)).length+'</div><div class="stat-label">Archivos entregados</div></div></div><div class="teacher-tabs">'+[["overview","Progreso"],["mission2","Misión 2"],["teams","Equipos"],["students","Alumnos"],["questions","Errores"],["attempts","Intentos"],["gallery","Galería"],["bisistema","Sistemas políticos"],["empires","Imperios · Juego 3"],["territories","Territorios"],["submissions","Entregas"],["rubrics","Rúbricas"],["classes","Clases"],["settings","Gestión"]].map(([k,v])=>'<button class="tab-btn '+(teacherTab===k?'selected':'')+'" data-teacher-tab="'+k+'">'+v+'</button>').join("")+'</div><div id="teacher-panel">'+teacherPanel()+'</div></div>';mountWarTeacherBoard()}
function teacherPanel(){const ids=visibleTeacherIds(),viewTeams=visibleTeacherTeams(),viewProgress=progress.filter(p=>ids.has(p.team_id)&&(p.mission_id!==1||demo||completed(p.team_id,1))).concat(!demo?mission1FifthStates.filter(e=>Number(e.exercise)===5&&ids.has(e.team_id)&&!progress.some(p=>p.team_id===e.team_id&&Number(p.mission_id)===1)).map(e=>({team_id:e.team_id,mission_id:1,completed_at:e.completed_at||null})):[]),viewClaims=claims.filter(c=>ids.has(c.team_id)),viewSubmissions=submissions.filter(x=>ids.has(x.team_id)),viewAttempts=attempts.filter(x=>ids.has(x.team_id));switch(teacherTab){case"mission2":return mission2TeacherBoard();case"empires":return '<div class="card"><h3>Inperioen aztarnak · Cuarto juego</h3><p class="card-sub">Investigaciones históricas, aciertos, errores e intentos individuales. Estos datos solo son visibles para el profesor.</p><p><a class="btn primary" href="./inperioen-aztarnak.html?preview=1">🏛 Revisar el cuarto juego sin guardar intentos</a></p><div class="table-scroll"><table><thead><tr><th>Fecha</th><th>Equipo</th><th>Alumno</th><th>Expediente</th><th>Resultado</th></tr></thead><tbody>'+empireDossierAttempts.filter(a=>ids.has(a.team_id)).map(a=>'<tr><td>'+fmt(a.created_at)+'</td><td>'+esc(teamName(a.team_id))+'</td><td>'+esc(personName(a.submitted_by))+'</td><td>'+esc(a.case_id)+'</td><td>'+(a.is_correct?'✓ Correcto':'✗ Incorrecto')+'</td></tr>').join("")+'</tbody></table></div>'+(empireDossierAttempts.length?'':'<p class="empty">Todavía no hay intentos.</p>')+'</div>';case"bisistema":return '<div class="card"><h3>Bi sistema, bi Europa · Solo profesor</h3><p class="card-sub">Tablero compartido del equipo: las colocaciones provisionales no indican aciertos. Los intentos detallados son privados del profesor.</p><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Conceptos en mesa</th><th>Situaciones</th><th>Progreso confirmado</th><th>Última edición</th></tr></thead><tbody>'+viewTeams.map(t=>{const d=biSistemaTeamDrafts.find(x=>x.team_id===t.id),st=biSistemaStates.find(x=>x.team_id===t.id);return '<tr><td>'+esc(t.name)+'</td><td>'+Object.keys(d?.placements||{}).length+' / 7</td><td>'+Object.keys(d?.cases||{}).length+' / 2</td><td>'+(st?.completed_at?'✓ Ejercicio completo':(st?.locked_ids||[]).length===7?'Clasificación superada':'En curso')+'</td><td>'+(d?.updated_at?fmt(d.updated_at):'—')+'</td></tr>'}).join('')+'</tbody></table></div><div class="table-scroll"><table><thead><tr><th>Fecha</th><th>Equipo</th><th>Alumno</th><th>Parte</th><th>Aciertos</th><th>Errores</th></tr></thead><tbody>'+biSistemaAttempts.filter(a=>ids.has(a.team_id)).map(a=>'<tr><td>'+fmt(a.created_at)+'</td><td>'+esc(teamName(a.team_id))+'</td><td>'+esc(personName(a.submitted_by))+'</td><td>'+esc(a.phase==="classify"?"Conceptos":"Situaciones")+'</td><td>'+Number(a.correct_count)+'/7</td><td>'+esc((a.wrong_ids||[]).join(", ")||"—")+'</td></tr>').join("")+'</tbody></table></div>'+(biSistemaAttempts.length?'':'<p class="empty">Todavía no hay intentos.</p>')+'</div>';case"gallery":return '<div class="card"><h3>Potentzia handien galeria · mesa compartida por equipos</h3><p class="card-sub">Colocaciones provisionales sincronizadas; no indican respuestas correctas. La superación solo se confirma con las 20 respuestas acertadas.</p><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Cartelas colocadas</th><th>Estado</th><th>Última edición</th></tr></thead><tbody>'+viewTeams.map(t=>{const draft=galleryTeamDrafts.find(d=>d.team_id===t.id);const placed=Object.keys(draft?.placements||{}).length;const done=galleryStates.some(x=>x.team_id===t.id&&!!x.completed_at);return '<tr><td><strong>'+esc(t.name)+'</strong></td><td>'+placed+' / 20</td><td>'+(done?'✓ Ejercicio superado':'Borrador provisional')+'</td><td>'+ (draft?.updated_at?fmt(draft.updated_at):'—')+'</td></tr>'}).join('')+'</tbody></table></div></div><div class="card"><h3>Intentos y errores · solo profesor</h3><p class="card-sub">Las respuestas de cada intento se conservan para el profesor. El alumnado no recibe correcciones por cartela ni pistas sobre sus errores.</p><div class="table-scroll"><table><thead><tr><th>Fecha</th><th>Equipo</th><th>Alumno</th><th>Aciertos de equipo</th><th>Conceptos a corregir</th></tr></thead><tbody>'+galleryHistory.filter(a=>ids.has(a.team_id)).map(a=>'<tr><td>'+fmt(a.created_at)+'</td><td>'+esc(teamName(a.team_id))+'</td><td>'+esc(personName(a.submitted_by))+'</td><td>'+a.correct_count+' / 20</td><td>'+esc((a.wrong_ids||[]).map(id=>GALLERY_ITEMS.find(item=>item.id===id)?.label||id).join(", ")||"—")+'</td></tr>').join("")+'</tbody></table></div></div>';case"overview":return '<div id="teacher-live-board">'+teacherLiveBoard()+'</div><div class="card"><h3>Seguimiento de las misiones</h3><p class="card-sub">Fecha y hora de la primera superación (zona horaria: Europe/Madrid). Una misión solo se marca como superada con el 100 % de aciertos.</p><div class="table-scroll"><table><thead><tr><th>Equipo</th>'+missions.slice(0,5).map(m=>'<th>Misión '+m.id+'</th>').join("")+'</tr></thead><tbody>'+viewTeams.map(t=>'<tr><td><strong>'+esc(t.name)+'</strong></td>'+missions.slice(0,5).map(m=>{const p=viewProgress.find(p=>p.team_id===t.id&&Number(p.mission_id)===m.id);return '<td>'+(p?'<span class="score-check">✓</span><br>'+fmt(p.completed_at)+'<br><small>'+Number(p.attempt_count||1)+' intentos</small>': '—')+(Number(m.id)===1&&completed(t.id,1)?'<br><span class="mp-teacher-tag">✧ Pasaporte sellado · Medalla I</span>':'')+'</td>'}).join("")+'</tr>').join("")+'</tbody></table></div><div class="mission-actions"><button class="btn outline" id="export-progress">↓ Exportar CSV compatible con Excel</button></div></div>';case"teams":return '<div class="card"><h3>Equipos e integrantes</h3><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Integrantes</th><th>Misiones superadas</th></tr></thead><tbody>'+viewTeams.map(t=>'<tr><td><strong>'+esc(t.name)+'</strong></td><td>'+esc(t.members?.join(", ")||"Sin integrantes")+'</td><td>'+countDone(t.id)+'</td></tr>').join("")+'</tbody></table></div></div>';case"attempts":return '<div class="card"><h3>Historial de intentos</h3><div class="table-scroll"><table><thead><tr><th>Fecha</th><th>Equipo</th><th>Alumno que envió</th><th>Misión</th><th>Aciertos</th></tr></thead><tbody>'+viewAttempts.slice().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).map(a=>'<tr><td>'+fmt(a.created_at)+'</td><td>'+esc(viewTeams.find(t=>t.id===a.team_id)?.name||"")+'</td><td>'+esc(profiles.find(p=>p.id===a.submitted_by)?.display_name||'—')+'</td><td>'+a.mission_id+'</td><td>'+a.correct_count+'</td></tr>').join("")+'</tbody></table></div>'+(viewAttempts.length?'':'<div class="empty">Todavía no hay intentos registrados.</div>')+'</div>';case"territories":return '<div class="card"><h3>Países reclamados</h3><div class="table-scroll"><table><thead><tr><th>País</th><th>Equipo</th><th>Fecha</th><th>Acción</th></tr></thead><tbody>'+viewClaims.map(c=>'<tr><td>'+flag(c.country_code)+' '+esc(territories.find(t=>t.code===c.country_code)?.name||c.country_code)+'</td><td>'+esc(viewTeams.find(t=>t.id===c.team_id)?.name||"")+'</td><td>'+fmt(c.claimed_at)+'</td><td><button class="btn tiny warn" data-release-country="'+c.country_code+'">Liberar</button></td></tr>').join("")+'</tbody></table></div>'+(viewClaims.length?'':'<div class="empty">No hay países reclamados.</div>')+'</div>';case"submissions":return '<div class="card"><h3>Entregas PDF</h3><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Archivo</th><th>Fecha</th><th>Estado</th><th>Descarga</th><th>Evaluación privada</th></tr></thead><tbody>'+viewSubmissions.map(s=>'<tr><td>'+esc(viewTeams.find(t=>t.id===s.team_id)?.name||"")+'</td><td>'+esc(s.filename)+'</td><td>'+fmt(s.created_at)+'</td><td>'+esc(s.status||"Pendiente")+'</td><td>'+(s.file_path?'<button class="btn tiny outline" data-download="'+esc(s.id)+'">Abrir</button>':'—')+'</td><td><button class="btn tiny outline" data-assess="'+esc(s.id)+'">'+(assessments.some(a=>a.submission_id===s.id)?'Revisar nota':'Evaluar')+'</button></td></tr>').join("")+'</tbody></table></div>'+(viewSubmissions.length?'':'<div class="empty">Todavía no hay entregas.</div>')+'</div>';case"students":return teacherStudentsPanel();case"questions":return teacherQuestionsPanel();case"rubrics":return teacherRubricsPanel();case"classes":return teacherClassesPanel();case"settings":return '<div class="card"><h3>Gestión y configuración</h3><p class="card-sub">Las credenciales de alumnado se crean de forma segura en Supabase Auth. Las contraseñas nunca se almacenan en el HTML.</p><div class="notice">Antes de utilizar la plataforma con estudiantes reales, revisa los permisos y realiza pruebas con cuentas ficticias.</div>'+(!demo?'<div class="card" style="margin:12px 0"><h3>Prueba del equipo Exploradores</h3><p class="card-sub">Crea dos usuarios ficticios con contraseñas individuales, vinculados al equipo Exploradores. Las credenciales se mostrarán una sola vez, después de pulsar el botón. Guárdalas en un lugar seguro y no las compartas en ChatGPT.</p><button class="btn primary" id="create-test-students">Crear dos alumnos de prueba →</button></div>':'')+'<div class="admin-cta"><button class="btn outline" id="export-progress">Exportar progreso</button>'+(demo?'<button class="btn warn" id="reset-demo">Reiniciar demostración</button>':'')+'</div></div>';default:return""}}
async function createTestStudents(){if(demo||!isTeacher())return;const button=$("#create-test-students");if(button){button.disabled=true;button.textContent="Creando cuentas…";}try{const {data,error}=await db.functions.invoke("create-test-students",{body:{}});if(error)throw error;if(data?.error)throw Error(data.error);await refreshData();render();const newly=data.created||[];modal('<div class="eyebrow">CUENTAS DE DEMOSTRACIÓN</div><h2 id="modal-title">Cuentas de Exploradores</h2>'+(newly.length?'<p>Guarda estos datos ahora: estas contraseñas solo aparecen una vez. No los pegues en ChatGPT.</p><div class="table-scroll"><table><thead><tr><th>Alumno ficticio</th><th>Usuario / correo de prueba</th><th>Contraseña temporal</th></tr></thead><tbody>'+newly.map(a=>'<tr><td>'+esc(a.name)+'</td><td><code>'+esc(a.email)+'</code></td><td><code>'+esc(a.password)+'</code></td></tr>').join("")+'</tbody></table></div><button class="btn outline full" id="copy-test-credentials">Copiar las credenciales</button>':'<div class="notice success">Las dos cuentas de prueba ya estaban creadas. Para cambiar sus contraseñas usa Supabase Authentication.</div>')+'<p class="card-sub">Prueba cada cuenta en una sesión privada del navegador.</p>');window.__testCredentials=newly;toast("Cuentas de prueba preparadas.");}catch(e){toast("No se pudieron crear las cuentas: "+(e.message||"Error de Supabase"));if(button){button.disabled=false;button.textContent="Crear dos alumnos de prueba →";}}}

const criteria=[["rigor","Rigor y precisión histórica",3],["causas","Causas y consecuencias",2],["fuentes","Fuentes y mapas",2],["critica","Reflexión crítica",2],["presentacion","Organización y presentación",1]];
const personName=id=>profiles.find(p=>p.id===id)?.display_name||"—";
const teamName=id=>teams.find(t=>t.id===id)?.name||"—";
// Preparar alumnos solo desde una sesión docente validada. Las claves se
// muestran una única vez en esta ventana y nunca se envían a GitHub.
async function enrollTeacherStudents(classId,rosterId=null){
 if(!isTeacher()||demo)return;
 const cl=classes.find(c=>String(c.id)===String(classId));
 if(!cl)return toast('Clase no autorizada.');
 const target=rosterId?
   document.querySelector('[data-roster-reset="'+rosterId+'"]'):
   document.querySelector('[data-roster-create="'+classId+'"]');
 if(target)target.disabled=true;
 try{
   const body={action:rosterId?'reset':'create',class_id:classId};
   if(rosterId)body.roster_id=rosterId;
   const {data,error}=await db.functions.invoke('teacher-enroll-class-students',{body});
   if(error)throw error;
   if(data?.error)throw Error(data.error);
   const newly=Array.isArray(data?.created)?data.created:[];
   if(!newly.length){
     await refreshData();render();
     toast('Kontuak lehendik sortuta daude. Pasahitzak berritu daitezke.');
     return;
   }
   // Guardar y mostrar las credenciales ANTES de cualquier refresco secundario:
   // si falla la conexión, la pantalla con claves no se puede perder.
   issuedClassCredentials=newly;
   const credentialRows=newly.map(x=>'<tr><td>'+esc(x.team)+'</td><td>'+
     esc(x.name)+'</td><td><code>'+esc(x.email)+'</code></td><td><code>'+
     esc(x.password)+'</code></td></tr>').join('');
   const warning=data.problem?'<div class="notice amber">'+esc(data.problem)+
     ' Gorde beheko kontuak eta saiatu berriz gainerakoak sortzeko.</div>':'';
   modal('<h2 id="modal-title">Accesos individuales · '+esc(cl.name)+'</h2>'+
     '<p>Estas contraseñas se muestran una sola vez. Descarga el listado y guárdalo '+
     'de forma privada antes de cerrar la ventana. No lo publiques ni lo subas a GitHub.</p>'+
     warning+'<p><strong>'+newly.length+' credenciales nuevas</strong></p>'+
     '<div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Alumno</th>'+
     '<th>Usuario</th><th>Contraseña</th></tr></thead><tbody>'+
     credentialRows+'</tbody></table></div>'+
     '<p><button type="button" class="btn primary" id="download-class-credentials">'+
     '↓ Descargar CSV privado</button> <button type="button" class="btn outline" '+
     'id="copy-class-credentials">Copiar credenciales</button></p>');
   try{await refreshData();render()}catch(refreshError){
     console.warn('La actualización del panel docente se reintentará al recargar.',refreshError);
     toast('Las credenciales están visibles; guárdalas antes de actualizar la página.');
   }
 }catch(error){
   console.error('No se ha podido completar el alta del alumnado',error);
   toast('Error al preparar las cuentas: '+String(error?.message||'sin conexión'));
 }finally{
   if(target?.isConnected)target.disabled=false;
 }
}
function teacherStudentsPanel(){const ids=visibleTeacherIds();const students=profiles.filter(p=>p.role==="student"&&ids.has(p.team_id));return '<div class="card"><h3>Seguimiento individual · solo profesor</h3><p class="card-sub">Cada intento identifica a quien envió las respuestas, no mide por sí solo la contribución de todo el equipo.</p><div class="table-scroll"><table><thead><tr><th>Alumno</th><th>Equipo</th><th>Envíos</th><th>Último envío</th><th>Promedio de aciertos</th></tr></thead><tbody>'+students.map(p=>{const rows=attempts.filter(a=>a.submitted_by===p.id);const pct=rows.length?Math.round(100*rows.reduce((v,a)=>v+a.correct_count/Math.max(1,a.question_count),0)/rows.length)+'%':'—';return '<tr><td>'+esc(p.display_name)+'</td><td>'+esc(teamName(p.team_id))+'</td><td>'+rows.length+'</td><td>'+fmt(rows[0]?.created_at)+'</td><td>'+pct+'</td></tr>'}).join("")+'</tbody></table></div>'+(students.length?'':'<div class="empty">Todavía no hay alumnos asignados.</div>')+'</div>'+renderTeacherRoster(classes,teams,classStudentRoster,teacherClassId)}
function teacherQuestionsPanel(){const ids=visibleTeacherIds(),validAttempts=new Set(attempts.filter(a=>ids.has(a.team_id)).map(a=>a.id));const qs=missions.flatMap(m=>(m.questions||[]).map(q=>({...q,mission:m.id})));return '<div class="card"><h3>Dificultades por pregunta · solo profesor</h3><p class="card-sub">Frecuencia de errores en los envíos registrados. Un porcentaje elevado ayuda a detectar conceptos para reforzar.</p><div class="table-scroll"><table><thead><tr><th>Misión</th><th>Pregunta</th><th>Respuestas</th><th>Errores</th><th>% de error</th></tr></thead><tbody>'+qs.map(q=>{const rows=answerDetails.filter(x=>x.question_id===q.id&&validAttempts.has(x.attempt_id));const errors=rows.filter(x=>!x.is_correct).length;const pct=rows.length?Math.round(100*errors/rows.length):null;return '<tr><td>'+q.mission+'</td><td>'+esc(q.text)+'</td><td>'+rows.length+'</td><td>'+errors+'</td><td>'+(pct===null?'—':pct+'%')+'</td></tr>'}).join("")+'</tbody></table></div><button class="btn outline" id="export-errors">↓ Exportar errores por pregunta</button></div>'}
function teacherClassesPanel(){return '<div class="card"><h3>Clases y cursos</h3><p class="card-sub">Cada clase tendrá sus propios equipos, marcadores, países y registros privados. El profesor ve sus clases.</p><div class="table-scroll"><table><thead><tr><th>Clase</th><th>Curso</th><th>Equipos</th></tr></thead><tbody>'+classes.map(c=>'<tr><td>'+esc(c.name)+'</td><td>'+esc(c.school_year)+'</td><td>'+teams.filter(t=>t.class_id===c.id).length+'</td></tr>').join("")+'</tbody></table></div><form id="create-class-form" class="card"><h3>Nueva clase</h3><label>Nombre <input name="class_name" maxlength="100" required placeholder="4.º ESO A"></label><label>Curso escolar <input name="school_year" maxlength="25" value="2026-2027" required></label><button class="btn primary">Crear clase</button></form><form id="create-team-form" class="card"><h3>Nuevo equipo</h3><label>Clase <select name="class_id" required>'+classes.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+' · '+esc(c.school_year)+'</option>').join("")+'</select></label><label>Apodo del equipo <input name="team_name" maxlength="80" required placeholder="Equipo Atlas"></label><button class="btn primary">Crear equipo</button></form></div>'}
function teacherRubricsPanel(){const ids=visibleTeacherIds();return '<div class="card"><h3>Rúbrica privada de las entregas PDF</h3><p class="card-sub">La nota, los criterios y los comentarios se guardan para el profesor: el alumnado no puede consultar la tabla de evaluaciones.</p><div class="table-scroll"><table><thead><tr><th>Equipo</th><th>Documento</th><th>Nota /10</th><th>Revisado</th><th>Acción</th></tr></thead><tbody>'+submissions.filter(s=>ids.has(s.team_id)).map(s=>{const a=assessments.find(a=>a.submission_id===s.id);return '<tr><td>'+esc(teamName(s.team_id))+'</td><td>'+esc(s.filename)+'</td><td>'+(a?Number(a.score_total).toFixed(1):'Pendiente')+'</td><td>'+(a?fmt(a.reviewed_at):'—')+'</td><td><button class="btn tiny outline" data-assess="'+esc(s.id)+'">Evaluar</button></td></tr>'}).join("")+'</tbody></table></div>'+(submissions.length?'':'<div class="empty">Aún no hay PDF para evaluar.</div>')+'</div>'}
function openAssessment(id){if(!isTeacher())return;const sub=submissions.find(s=>s.id===id);if(!sub)return;const a=assessments.find(a=>a.submission_id===id);const scores=a?.scores||{};modal('<h2 id="modal-title">Evaluar PDF · '+esc(teamName(sub.team_id))+'</h2><p>'+esc(sub.filename)+'</p><form id="assessment-form" data-submission="'+esc(id)+'">'+criteria.map(([key,label,max])=>'<label style="display:block;margin:10px 0">'+esc(label)+' (0–'+max+') <select name="'+key+'">'+Array.from({length:max+1},(_,i)=>'<option value="'+i+'" '+(Number(scores[key]||0)===i?'selected':'')+'>'+i+' de '+max+'</option>').join("")+'</select></label>').join("")+'<label>Observaciones privadas del profesor<textarea name="comment" maxlength="2000" rows="4">'+esc(a?.teacher_comment||"")+'</textarea></label><button class="btn primary full">Guardar evaluación privada</button></form>')}
async function saveAssessment(form){if(!isTeacher()||demo)return;const fd=new FormData(form);const scores=Object.fromEntries(criteria.map(([key])=>[key,Number(fd.get(key))]));const {error}=await db.rpc("teacher_save_assessment",{p_submission_id:form.dataset.submission,p_scores:scores,p_comment:String(fd.get("comment")||"")});if(error){toast("No se pudo guardar: "+error.message);return}closeModal();await refreshData();render();toast("Evaluación guardada. Solo el profesor puede verla.")}
async function createClass(form){if(!isTeacher()||demo)return;const f=new FormData(form);const {error}=await db.rpc("teacher_create_class",{p_name:String(f.get("class_name")||""),p_school_year:String(f.get("school_year")||"")});if(error)return toast(error.message);await refreshData();render();toast("Clase creada")}
async function createTeam(form){if(!isTeacher()||demo)return;const f=new FormData(form);const {error}=await db.rpc("teacher_create_team",{p_class_id:String(f.get("class_id")||""),p_name:String(f.get("team_name")||"")});if(error)return toast(error.message);await refreshData();render();toast("Equipo creado")}
function exportErrors(){if(!isTeacher())return;const ids=visibleTeacherIds(),validAttempts=new Set(attempts.filter(a=>ids.has(a.team_id)).map(a=>a.id));const rows=[["Misión","ID pregunta","Pregunta","Envíos","Errores"],...missions.flatMap(m=>m.questions.map(q=>{const answers=answerDetails.filter(a=>a.question_id===q.id&&validAttempts.has(a.attempt_id));return [m.id,q.id,q.text,answers.length,answers.filter(a=>!a.is_correct).length]}))];exportRows(rows,"inperialismoa-errores-privado.csv")}
function exportRows(rows,name){const csv="\ufeff"+rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(";")).join("\r\n");const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function downloadCSV(){if(!isTeacher())return;const ids=visibleTeacherIds();
const current=progress.filter(p=>ids.has(p.team_id)&&(Number(p.mission_id)!==1||demo||completed(p.team_id,1)));
const confirmedFirst=!demo?mission1FifthStates.filter(e=>Number(e.exercise)===5&&ids.has(e.team_id)&&!current.some(p=>String(p.team_id)===String(e.team_id)&&Number(p.mission_id)===1)).map(e=>({team_id:e.team_id,mission_id:1,completed_at:e.completed_at,source:'fifth'})):[];
const historical=progress.filter(p=>ids.has(p.team_id)&&Number(p.mission_id)===1&&!demo&&!completed(p.team_id,1)).map(p=>({...p,source:'historical'}));
const rows=[["Clase","Curso","Equipo","Misión","Fecha","Intentos","Alumno que completó","Tipo de registro"],...[...current,...confirmedFirst,...historical].map(p=>{const team=teams.find(t=>t.id===p.team_id),cl=classes.find(c=>c.id===team?.class_id);return [cl?.name||"",cl?.school_year||"",team?.name||p.team_id,missionById(p.mission_id)?.title||p.mission_id,fmt(p.completed_at),p.attempt_count||"",personName(p.completed_by),p.source==='historical'?'Marca histórica (no desbloquea ejercicios)':'Progreso confirmado'];})];exportRows(rows,"inperialismoa-seguimiento-docente.csv")}
async function releaseCountry(code){if(!isTeacher())return;try{if(demo){const idx=claims.findIndex(c=>c.country_code===code);if(idx>=0)claims.splice(idx,1);storage.save()}else{const {error}=await db.rpc("teacher_release_territory",{p_country_code:code});if(error)throw error;await refreshData()}render();toast("Territorio liberado")}catch(e){toast(e.message)}}
async function downloadSubmission(id){const sub=submissions.find(s=>String(s.id)===String(id));if(!sub||!isTeacher())return;const {data,error}=await db.storage.from("entregas").createSignedUrl(sub.file_path,60);if(error)return toast(error.message);window.open(data.signedUrl,"_blank","noopener,noreferrer")}
async function changeMission(id){
 if(!available(id))return toast("Misio hau oraindik blokeatuta dago.");
 if(id===4&&accountIsTeacher()&&teacherPreview&&!demo){location.assign(mission4Route(1,{preview:true}));return;}
 if(id===4&&!accountIsTeacher()&&!demo){const uid=user?.id,team=viewTeamId();try{const access=await db.rpc('mission4_access_status',{});if(uid!==user?.id||team!==viewTeamId())return;if(access.error)throw access.error;if(access.data!==true){mission4Open=false;render();toast('4. misioa itxita dago. Irakasleari galdetu.');return}const done=await readMission4Completions(db,team);if(uid!==user?.id||team!==viewTeamId())return;if(!mission4Open){toast('4. misioa itxita dago.');return}const next=[1,2,3,4,5,6].find(n=>!done.has(n))||7;location.assign(mission4Route(next))}catch{toast("Ezin izan da taldearen aurrerapena kargatu. Saiatu berriro.")}return;}
 if(id===3){if(accountIsTeacher()){location.assign('./berlingo-areto-sekretua.html?preview=1');return;}const team=viewTeamId(),uid=user?.id;let room=1;try{const result=await db.from('mission3_exercise_completions').select('exercise').eq('team_id',team);if(!result.error){const done=new Set((result.data||[]).map(r=>Number(r.exercise)));room=[1,2,3,4,5,6].find(n=>!done.has(n))||6;}}catch{}if(user?.id!==uid||!mission3Open)return;const stations={2:'fachoda',3:'atlas',4:'enigma',5:'cinema'};location.assign(room===6?'./historiaren-epaimahaia.html':'./berlingo-areto-sekretua.html'+(stations[room]?'?station='+stations[room]:''));return;}
 // A student entering from the museum resumes the first unfinished exercise.
 // Keep explicit review links, demo and teacher preview unchanged.
 if(id===1&&currentMission===0&&!demo&&!accountIsTeacher()&&viewTeamId()&&!completed(viewTeamId(),1)){
  const pieces=m1Pieces(viewTeamId()),next=[1,2,3,4,5].find(n=>!pieces.has(n));
  const pages={2:'bi-sistema.html',3:'inperialismoaren-definizioa.html',4:'inperioen-aztarnak.html',5:'esaldiak-osatu.html'};
  if(pages[next]){location.assign('./'+pages[next]);return;}
 }
 currentMission=id;galleryQuestionsOpen=false;responses={};checkFeedback=null;selectedCountry=null;render();window.scrollTo({top:0,behavior:"smooth"})
}
function chooseCountry(code){const t=territories.find(t=>t.code===code);if(!t||t.continent!==continent||claims.some(c=>c.country_code===code)||claims.some(c=>c.team_id===viewTeamId())||isTeacher())return;selectedCountry=code;renderFinal()}
async function refreshData(){if(demo)return;
 const base=[db.from("teams").select("*"),db.from(accountIsTeacher()?"mission_completions":"mission_badges").select("*"),db.from(accountIsTeacher()?"territory_claims":"territory_markers").select("*"),db.from("submissions").select("id,team_id,submitted_by,file_path,filename,file_size,created_at,status"),db.from("profiles").select("id,display_name,team_id,role"),db.from("missions").select("id,title,subtitle,intro").order("id"),db.from("public_questions").select("id,mission_id,text,options,sort_order").order("sort_order")];
 const all=accountIsTeacher()?base.concat([db.from("mission_attempts").select("*").order("created_at",{ascending:false}).limit(3000),db.from("attempt_answers").select("attempt_id,question_id,selected_option,is_correct").limit(12000),db.from("submission_assessments").select("*"),db.from("classes").select("*")]):base;
 const results=await Promise.all(all);for(const r of results)if(r.error)throw r.error;
 const [tr,pr,cr,sr,prof,mr,qr,ar,ad,ass,cls]=results;
 profiles=prof.data||[];teams=(tr.data||[]).map(t=>({...t,members:profiles.filter(p=>p.team_id===t.id).map(p=>p.display_name)}));
 progress=pr.data||[];claims=cr.data||[];submissions=sr.data||[];
 attempts=accountIsTeacher()?(ar?.data||[]):[];answerDetails=accountIsTeacher()?(ad?.data||[]):[];
 assessments=accountIsTeacher()?(ass?.data||[]):[];classes=accountIsTeacher()?(cls?.data||[]):[];
 missions=(mr.data||[]).map(m=>euskaratuMisioa({...m,questions:(qr.data||[]).filter(q=>q.mission_id===m.id).map(q=>({...q,options:q.options}))}));
 // Las consultas son independientes: resolverlas juntas evita esperas sucesivas.
 const teacher=accountIsTeacher();
 const empty=()=>Promise.resolve({data:[],error:null});
 const [gs,gd,bs,bd,es,ea,ba,ga,m1f,cp,roster,m2Access,m2Board]=await Promise.all([
   db.from("gallery_team_state").select("team_id,locked_ids,locked_positions,completed_at,updated_at"),
   teacher?db.from("gallery_team_drafts").select("team_id,placements,revision,updated_at"):empty(),
   db.from("bi_sistema_team_state").select("team_id,locked_ids,challenge_locked,completed_at"),
   teacher?db.from("bi_sistema_team_drafts").select("team_id,placements,cases,revision,updated_at"):empty(),
   db.from("empire_dossier_team_state").select("team_id,solved_ids,completed_at"),
   teacher?db.from("empire_dossier_attempts").select("id,team_id,submitted_by,case_id,is_correct,created_at").order("created_at",{ascending:false}).limit(3000):empty(),
   teacher?db.from("bi_sistema_attempts").select("id,team_id,submitted_by,phase,created_at,correct_count,wrong_ids").order("created_at",{ascending:false}).limit(3000):empty(),
   teacher?db.from("gallery_attempts").select("id,team_id,submitted_by,created_at,correct_count,question_count,wrong_ids").order("created_at",{ascending:false}).limit(3000):empty(),
   db.from("mission1_exercise_completions").select("team_id,exercise,completed_at"),
   db.rpc("mission1_class_progress_members"),
   teacher?db.from("class_student_roster").select("id,team_id,slot,display_name,auth_user_id"):empty(),
   teacher?empty():Promise.resolve(db.rpc("mission2_access_status",{})).catch(error=>({data:false,error})),
   teacher?Promise.resolve(db.rpc("mission2_class_progress_members",{})).catch(error=>({data:[],error})):empty()
 ]);
 for(const result of [gs,gd,bs,bd,es,ea,ba,ga,m1f])if(result.error)throw result.error;
 galleryStates=gs.data||[];
 galleryTeamDrafts=teacher?(gd.data||[]):[];
 biSistemaStates=bs.data||[];
 biSistemaTeamDrafts=teacher?(bd.data||[]):[];
 empireDossierStates=es.data||[];
 empireDossierAttempts=ea.data||[];
 biSistemaAttempts=ba.data||[];
 galleryHistory=ga.data||[];
 mission1FifthStates=m1f.data||[];
 mission2Open=!teacher&&!m2Access.error&&m2Access.data===true;
 m2Rows=teacher&&!m2Board.error&&Array.isArray(m2Board.data)?m2Board.data:[];m2Error=!!m2Board.error;
 if(roster.error){
   classStudentRoster=[];
   console.warn('Irakaslearen ikasle-zerrenda ezin izan da kargatu',roster.error);
 }else classStudentRoster=teacher?(roster.data||[]):[];
 if(cp.error){
   classProgressError=true;
   console.warn('Taldeen aurrerapena',cp.error);
 }else{
   classProgressError=false;
   classProgressRows=Array.isArray(cp.data)?cp.data:[];
 }

}
async function signInDemo(role){worldChoice="selector";initDemo();user=role==="teacher"?{id:"teacher-demo",name:"Docente (demo)",role:"teacher"}:{id:"student-demo",name:"Ane (demo)",role:"student",team_id:"atlas"};currentMission=0;teacherTab="overview";responses={};checkFeedback=null;switchScreen(true)}
async function signInReal(e){e.preventDefault();const login=$("#login-user").value.trim(),email=login.includes("@")?login:login.toLowerCase()+"@example.com",password=$("#login-password").value;const btn=$("#login-submit");btn.disabled=true;$("#login-error").textContent="";try{const {error}=await db.auth.signInWithPassword({email,password});if(error)throw error;await setSession({freshLogin:true})}catch(err){$("#login-error").textContent="Ezin izan da saioa hasi. Egiaztatu datuak edo galdetu irakasleari."}finally{btn.disabled=false}}
// Agrupar notificaciones simultáneas sin perder los cambios recibidos.
async function refreshFromRealtime(){
 if(!user)return;
 realtimeDirty=true;
 if(realtimeRefreshing)return;
 realtimeRefreshing=true;
 try{
   do{
     realtimeDirty=false;
     await refreshData();
     if(user)render();
   }while(realtimeDirty&&user);
 }catch(error){console.error("Actualización en tiempo real",error)}
 finally{realtimeRefreshing=false}
}
async function setSession({freshLogin=false}={}){const {data:{user:authUser}}=await db.auth.getUser();if(!authUser){user=null;switchScreen(false);return}const {data:p,error}=await db.from("profiles").select("*").eq("id",authUser.id).single();if(error||!p)throw Error("El usuario no tiene un perfil asignado.");if(user?.id!==p.id){classProgressRows=[];classProgressError=false;m2Rows=[];m2Error=false;mission4Open=false;m4Release=[];m4Rows=[];m4Observations=[];m4Error=true;m4ObservationError=true;m4ObservationAnchor=0;mission3Open=false;m3Release=[];m3Rows=[];m3Error=false;m3Observations=[];m3ObservationError=true;teacherActivity=new Map();teacherActivityError=true;teacherLastSync=null;teacherActivityRequest=null;teacherMissionDates=new Map();teacherDatesError=true;}
 user={id:p.id,name:p.display_name,team_id:p.team_id,role:p.role};
 if(p.role==="student"&&!(await startClassAccess(db)))return;
 await refreshData();
 await syncMission3Status(user.id,{paint:false});
 await syncMission4Status(user.id,{paint:false});
 const hash=location.hash;
 if(p.role==="student")rememberWorld(restoreWorld(freshLogin,hash));
 // El vestíbulo con el globo es siempre la entrada del alumnado.
 // Solo una sesión ya autenticada puede seguir un enlace interno válido.
 const studentLanding=p.role==="student"&&(freshLogin||!(hash==="#mission1gallery"||(hash==="#mission2"&&available(2))));
 if(p.role==="student")conceptCHome=freshLogin||new URLSearchParams(location.search).get("museo")!=="anterior";
 if(studentLanding){
  teacherPreview=false;teacherPreviewTeamId=null;
  currentMission=0;galleryQuestionsOpen=false;responses={};checkFeedback=null;selectedCountry=null;
  if(!$("#modal").hidden)closeModal();
  const url=new URL(location.href);if(conceptCHome)url.searchParams.delete("museo");url.hash="";
  history.replaceState(null,"",url.pathname+url.search);
 }
 else if(accountIsTeacher()&&new URLSearchParams(location.search).get('aurrebista')==='1'&&!hash){const selected=teams.find(t=>t.name==='Exploradores')||teams[0];teacherPreviewTeamId=selected?.id||null;teacherPreview=true;currentMission=0;galleryQuestionsOpen=false;conceptCHome=true}
 else if(accountIsTeacher()&&hash==="#mission4"){teacherPreview=false;teacherPreviewTeamId=null;currentMission=4;galleryQuestionsOpen=false}
 else if(accountIsTeacher()&&hash==="#teacherpreviewworlds"){const selected=teams.find(t=>t.name==="Exploradores")||teams[0];teacherPreviewTeamId=selected?.id||null;teacherPreview=true;teacherWorldChoice="selector";currentMission=0;galleryQuestionsOpen=false;conceptCHome=true}
 else if(accountIsTeacher()&&hash==="#teacherpreviewgallery"){const selected=teams.find(t=>t.name==="Exploradores")||teams[0];teacherPreviewTeamId=selected?.id||null;teacherPreview=true;currentMission=1;galleryQuestionsOpen=false}
 else if(!accountIsTeacher()&&hash==="#mission2"&&available(2)){currentMission=2;galleryQuestionsOpen=false}
 else if(!accountIsTeacher()&&hash==="#mission1gallery"){currentMission=1;galleryQuestionsOpen=false}
 else{currentMission=0;galleryQuestionsOpen=false}
 if(!studentLanding&&(hash.startsWith("#mission")||hash.startsWith("#teacherpreview")))history.replaceState(null,"",location.pathname+location.search);
 switchScreen(true);if(studentLanding)window.scrollTo({top:0,left:0,behavior:"instant"});startClassProgressPolling();if(isTeacher()&&teacherTab==='overview')void syncTeacherActivity();if(realtimeChannel)await db.removeChannel(realtimeChannel);realtimeChannel=db.channel("class-progress").on("postgres_changes",{event:"*",schema:"public",table:"mission_badges"},()=>void refreshFromRealtime()).on("postgres_changes",{event:"*",schema:"public",table:"territory_claims"},()=>void refreshFromRealtime()).on("postgres_changes",{event:"*",schema:"public",table:"territory_markers"},()=>void refreshFromRealtime()).on("postgres_changes",{event:"*",schema:"public",table:"submissions"},()=>void refreshFromRealtime()).on("postgres_changes",{event:"*",schema:"public",table:"gallery_team_drafts"},()=>{if(accountIsTeacher())void refreshFromRealtime()}).on("postgres_changes",{event:"*",schema:"public",table:"bi_sistema_team_drafts"},()=>{if(accountIsTeacher())void refreshFromRealtime()}).on("postgres_changes",{event:"*",schema:"public",table:"mission1_exercise_completions"},()=>void refreshFromRealtime()).subscribe()}
async function start(){demo=DEMO_MODE||!SUPABASE_URL||!SUPABASE_ANON_KEY;if(!demo){try{if(!window.supabase)throw Error("No se cargó la biblioteca Supabase");db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);db.auth.onAuthStateChange((event)=>{if(event==="SIGNED_OUT"){user=null;stopClassProgressPolling();classProgressRows=[];classProgressError=false;m2Rows=[];m2Error=false;mission4Open=false;m4Release=[];m4Rows=[];m4Observations=[];m4Error=true;m4ObservationError=true;m4ObservationAnchor=0;mission3Open=false;m3Release=[];m3Rows=[];m3Error=false;m3Observations=[];m3ObservationError=true;teacherActivity=new Map();teacherActivityError=true;teacherLastSync=null;teacherActivityRequest=null;teacherMissionDates=new Map();teacherDatesError=true;if(realtimeChannel){void db.removeChannel(realtimeChannel);realtimeChannel=null}switchScreen(false)}});const {data:{session}}=await db.auth.getSession();if(session)await setSession();else switchScreen(false)}catch(e){console.error(e);$("#loading").textContent="Error de conexión a Supabase. Revisa la configuración del proyecto."}}else{initDemo();switchScreen(false)}}
document.addEventListener("click",async e=>{const svgCountry=e.target.closest("svg [data-country]");if(svgCountry){chooseCountry(svgCountry.dataset.country);return}const b=e.target.closest("button");if(!b)return;
if(b.hasAttribute("data-m4-exception")){
 if(demo||!isTeacher()||b.disabled)return;
 const id=b.dataset.m4Exception,allow=b.dataset.m4Allow==='true';
 if(!window.confirm(allow?'¿Permitir a esta clase jugar la misión 4 sin haber completado la misión 3? No se concederán logros anteriores.':'¿Restaurar el requisito de misión 3? Los equipos que no la hayan superado perderán el acceso a la misión 4, pero conservarán sus logros.'))return;
 b.disabled=true;
 try{const r=await db.rpc('teacher_set_mission4_exception',{p_class_id:id,p_allow:allow});if(r.error||r.data!==allow)throw Error('No confirmado');await syncMission4Status(user.id,{paint:false});renderTeacher();$('#m4-access-result').textContent=allow?'Excepción activada para esta clase.':'Requisito de misión 3 restaurado.'}catch{const el=$('#m4-access-result');if(el)el.textContent='No se pudo cambiar la excepción.'}finally{b.disabled=false}return;
}
if(b.hasAttribute("data-m4-class")){
 if(demo||!isTeacher()||b.disabled)return;
 const id=b.dataset.m4Class,open=b.dataset.m4Open==='true';b.disabled=true;
 try{const r=await db.rpc('teacher_set_mission4_access',{p_class_id:id,p_open:open});if(r.error||r.data!==open)throw Error('No confirmado');await syncMission4Status(user.id,{paint:false});renderTeacher();$('#m4-access-result').textContent=open?'Misión 4 abierta.':'Misión 4 cerrada.'}catch{const el=$('#m4-access-result');if(el)el.textContent='No se pudo cambiar el estado. La misión debe estar autorizada.'}finally{b.disabled=false}return;
}
if(b.hasAttribute("data-m3-class")){
 if(demo||!isTeacher()||b.disabled)return;
 const id=b.dataset.m3Class,open=b.dataset.m3Open==='true';b.disabled=true;
 try{const r=await db.rpc('teacher_set_mission3_access',{p_class_id:id,p_open:open});if(r.error||r.data!==open)throw Error('No confirmado');await syncMission3Status(user.id,{paint:false});renderTeacher();$('#m3-access-result').textContent=open?'Misión 3 abierta.':'Misión 3 cerrada.';}catch{const el=$('#m3-access-result');if(el)el.textContent='No se pudo cambiar el estado. La misión debe estar autorizada.';}finally{b.disabled=false;}return;
 }
 if(b.hasAttribute("data-m2-class")){
 if(demo||!isTeacher()||b.disabled)return;
 const id=b.dataset.m2Class,open=b.dataset.m2Open==='true';b.disabled=true;
 try{const {data,error}=await db.rpc('teacher_set_mission2_access',{p_class_id:id,p_open:open});if(error||data!==open)throw error||Error('Estado no confirmado');classes=classes.map(c=>c.id===id?{...c,mission2_open:open}:c);renderTeacher();$('#m2-access-result').textContent=open?'Misión 2 abierta para esta clase.':'Misión 2 cerrada para esta clase.';}catch(e){console.error(e);const el=$('#m2-access-result');if(el)el.textContent='No se pudo cambiar el estado.';}finally{b.disabled=false}return;
}
if(b.hasAttribute("data-class-access")){
 if(demo||!isTeacher()||b.disabled)return;
 const id=b.dataset.classAccess,open=b.dataset.accessOpen==="true";
 b.disabled=true;
 try{const {data,error}=await db.rpc("teacher_set_class_access",{p_class_id:id,p_open:open});if(error||data!==open)throw error||Error("Egoera ezin izan da baieztatu");classes=classes.map(c=>c.id===id?{...c,access_open:open}:c);renderTeacher();$("#class-access-result").textContent=open?"Sarbidea irekita dago.":"Sarbidea itxita dago.";}catch(error){console.error(error);const status=$("#class-access-result");if(status)status.textContent="Ezin izan da sarbidea aldatu. Saiatu berriro.";}finally{b.disabled=false}return;
}
if(b.hasAttribute("data-c-logout")){
  // C museoak lehendik dagoen saio-irteera segurua erabiltzen du.
  $("#logout-btn").click();return;
}
if(b.hasAttribute("data-c-toggle")){
  conceptCHome=!conceptCHome;
  const url=new URL(location.href);
  if(conceptCHome)url.searchParams.delete("museo");else url.searchParams.set("museo","anterior");
  history.replaceState(null,"",url.pathname+url.search+url.hash);
  currentMission=0;render();return;
}
if(b.hasAttribute("data-atlas-close")){closeModal();return;}
if(b.dataset.atlasPreviewMission&&accountIsTeacher()&&teacherPreview){const n=Number(b.dataset.atlasPreviewMission);if([1,2,3,4].includes(n)){closeModal();changeMission(n)}return}
if(b.dataset.atlasContinue){
 const n=Number(b.dataset.atlasContinue),step=Number(b.dataset.atlasStep);
 if(![1,2,3,4].includes(n))return;
 if(!available(n)){closeModal();if(currentMission===0)render();toast('Misio hau oraindik blokeatuta dago.');return}
 closeModal();
 if(n===1&&step>=2&&step<=5&&!demo&&!teacherPreview){
  const pages={2:'bi-sistema.html',3:'inperialismoaren-definizioa.html',4:'inperioen-aztarnak.html',5:'esaldiak-osatu.html'};
  location.assign('./'+pages[step]);return;
 }
 changeMission(n);return;
}
if(b.hasAttribute("data-c-globe")){
 void openExpedition();return;
}
if(b.hasAttribute("data-m1-class-progress")){m1ClassProgress();return}
if(b.hasAttribute("data-m1-dossier")){m1Dossier();return}
 if(b.hasAttribute("data-m1-ceremony")){m1Ceremony();return}
 if(b.hasAttribute("data-m1-next")){closeModal();changeMission(2);return}
 if(b.hasAttribute("data-c-ledger")){museumPassport();return;}
if(b.id==="teacher-preview-worlds"&&accountIsTeacher()){
   const selected=teams.find(t=>t.name==="Exploradores"&&(!teacherClassId||t.class_id===teacherClassId))||teams.find(t=>!teacherClassId||t.class_id===teacherClassId);
   teacherPreviewTeamId=selected?.id||null;teacherPreview=true;teacherWorldChoice="selector";currentMission=0;galleryQuestionsOpen=false;responses={};checkFeedback=null;render();window.scrollTo(0,0);return;
 }
 if(b.id==="teacher-preview-gallery"&&accountIsTeacher()){
   teacherWorldChoice="museum";
  const selected=teams.find(t=>t.name==="Exploradores"&&(!teacherClassId||t.class_id===teacherClassId))
    ||teams.find(t=>!teacherClassId||t.class_id===teacherClassId);
  teacherPreviewTeamId=selected?.id||null;teacherPreview=true;
  currentMission=1;galleryQuestionsOpen=false;responses={};checkFeedback=null;
  render();return;
 }
 if(b.id==="teacher-preview-bi"&&accountIsTeacher()){location.assign("./bi-sistema.html?preview=1");return}if(b.id==="student-preview"&&accountIsTeacher()){const selected=teams.find(t=>t.name==="Exploradores"&&(!teacherClassId||t.class_id===teacherClassId))||teams.find(t=>!teacherClassId||t.class_id===teacherClassId);teacherPreviewTeamId=selected?.id||null;teacherPreview=true;teacherWorldChoice="museum";currentMission=0;responses={};checkFeedback=null;render();return}if(b.id==="return-to-teacher"&&accountIsTeacher()){leaveTeacherWorld();return}if(b.dataset.demo)await signInDemo(b.dataset.demo);if(b.dataset.mission)changeMission(Number(b.dataset.mission));if(b.dataset.view){
 if(b.dataset.view==="preview"&&accountIsTeacher()){
   const selected=teams.find(t=>t.name==="Exploradores"&&(!teacherClassId||t.class_id===teacherClassId))||teams.find(t=>!teacherClassId||t.class_id===teacherClassId);
   teacherPreviewTeamId=selected?.id||null;teacherPreview=true;
   teacherWorldChoice="museum";
  }else if(b.dataset.view==="teacher"&&accountIsTeacher()){
    teacherWorldChoice="museum";
   teacherPreview=false;teacherPreviewTeamId=null;
 }
 currentMission=0;responses={};checkFeedback=null;render();return;
}if(b.dataset.next){closeModal();changeMission(Number(b.dataset.next))}if(b.dataset.continent){continent=b.dataset.continent;selectedCountry=null;renderFinal()}if(b.dataset.country)chooseCountry(b.dataset.country);if(b.dataset.confirmCountry)await confirmClaim(b.dataset.confirmCountry);if(b.dataset.rosterCreate){await enrollTeacherStudents(b.dataset.rosterCreate);return}
if(b.dataset.rosterReset){await enrollTeacherStudents(b.dataset.rosterClass,b.dataset.rosterReset);return}
if(b.dataset.teacherTab){teacherTab=b.dataset.teacherTab;renderTeacher();if(['overview','mission2'].includes(teacherTab))void syncClassProgress()}if(b.dataset.releaseCountry)modal('<h2 id="modal-title">¿Liberar territorio?</h2><p>El país volverá a estar disponible para otros equipos.</p><button class="btn warn full" data-yes-release="'+b.dataset.releaseCountry+'">Confirmar liberación</button>');if(b.dataset.yesRelease){closeModal();await releaseCountry(b.dataset.yesRelease)}if(b.dataset.download)await downloadSubmission(b.dataset.download);if(b.dataset.assess)openAssessment(b.dataset.assess)});
document.addEventListener("change",e=>{if(e.target.id==="teacher-class-select"&&isTeacher()){teacherClassId=e.target.value;paintScoreboard();renderTeacher();return}if(e.target.matches("[data-question]")){responses[e.target.dataset.question]=Number(e.target.value);const q=e.target.dataset.question;if(checkFeedback?.incorrect?.includes(q))checkFeedback.incorrect=checkFeedback.incorrect.filter(id=>id!==q);const btn=$("#check-mission");if(btn){const m=missionById(currentMission);btn.disabled=m.questions.some(x=>responses[x.id]===undefined)}}});
document.addEventListener("submit",async e=>{if(e.target.id==="login-form"){e.preventDefault();if(demo){$("#login-error").textContent="Aukeratu beheko erakustaldi-kontuetako bat.";return}await signInReal(e)}if(e.target.id==="upload-form")await uploadPdf(e);if(e.target.id==="assessment-form"){e.preventDefault();await saveAssessment(e.target)}if(e.target.id==="create-class-form"){e.preventDefault();await createClass(e.target)}if(e.target.id==="create-team-form"){e.preventDefault();await createTeam(e.target)}});
document.addEventListener("click",async e=>{if(e.target.closest("#check-mission"))await submitMission();if(e.target.closest("#claim-button")&&selectedCountry)await claimCountry(selectedCountry);if(e.target.closest("#create-test-students"))await createTestStudents();if(e.target.closest("#copy-test-credentials")){const c=window.__testCredentials||[];if(c.length){await navigator.clipboard.writeText(c.map(a=>a.name+"\nUsuario: "+a.email+"\nContraseña: "+a.password).join("\n\n"));toast("Credenciales copiadas.");}}if(e.target.closest("#copy-class-credentials")&&issuedClassCredentials.length){
   await navigator.clipboard.writeText(issuedClassCredentials.map(c=>
     [c.team,c.name,c.email,c.password].join(' | ')).join('\n'));
   toast('Credenciales copiadas. Guárdalas de forma privada.');
 }
 if(e.target.closest("#download-class-credentials")&&issuedClassCredentials.length){
   exportRows([["Equipo","Alumno","Usuario","Contraseña"],
     ...issuedClassCredentials.map(c=>[c.team,c.name,c.email,c.password])],
     '4B-credenciales-PRIVADO.csv');
   toast('Listado privado preparado. Custodia el archivo.');
 }
 if(e.target.closest("#export-progress"))downloadCSV();if(e.target.closest("#export-errors"))exportErrors();if(e.target.closest("#reset-demo")){localStorage.removeItem(key);initDemo();render();toast("Demostración reiniciada")}if(e.target.closest("#modal-close")||e.target.id==="modal")closeModal();if(e.target.closest("#toggle-password")){const i=$("#login-password");i.type=i.type==="password"?"text":"password"}if(e.target.closest("#logout-btn")){if(demo){user=null;currentMission=0;switchScreen(false)}else await db.auth.signOut()}});
start();
