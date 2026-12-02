import {feedbackChoice,feedbackGuide,feedbackText} from './m4-feedback.mjs?v=1';
import {connectMission4Room,isTeacherPreview,mission4SubmitMessage,mission4GateActions} from './m4-room-session.mjs';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header} from './m4-mission-header.mjs?v=28';
let missionHeader=null,session=null;
import {CLUES,OPTIONS,OPTION_PAIRS,CLAIMS,EVIDENCE,createState,clueAt,discover,setLink,verifyLinks,chooseClaim,toggleEvidence,verifyFinal,canEnter} from './m4-itxuraren-atzean.mjs?v=4';
const $=id=>document.getElementById(id);
const linkKey={a:'k1',b:'k2',c:'k3',d:'k4'},evidenceKey=new Set(['e1','e2','e3']);
let s=createState(),authorized=false,x=50,y=50,selected=null,drag=null;
// A teacher-only isolated inspection of phase III. Never record completion from this mode.
const requested=Number(new URLSearchParams(location.search).get('phase'));const directPhase=isTeacherPreview()&&[1,2,3].includes(requested)?requested:1;
const button=(text,attrs={})=>{const b=document.createElement('button');b.type='button';b.textContent=text;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);return b};
const icon=(id)=>{const a=document.createElement('span');a.className='thumb thumb-'+id;a.setAttribute('aria-hidden','true');if(id==='coins')a.textContent='◉';if(id==='rail')a.textContent='▤';return a};
const note=(id,msg,kind='')=>{$(id).textContent=msg;$(id).className='notice '+kind};
function drawLens(){const p=$('painting');p.style.setProperty('--x',x+'%');p.style.setProperty('--y',y+'%');const c=clueAt(x,y);$('lens').classList.toggle('near',!!c);const glass=$('lens').querySelector('.lens-glass');glass.dataset.detail=c?.id||'';$('inspect').disabled=!authorized||s.passed[0]||!c||s.found.has(c.id)}
function move(a,b){x=Math.max(2,Math.min(98,a));y=Math.max(3,Math.min(97,b));drawLens()}
function point(e){const r=$('painting').getBoundingClientRect();move((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)}
function inspect(){if(!authorized)return;const c=discover(s,x,y);if(c){note('clue-note',c.note,'good');drawClues();drawLens();updateNav();if(s.passed[0]){session?.observeCheck?.(true);note('clue-note','✓ Lau aztarnak aurkituta!','good')}}}
function project(){return {answers:{found:[...s.found],links:{...s.links},claim:s.claim,evidence:[...s.evidence]},stage:{passed:[...s.passed],phase:s.phase}}}
function restoreDraft(d,confirmed){const a=d.answers||{},p=d.stage?.passed||[];s=createState();s.found=new Set((Array.isArray(a.found)?a.found:[]).filter(id=>CLUES.some(c=>c.id===id)));s.passed[0]=s.found.size===CLUES.length;for(const [id,v] of Object.entries(a.links||{}))if(OPTION_PAIRS[id]?.includes(v))s.links[id]=v;if(p[1]||confirmed)verifyLinks(s);if(s.passed[1]){chooseClaim(s,a.claim);for(const id of Array.isArray(a.evidence)?a.evidence:[])toggleEvidence(s,id)}if(confirmed)verifyFinal(s);selected=null;drag=null;drawClues();renderLinks();renderFinal();const savedPhase=Number(d.stage?.phase);go(confirmed?3:Number.isInteger(savedPhase)&&canEnter(s,savedPhase)?savedPhase:s.passed[1]?3:s.passed[0]?2:1);}
function drawClues(){session?.save();
 $('clues').replaceChildren();$('markers').replaceChildren();
 for(const c of CLUES){
 const found=s.found.has(c.id),el=document.createElement('div');el.className='clue '+(found?'found':'unknown');
 el.append(found?icon(c.id):Object.assign(document.createElement('span'),{className:'unknown-icon',textContent:'?'}),Object.assign(document.createElement('b'),{textContent:found?c.name:'Ezkutuko aztarna '+(CLUES.indexOf(c)+1)}),Object.assign(document.createElement('span'),{className:'mark',textContent:found?'✓':'◇'}));$('clues').append(el);
 if(found){const m=document.createElement('span');m.className='found-marker';m.style.left=c.x+'%';m.style.top=c.y+'%';m.textContent='✓';$('markers').append(m)}else{const m=button('+',{'aria-label':'Ikertu '+(CLUES.indexOf(c)+1)+'. aztarna'});m.className='m4-clue-target';m.style.left=c.x+'%';m.style.top=c.y+'%';m.onclick=e=>{e.stopPropagation();if(authorized){move(c.x,c.y);inspect()}};$('markers').append(m)}
 }
 $('found-count').textContent=s.found.size+' / 4';$('next1').disabled=!s.passed[0];
}
function updateNav(){
 for(const b of document.querySelectorAll('[data-phase], [data-phase-jump]')){const p=Number(b.dataset.phase||b.dataset.phaseJump);b.disabled=!authorized||(!session?.preview&&!canEnter(s,p));b.setAttribute('aria-current',s.phase===p?'step':'false');b.classList.toggle('passed',s.passed[p-1]);}
 $('phase-strip-count').textContent=s.phase+' / 3';
}
function go(p){if(!authorized||![1,2,3].includes(p)||(!session?.preview&&!canEnter(s,p)))return;s.phase=p;session?.save();$('room').dataset.currentPhase=String(p);for(let i=1;i<=3;i++)$('phase'+i).hidden=i!==p;$('ceremony').hidden=!(s.passed[2]&&p===3);updateNav();if(p===2)renderLinks();if(p===3)renderFinal();requestAnimationFrame(()=>{$('heading'+p).scrollIntoView({block:'nearest'});if(p===2)drawWires()})}
const SVG_NS='http://www.w3.org/2000/svg';
function drawWires(){
 if($('phase2').hidden)return;
 const board=$('relation-board').getBoundingClientRect(),svg=$('wires').querySelector('svg');
 svg.setAttribute('viewBox','0 0 '+board.width+' '+board.height);
 svg.innerHTML='<defs><linearGradient id="rope-gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff5c3"/><stop offset=".48" stop-color="#ffc74f"/><stop offset="1" stop-color="#a86a1d"/></linearGradient><linearGradient id="rope-green" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e7f2ae"/><stop offset=".55" stop-color="#a1d36d"/><stop offset="1" stop-color="#48772f"/></linearGradient></defs>';
 for(const [a,b] of Object.entries(s.links)){
  const aa=$('sources').querySelector('[data-source="'+a+'"] .node'),bb=$('options').querySelector('[data-option="'+b+'"] .option-port');
  if(!aa||!bb)continue;
  const r=aa.getBoundingClientRect(),t=bb.getBoundingClientRect();
  const x1=r.left+r.width/2-board.left,y1=r.top+r.height/2-board.top,x2=t.left+t.width/2-board.left,y2=t.top+t.height/2-board.top;
  const span=x2-x1,shape='M'+x1+' '+y1+' C'+(x1+span*.43)+' '+y1+' '+(x2-span*.43)+' '+y2+' '+x2+' '+y2;
  for(const name of ['rope-shadow',linkKey[a]===b?'verified-wire':'wire','rope-twist']){
   const path=document.createElementNS(SVG_NS,'path');path.setAttribute('d',shape);path.setAttribute('class',name);if(name==='wire'){path.style.stroke='#e45143';path.style.strokeDasharray='8 3'}svg.append(path);
  }
 }
}
function assign(source,option){
 if(!authorized)return;
 if(!OPTION_PAIRS[source]?.includes(option)){note('relation-note','Aztarna horren bi aukeretako bat hautatu.');return}
 if(!setLink(s,source,option,!!session?.preview))return;
 selected=null;const ok=linkKey[source]===option;note('relation-note',feedbackText(ok)+' · '+(ok?'Lotura zuzena.':'Hautatu beste ondorioa.'),ok?'good':'bad');renderLinks();
 $('options').querySelector('[data-option="'+option+'"]')?.focus({preventScroll:true});
}
function engraving(id){
 const svg=document.createElementNS(SVG_NS,'svg');svg.setAttribute('class','option-engraving');svg.setAttribute('viewBox','0 0 64 44');svg.setAttribute('aria-hidden','true');
 const use=document.createElementNS(SVG_NS,'use');use.setAttribute('href','./assets/m4-itxura-relation-engraving.svg?v=2#'+id);svg.append(use);return svg
}
function renderLinks(){session?.save();
 $('sources').replaceChildren();$('options').replaceChildren();
 for(const [idx,c] of CLUES.entries()){
  const b=button('',{'data-source':c.id,'aria-pressed':String(selected===c.id),'aria-label':c.name+(s.links[c.id]?' · '+OPTIONS.find(o=>o[0]===s.links[c.id])[1]:'')});
  b.className='source'+(selected===c.id?' picked':'')+(s.links[c.id]?' linked':'')+(s.passed[1]?' verified':'');
  b.append(icon(c.id),Object.assign(document.createElement('b'),{textContent:c.name}),Object.assign(document.createElement('span'),{className:'node',textContent:String(idx+1)}));
  b.disabled=s.passed[1];b.draggable=!s.passed[1];
  b.onclick=()=>{selected=c.id;renderLinks();note('relation-note',c.name+' · Hautatu bi aukeretako bat.');$('options').querySelector('[data-for="'+c.id+'"] button')?.focus({preventScroll:true})};
  b.ondragstart=e=>{drag=c.id;e.dataTransfer.setData('text/plain',c.id);e.dataTransfer.effectAllowed='link'};
  b.ondragend=()=>{drag=null};$('sources').append(b);
  const group=document.createElement('div');group.className='option-pair'+(selected===c.id?' pair-active':'');group.dataset.for=c.id;group.setAttribute('role','group');group.setAttribute('aria-label',c.name+' · Bi ondorio');
  for(const id of OPTION_PAIRS[c.id]){
   const label=OPTIONS.find(o=>o[0]===id)[1],paired=s.links[c.id]===id,b=button('',{'data-option':id,'aria-pressed':String(paired),'aria-label':label});
   b.className='option'+(paired?' linked':'')+(s.passed[1]&&paired?' verified':'');
   const port=document.createElement('span');port.className='option-port'+(paired?' pair-number':'');port.setAttribute('aria-hidden','true');port.textContent=paired?String(idx+1):'';
   b.append(port,Object.assign(document.createElement('span'),{className:'option-copy',textContent:label}),engraving(id));
   feedbackChoice(b,paired?linkKey[c.id]===id:null,{label,fill:true});b.disabled=s.passed[1];b.onclick=()=>{if(selected)assign(selected,id);else assign(c.id,id)};
   b.ondragover=e=>{if(drag===c.id&&!s.passed[1]){e.preventDefault();e.dataTransfer.dropEffect='link'}};
   b.ondrop=e=>{e.preventDefault();if(drag)assign(drag,id);drag=null};group.append(b);
  }
  $('options').append(group)
 }
 $('linked-count').textContent=Object.keys(s.links).length+' / 4';$('check2').disabled=s.passed[1]||Object.keys(s.links).length!==4;$('clear2').disabled=s.passed[1];$('next2').hidden=!s.passed[1];requestAnimationFrame(drawWires)
}
function renderFinal(){session?.save();
 $('claims').replaceChildren();$('evidence').replaceChildren();
 for(const [id,label] of CLAIMS){const b=button('',{'data-claim':id,'aria-pressed':String(s.claim===id)});b.className='claim'+(s.passed[2]&&s.claim===id?' verified':'');b.append(Object.assign(document.createElement('span'),{className:'claim-letter',textContent:id.toUpperCase()}),Object.assign(document.createElement('span'),{className:'claim-body',textContent:label}));feedbackChoice(b,s.claim===id?id==='b':null,{label,fill:true});b.disabled=s.passed[2];b.onclick=()=>{chooseClaim(s,id,!!session?.preview);note('final-note',feedbackText(id==='b')+' · Hautatu hiru froga.',id==='b'?'good':'bad');renderFinal();$('claims').querySelector('[data-claim="'+id+'"]')?.focus({preventScroll:true})};$('claims').append(b)}
 for(const [id,label,art] of EVIDENCE){const b=button('',{'data-evidence':id,'aria-pressed':String(s.evidence.has(id))});b.className='evidence'+(s.passed[2]&&s.evidence.has(id)?' verified':'');b.append(icon(art),Object.assign(document.createElement('span'),{textContent:label}),Object.assign(document.createElement('span'),{className:'mark',textContent:s.evidence.has(id)?(evidenceKey.has(id)?'✓':'✗'):'□'}));feedbackChoice(b,s.evidence.has(id)?evidenceKey.has(id):null,{label,fill:true});b.disabled=s.passed[2];b.onclick=()=>{if(!toggleEvidence(s,id,!!session?.preview)){note('final-note','Hiru froga bakarrik hauta daitezke.');return}note('final-note','Frogak hautatuta: '+s.evidence.size+' / 3');renderFinal();$('evidence').querySelector('[data-evidence="'+id+'"]')?.focus({preventScroll:true})};$('evidence').append(b)}
 $('evidence-count').textContent=s.evidence.size+' / 3';$('check3').disabled=s.passed[2]||!s.claim||s.evidence.size!==3;$('clear3').disabled=s.passed[2];
}
function reset(){s=createState();selected=null;drag=null;move(50,50);drawClues();renderLinks();renderFinal();note('clue-note','Sakatu koadroko lau + ikurrak edo mugitu lentea.');note('relation-note','Hautatu aztarna bat, ondoren dagokion ondorioa.');note('final-note','Hautatu kartel bat eta hiru froga.');go(session?.preview?directPhase:1)}
function deny(){session?.dispose();session=null;missionHeader?.destroy();missionHeader=null;authorized=false;s=createState();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Ezin izan da ariketa ireki. Egiaztatu saioa eta baimena. ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';$('gate').append(a);mission4GateActions($('gate'))}
$('painting').addEventListener('pointermove',e=>{if(authorized&&(e.pointerType==='mouse'||e.buttons))point(e)});
$('painting').addEventListener('pointerdown',e=>{if(authorized)point(e)});
$('painting').addEventListener('click',()=>inspect());
$('painting').addEventListener('keydown',e=>{const dirs={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};if(dirs[e.key]){e.preventDefault();move(x+dirs[e.key][0],y+dirs[e.key][1])}else if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect()}});
for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>{const dirs={left:[-5,0],right:[5,0],up:[0,-5],down:[0,5]};move(x+dirs[b.dataset.move][0],y+dirs[b.dataset.move][1])};
$('inspect').onclick=inspect;$('next1').onclick=()=>go(2);$('next2').onclick=()=>go(3);
for(const b of document.querySelectorAll('[data-phase], [data-phase-jump]'))b.onclick=()=>go(Number(b.dataset.phase||b.dataset.phaseJump));
$('clear2').onclick=()=>{if(authorized&&!s.passed[1]){s.links={};selected=null;note('relation-note','Loturak garbituta.');renderLinks()}};
$('check2').onclick=()=>{if(!authorized||s.passed[1]||Object.keys(s.links).length!==4)return;const ok=verifyLinks(s,!!session?.preview);session?.observeCheck?.(ok);note('relation-note',ok?'✓ Loturak egiaztatuta!':'Loturaren bat ez da zuzena. Berrikusi 25. diapositiba.',ok?'good':'bad');renderLinks();updateNav()};
$('clear3').onclick=()=>{if(authorized&&!s.passed[2]){s.claim=null;s.evidence.clear();note('final-note','Hautatu kartel bat eta hiru froga.');renderFinal()}};
$('check3').onclick=async()=>{
 if(!authorized||s.passed[2]||!s.claim||s.evidence.size!==3)return;
 let ok;if(session&&!session.preview){const result=await session.submit();if(result!=='completed'){note('final-note',mission4SubmitMessage(result),'bad');return}ok=verifyFinal(s)}else ok=verifyFinal(s,true);const complete=ok&&s.passed.every(Boolean);
 const result=complete?'✓ III. ariketa gaindituta! · 3 / 3 fase':session?.preview&&ok?'✓ 3. fasea gaindituta! · Aurrebista soilik.':'Oraindik ez duzu ariketa gainditu. Berrikusi kartela eta hautatutako frogak.';
 note('final-note',result,ok?'good':'bad');renderFinal();updateNav();
 if(ok){
  if(complete)missionHeader?.setComplete(true);
  $('completion-title').textContent=complete?'III. ariketa gaindituta!':'3. fasea gaindituta!';
  $('completion-detail').textContent=complete?'3 / 3 fase gaindituta. Inperialismoaren ondorio sozio-kulturalak aztertu dituzu.':'Irakaslearen aurrebista · Ariketa osoaren aurrerapena ez da aldatu.';
  $('ceremony').hidden=false;$('ceremony').scrollIntoView({block:'nearest',behavior:'smooth'});
 }
};
$('restart').onclick=()=>{if(authorized&&!session?.confirmed&&window.confirm('Ariketa berrabiarazi?')){if(s.passed.every(Boolean))missionHeader?.setComplete(false);reset()}};
window.addEventListener('resize',drawWires);
async function init(){try{session=await connectMission4Room(3,{project,restore:restoreDraft,onDeny:deny});missionHeader=session.header;authorized=true;$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;$('direct-phase-return').hidden=!session.preview||directPhase===1;feedbackGuide($('m4-header-host'),'25. diapositiba · Sakatu lau + ikurrak, lotu aztarnak ondorioekin eta hautatu kartel bat eta hiru froga.');if(session.preview)reset();else session.apply()}catch{deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
