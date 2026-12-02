import {feedbackChoice,feedbackGuide} from './m4-feedback.mjs?v=1';
import {connectMission4Room,isTeacherPreview,mission4SubmitMessage,mission4GateActions} from './m4-room-session.mjs';
import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
import {mountMission4Header} from './m4-mission-header.mjs?v=28';
let missionHeader=null,session=null;
const $=id=>document.getElementById(id);
const phases=['Aberastasunaren ibilbidea','Balantza desorekatua','Museoko gezurrak'];
// New placement-based assessment: earlier quiz results are not carried over.
let progressKey='m4-balantza-progress-v2';
function readProgress(){try{return JSON.parse(sessionStorage.getItem(progressKey)||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<9)}catch{return []}}
const requestedPhase=Number(new URLSearchParams(location.search).get('phase'));
const activePhase=[2,3].includes(requestedPhase)?requestedPhase:1;
let done=new Set(isTeacherPreview()?readProgress():[]),current=[6,7,8].find(i=>!done.has(i))??6,authenticated=false,localUrl=null;
let balanceVerified=false;
function phaseComplete(phase){return [0,1,2].every(i=>done.has((phase-1)*3+i))}
async function navigatePhase(phase){saveProgress();if(session&&!session.preview&&!await session.store.flush()){const f=activePhase===3?$('phase3-feedback'):$('balance-feedback');f.textContent='Gorde aldaketak eta saiatu berriro.';return}const url=new URL(location.href);url.searchParams.set('phase',String(phase));if(isTeacherPreview())url.searchParams.set('preview','1');else url.searchParams.delete('preview');url.searchParams.set('v','ahotsak1');location.href=url.href}
const phase2Objects=[{"name":"Kapitala","detail":"metropoliaren irabaziak","src":"./assets/m4-phase2/kapitala.webp"},{"name":"Kolonietako zerga-erregistroa","detail":"ustiapen ekonomikoa","src":"./assets/m4-phase2/zergak.webp"},{"name":"Fabrika","detail":"industriaren hazkundea","src":"./assets/m4-phase2/fabrika.webp"},{"name":"Eskulana","detail":"soldata apala","src":"./assets/m4-phase2/eskulana.webp"},{"name":"Lur agortuak","detail":"gehiegizko ustiapena","src":"./assets/m4-phase2/lur-agortuak.webp"},{"name":"Tokiko tailerra","detail":"herriko industriaren hondamena","src":"./assets/m4-phase2/tailerra.webp"}];
const phase3Objects=[{"name":"Prentsa zentsuratua","detail":"benetako arazoak ezkutatzen ditu","src":"./assets/m4-phase3/prentsa.webp","explanation":"Prentsak kolonialismoaren aldeko ikuspegia eskaintzen du; ez du berez biztanle guztien ongizatea frogatzen."},{"name":"Propaganda ofiziala","detail":"kolonialismoa justifikatzeko","src":"./assets/m4-phase3/propaganda.webp","explanation":"Propagandak kolonialismoa justifikatzen du; ez da ondorio ekonomikoen froga independentea."},{"name":"Kontratu koloniala","detail":"lan-baldintza ezberdinak","src":"./assets/m4-phase3/kontratua.webp","explanation":"Kontratuaren adibide didaktikoak eskulan merkea eta lan-baldintza desberdinak azaltzen ditu."},{"name":"Langile baten testigantza","detail":"bertakoen esperientzia","src":"./assets/m4-phase3/testigantza.webp","explanation":"Testigantza simulatuak lanaldi luzeak eta soldata apalak adierazten ditu."},{"name":"Merkataritza-estatistikak","detail":"aberastasunaren banaketa","src":"./assets/m4-phase3/estatistikak.webp","explanation":"Grafiko didaktikoak metropoliaren irabaziak eta kolonien ustiapena bereizten ditu; ez dira benetako neurketak."},{"name":"Eskuliburu eskolarra","detail":"gezurrak eta zuzenketak","src":"./assets/m4-phase3/eskuliburua.webp","explanation":"Eskuliburuaren zuzenketak ustiapena eta desberdintasuna azpimarratzen ditu."}];
const phase3Claims=[
 {text:'«El colonialismo trajo progreso para todos»',truth:false,evidence:[2,3],explanation:'Eskulan merkeak eta lan-baldintza desberdinek erakusten dute aurrerapena ez zela guztiontzat izan.'},
 {text:'«Las colonias se beneficiaron por igual»',truth:false,evidence:[4,5],explanation:'Metropoliaren irabaziak eta kolonien ustiapena ez ziren berdinak; aberastasunaren banaketa desorekatua zen.'},
 {text:'«Los trabajadores de las colonias recibían salarios bajos»',truth:true,evidence:[2,3],explanation:'Eskulan merkea inperialismoaren sistema ekonomikoaren ezaugarrietako bat izan zen.'}
];
let phase3Verdict=null;
const displayObjects=activePhase===3?phase3Objects:phase2Objects;
document.body.dataset.phase=String(activePhase);
$('exercise-phase').textContent=activePhase===1?'4. MISIOA · 2. ARIKETA · I. FASEA':activePhase===2?'4. MISIOA · 2. ARIKETA · II. FASEA':'4. MISIOA · 2. ARIKETA · III. FASEA';
// The left instruction panel remains the original artwork, just as in phase I.
$('phase2-cabinet').hidden=activePhase===1;$('phase3-controls').hidden=activePhase!==3;$('balance-controls').hidden=activePhase===3;if(activePhase===3)$('art').alt='Museoko erakusketa · III. fasea · Museoko gezurrak';
if(activePhase===2)$('art').alt='Museoko erakusketa · II. fasea · Balantza desorekatua';
function saveProgress(){if(session&&!session.preview){session.save();return}try{sessionStorage.setItem(progressKey,JSON.stringify([...done]))}catch{}}
function requestPhase(phase){
 if(!authenticated||phase===activePhase)return;
 if(session?.preview){navigatePhase(phase);return}
 const missing=Array.from({length:phase-1},(_,i)=>i+1).find(p=>!phaseComplete(p));
 if(missing){const msg='Lehenik '+missing+'. fasea gainditu behar duzu.';
  const feedback=activePhase===3?$('phase3-feedback'):$('balance-feedback');feedback.textContent=msg;feedback.className='incorrect';return}
 navigatePhase(phase)
}
const names=activePhase!==1?displayObjects.map(o=>o.name):['Kotoia','Mineralak','Kakaoa','Kafea','Zura','Espeziak','Bolia'];

/* Every resource represents one symbolic weight unit, not a historical quantity. */
// Coordinates measured on the original image at 820 × 615, not on a generic diagram.
const normalise=([x,y,w,h])=>({x:x/820*100,y:y/615*100,w:w/820*100,h:h/615*100});
const resourceSlots=(activePhase===3?displayObjects.map((_,i)=>[87+i*111.5,376,111.5,92]):activePhase===2?displayObjects.map((_,i)=>[87+i*111.5,376,111.5,92]):[[93,378,90,90],[187,378,94,90],[283,378,93,90],[378,378,90,90],[470,378,95,90],[568,378,94,90],[663,378,92,90]]).map(normalise);
const spriteSlots=[[99,389,82,59],[199,389,80,59],[290,389,84,59],[385,387,79,61],[476,390,85,58],[574,385,83,63],[665,387,83,60]].map(normalise);
let placement=names.map(()=>null),picked=null,drag=null,settling=null;
let balances=[Array(7).fill(null),Array(6).fill(null)],claims=Array.from({length:3},()=>({verdict:null,evidence:[]}));
function remember(){if(activePhase===3)claims[current-6]={verdict:phase3Verdict,evidence:placedEvidence(placement)};else balances[activePhase-1]=[...placement]}
function project(){remember();return {answers:{balances:balances.map(x=>[...x]),claims:claims.map(x=>({verdict:x.verdict,evidence:[...x.evidence]}))},stage:{done:[...done],phase:activePhase,current}}}
function restoreDraft(d,confirmed){const a=d.answers||{},st=d.stage||{};balances=[7,6].map((n,i)=>Array.from({length:n},(_,j)=>['left','right'].includes(a.balances?.[i]?.[j])?a.balances[i][j]:null));claims=Array.from({length:3},(_,i)=>({verdict:typeof a.claims?.[i]?.verdict==='boolean'?a.claims[i].verdict:null,evidence:[...new Set((Array.isArray(a.claims?.[i]?.evidence)?a.claims[i].evidence:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<6))]}));done=new Set();for(let i=0;i<2;i++)if((confirmed||[0,1,2].every(j=>st.done?.includes(i*3+j)))&&evaluateBalance(i+1,balances[i])==='correct')for(let j=0;j<3;j++)done.add(i*3+j);for(let i=0;i<3;i++)if((confirmed||st.done?.includes(i+6))&&evaluateEvidence(phase3Claims[i],claims[i].evidence,claims[i].verdict))done.add(i+6);const resumePhase=!requestedPhase&&Number.isInteger(st.phase)&&st.phase>=2&&st.phase<=3&&Array.from({length:st.phase-1},(_,i)=>i+1).every(phaseComplete)?st.phase:null;if(resumePhase){const url=new URL(location.href);url.searchParams.set('phase',String(resumePhase));location.replace(url.href);return}const missing=Array.from({length:activePhase-1},(_,i)=>i+1).find(p=>!phaseComplete(p));if(missing){const url=new URL(location.href);url.searchParams.set('phase',String(missing));location.replace(url.href);return}current=Number.isInteger(st.current)&&st.current>=6&&st.current<=8?st.current:[6,7,8].find(i=>!done.has(i))??6;if(activePhase===3){phase3Verdict=claims[current-6].verdict;placement=names.map((_,i)=>claims[current-6].evidence.includes(i)?'left':null)}else{placement=[...balances[activePhase-1]];balanceVerified=phaseComplete(activePhase)}picked=null;cancelDrag();update()}

// Each listed raw material chiefly enriched the imperial metropole in this exercise.
const balanceAnswers={1:['left','left','left','left','left','left','left'],2:['left','right','left','right','right','right']};
function evaluateBalance(phase,positions){
 const expected=balanceAnswers[phase];
 if(!expected||positions.length!==expected.length)return 'incorrect';
 if(positions.some(p=>p===null))return 'incomplete';
 return expected.every((p,i)=>positions[i]===p)?'correct':'incorrect';
}
const sideNames={left:'Metropolia',right:'Kolonia'};
const panEls={left:$('pan-left'),right:$('pan-right')};
function totals(){return {left:placement.filter(s=>s==='left').length,right:placement.filter(s=>s==='right').length}}
let spriteSource='',sprites=[];
// Hand-traced masks on the original 820 × 615 reference. Only the
// exterior is transparent: wood grain, shadows and other dark details
// inside each silhouette retain the original colour and full opacity.
const resourceMasks=[
  {
    "bounds": [
      97,
      390,
      85,
      57
    ],
    "path": "M101 432 Q98 428 101 422 Q102 417 107 415 Q106 409 112 406 Q116 399 122 400 Q126 395 133 398 Q136 392 142 392 Q150 390 155 396 Q163 392 168 398 Q175 399 177 407 Q181 411 178 418 Q181 425 175 431 Q170 436 162 436 Q158 443 150 441 Q143 446 136 442 Q130 447 124 442 Q116 445 110 440 Q103 440 101 432 Z"
  },
  {
    "bounds": [
      198,
      391,
      80,
      57
    ],
    "path": "M201 423 L205 413 L215 406 L220 402 L226 400 L235 394 L244 396 L249 393 L259 399 L260 404 L266 408 L274 416 L274 425 L270 432 L273 438 L268 443 L258 445 L250 443 L242 447 L234 443 L224 443 L217 439 L211 441 L204 435 Z"
  },
  {
    "bounds": [
      289,
      391,
      82,
      58
    ],
    "path": "M292 435 C295 422 304 414 314 406 C325 396 338 392 346 395 C350 396 352 398 349 402 C345 410 336 418 326 425 C314 432 302 435 292 435 Z M319 434 C325 423 340 415 350 412 C359 410 365 411 367 416 C371 426 360 438 346 443 C333 448 322 445 319 440 C318 438 318 436 319 434 Z"
  },
  {
    "bounds": [
      386,
      389,
      77,
      58
    ],
    "path": "M394 391 Q403 392 411 393 Q422 391 432 393 L450 394 Q457 395 455 400 L452 407 Q456 420 453 428 L456 433 L461 441 Q459 445 449 445 L399 445 Q389 444 387 440 L394 430 Q390 418 395 408 L396 402 Q391 397 394 391 Z"
  },
  {
    "bounds": [
      480,
      394,
      78,
      54
    ],
    "path": "M482 431 Q480 424 484 420 L491 416 Q488 411 493 406 L511 398 Q519 394 526 398 L531 400 L538 397 Q545 395 551 401 L556 408 Q556 414 551 418 Q557 420 555 427 Q554 433 547 436 L532 444 Q525 448 519 443 Q510 447 504 442 Q498 446 491 441 Q483 441 482 434 Z"
  },
  {
    "bounds": [
      577,
      383,
      77,
      65
    ],
    "path": "M580 394 Q581 389 590 386 Q599 383 606 386 Q612 390 613 398 Q618 388 625 388 Q632 390 634 396 Q628 400 621 402 Q627 408 635 414 Q642 421 640 431 L644 436 Q651 439 651 444 L581 445 Q578 443 582 439 L588 432 Q583 425 589 417 Q598 407 607 403 Q596 402 587 398 Z"
  },
  {
    "bounds": [
      665,
      387,
      82,
      59
    ],
    "path": "M669 390 C684 403 700 411 718 418 C727 422 736 423 741 428 C746 433 745 439 741 443 C737 446 730 442 721 439 C701 432 686 421 677 410 C670 401 666 393 669 390 Z"
  }
];
function makeResourceSprite(art,i){
 const {bounds:[x,y,w,h],path}=resourceMasks[i];
 const canvas=document.createElement('canvas');
 canvas.width=Math.ceil(w*art.naturalWidth/820);
 canvas.height=Math.ceil(h*art.naturalHeight/615);
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.scale(canvas.width/w,canvas.height/h);ctx.translate(-x,-y);
 ctx.clip(new Path2D(path),'nonzero');
 ctx.drawImage(art,0,0,820,615);
 return canvas.toDataURL('image/png');
}
// Source-derived photographs at 180px wide (2.5× the former 72px thumbnails).
// Geometric clipping preserves opaque interiors rather than deleting similar colours.
const phase2Masks=[{"src":"./assets/m4-phase2/kapitala-hd.webp","bounds":[93,704,229,122],"path":"M96 801 L105 789 L112 774 L143 768 L145 754 Q149 746 161 745 L193 745 L193 719 Q195 708 216 709 L239 709 Q253 711 253 724 L277 725 Q293 727 293 741 L293 753 L310 755 L318 762 L318 775 L298 783 L292 796 L299 805 L291 817 L269 824 L241 822 L222 825 L197 822 L181 826 L155 821 L129 823 L106 819 Z"},{"src":"./assets/m4-phase2/zergak-hd.webp","bounds":[331,709,226,116],"path":"M337 811 L348 733 L372 728 L409 724 L444 720 L452 714 Q488 710 526 715 L541 725 L554 812 Q546 821 530 823 L472 822 Q451 819 440 821 L352 824 Q335 823 337 811 Z"},{"src":"./assets/m4-phase2/fabrika-hd.webp","bounds":[577,683,201,138],"path":"M581 807 L586 773 L583 761 Q584 747 598 742 L615 741 L621 733 L635 733 L644 741 L657 741 Q665 711 693 705 Q722 697 739 718 L739 691 L737 687 L754 685 L756 691 L753 697 L753 752 L766 758 L769 802 L777 807 L777 818 L579 818 Z"},{"src":"./assets/m4-phase2/eskulana-hd.webp","bounds":[792,709,214,116],"path":"M799 768 L811 754 L812 746 Q818 728 844 721 L873 716 L895 714 L902 720 L891 726 L928 740 L970 744 L987 753 L994 766 L988 777 L976 781 Q996 792 1001 804 L1003 812 L992 820 L974 823 L952 821 L934 823 L921 817 L900 815 L885 821 L851 818 L828 816 L805 818 L796 806 Z"},{"src":"./assets/m4-phase2/lur-agortuak-hd.webp","bounds":[1016,700,208,125],"path":"M1019 758 L1037 749 L1059 744 L1074 742 L1087 736 L1092 703 L1097 704 L1103 724 L1111 712 L1115 715 L1110 736 L1135 741 L1150 744 L1170 749 L1193 743 L1214 749 L1221 817 L1213 823 L1019 823 Z"},{"src":"./assets/m4-phase2/tailerra-hd.webp","bounds":[1244,684,232,143],"path":"M1246 815 L1253 802 L1259 748 L1249 740 L1276 724 L1294 708 L1318 696 L1350 687 L1383 687 L1397 697 L1411 695 L1428 710 L1440 719 L1457 727 L1454 739 L1459 803 L1473 812 L1471 823 L1248 825 Z"}];
let phase2Loading=false;
function decodePhase2Photo(m){
 return new Promise((resolve,reject)=>{
  const photo=new Image();photo.onload=()=>{
   try{const [x,y,w,h]=m.bounds,canvas=document.createElement('canvas');
    canvas.width=photo.naturalWidth;canvas.height=photo.naturalHeight;
    const g=canvas.getContext('2d');g.scale(canvas.width/w,canvas.height/h);g.translate(-x,-y);
    g.clip(new Path2D(m.path),'nonzero');g.drawImage(photo,x,y,w,h);resolve(canvas.toDataURL('image/png'));
   }catch(e){reject(e)}
  };photo.onerror=reject;photo.src=m.src
 })
}
function preparePhase2Photos(){
 if(phase2Loading)return;phase2Loading=true;
 sprites=phase2Objects.map(o=>o.src);
 Promise.all(phase2Masks.map((m,i)=>decodePhase2Photo(m).catch(()=>phase2Objects[i].src))).then(results=>{
  sprites=results;
  document.querySelectorAll('.phase2-resource').forEach(el=>{const i=Number(el.dataset.resource),img=el.querySelector('img');if(img)img.src=sprites[i]});
  if(!drag)renderBalance()
 })
}
// Preserve every pixel of the original scene outside the interior of the lower display.
// Reconstruct six cells using the actual original spotlight strip and a velvet-toned well.
function paintPhase2Cabinet(){
 const canvas=$('phase2-cabinet'),art=$('art');if(!art.naturalWidth||activePhase===1)return;
 const W=820,H=615,sx=art.naturalWidth/W,sy=art.naturalHeight/H;canvas.width=art.naturalWidth;canvas.height=art.naturalHeight;
 const g=canvas.getContext('2d');g.scale(sx,sy);
 const top=375,bottom=468,tL=107,tR=728,bL=79,bR=759,n=6;
 const poly=(coords)=>{g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 const at=(a,b,i)=>a+(b-a)*i/n;
 g.save();poly([[tL,top],[tR,top],[bR,bottom],[bL,bottom]]);g.clip();
 for(let i=0;i<n;i++){
  const tl=at(tL,tR,i),tr=at(tL,tR,i+1),bl=at(bL,bR,i),br=at(bL,bR,i+1);
  g.save();poly([[tl,top],[tr,top],[br,bottom],[bl,bottom]]);g.clip();
  const bg=g.createLinearGradient(0,top,0,bottom);
  bg.addColorStop(0,'#672d15');bg.addColorStop(.21,'#2d100c');bg.addColorStop(.7,'#3f0d17');bg.addColorStop(1,'#6b2830');g.fillStyle=bg;g.fillRect(bl-8,top,br-bl+16,bottom-top);
  const mid=(tl+tr)/2,glow=g.createRadialGradient(mid,top+7,2,mid,top+10,60);
  glow.addColorStop(0,'#df96486e');glow.addColorStop(.45,'#93381828');glow.addColorStop(1,'#17070a00');g.fillStyle=glow;g.fillRect(bl-10,top,br-bl+20,bottom-top);
  // Real upper light/wood strip sampled from the centre of phase I.
  g.drawImage(art,380*sx,375*sy,86*sx,14*sy,tl,top,tr-tl,14);
  const fade=g.createLinearGradient(0,top+11,0,top+19);fade.addColorStop(0,'#2f101000');fade.addColorStop(1,'#2f1010');g.fillStyle=fade;g.fillRect(bl,top+11,br-bl,8);
  g.fillStyle='#4b171b';g.fillRect(bl,445,br-bl,23);
  g.restore();
  if(i){g.lineJoin='round';g.lineCap='butt';g.beginPath();g.moveTo(tl,top);g.lineTo(bl,bottom);g.strokeStyle='#2e120a';g.lineWidth=7;g.stroke();g.strokeStyle='#a26035';g.lineWidth=2.2;g.stroke();g.strokeStyle='#df9d5a80';g.lineWidth=.7;g.stroke()}
 }
 g.restore()
}
// Re-cropped from the original phase III reference, not enlarged thumbnails.
// Keep the full photographic detail within the individual document silhouettes.
const phase3Masks=[{"src":"./assets/m4-phase3/prentsa-hd.webp","bounds":[0,0,200,132],"path":"M43 6 L188 1 L194 2 L194 10 L198 11 L197 23 L194 32 L184 126 Q182 130 171 130 L4 130 L1 124 L13 99 L24 64 Z"},{"src":"./assets/m4-phase3/propaganda-hd.webp","bounds":[0,0,200,178],"path":"M40 1 L198 1 L180 173 L1 173 L2 166 Z"},{"src":"./assets/m4-phase3/kontratua-hd.webp","bounds":[0,0,194,182],"path":"M20 5 L26 2 L175 2 L188 6 L190 14 L187 20 L191 28 L189 70 L191 83 L191 176 L8 177 L5 171 L7 163 L3 155 L5 145 L1 135 L5 121 L8 113 L7 106 L12 95 L13 76 L15 70 L13 58 L17 47 L15 39 L19 26 L17 16 Z"},{"src":"./assets/m4-phase3/testigantza-hd.webp","bounds":[0,0,200,159],"path":"M3 5 L20 5 Q42 -1 64 1 L150 1 L152 56 L199 56 L199 137 L166 138 L169 157 L2 156 Z"},{"src":"./assets/m4-phase3/estatistikak-hd.webp","bounds":[0,0,200,158],"path":"M2 1 L174 1 L198 155 L16 155 Z"},{"src":"./assets/m4-phase3/eskuliburua-hd.webp","bounds":[0,0,200,120],"path":"M1 18 L5 8 Q27 5 45 4 Q65 4 83 11 Q99 7 125 3 Q145 0 174 1 L199 105 L199 113 L121 117 Q110 114 99 114 Q69 109 43 114 L23 119 L11 96 Z"}];
let phase3Loading=false;
function preparePhase3Photos(){
 if(phase3Loading)return;phase3Loading=true;
 sprites=phase3Objects.map(o=>o.src);
 Promise.all(phase3Masks.map((m,i)=>decodePhase2Photo(m).catch(()=>phase3Objects[i].src))).then(results=>{
  sprites=results;
  document.querySelectorAll('.phase2-resource').forEach(el=>{const i=Number(el.dataset.resource),img=el.querySelector('img');if(img)img.src=sprites[i]});
  if(!drag)renderBalance()
 })
}
function prepareSprites(){if(activePhase===3){paintPhase2Cabinet();preparePhase3Photos();return}if(activePhase===2){paintPhase2Cabinet();preparePhase2Photos();return}const art=$('art'),key=art.currentSrc||art.src;if(!art.naturalWidth||key===spriteSource)return;sprites=resourceMasks.map((_,i)=>{try{return makeResourceSprite(art,i)}catch{return null}});spriteSource=key}
function crop(el,i){const r=spriteSlots[i];if(sprites[i]){el.style.backgroundImage='url('+JSON.stringify(sprites[i])+')';el.classList.add('cutout')}else{el.style.backgroundImage='url('+JSON.stringify($('art').currentSrc||$('art').src)+')';el.style.backgroundSize=(10000/r.w)+'% '+(10000/r.h)+'%';el.style.backgroundPosition=(r.x/(100-r.w)*100)+'% '+(r.y/(100-r.h)*100)+'%';el.classList.add('soft-crop')}}
function itemLayout(n,i){const rear=n>3?n-3:0,back=i<rear,count=back?rear:n-rear,k=back?i:i-rear,step=count===1?0:count===2?36:count===3?28:22,width=count===1?50:count===2?43:count===3?34:27;return{x:50+(k-(count-1)/2)*step,bottom:back?29+(k%2)*3:2+(k%2)*2,width,height:back?56:n>3?61:78,z:(back?2:8)+k}}
function selectResource(i){picked=i;syncSelection()}
function resourceCorrect(i){if(!placement[i])return null;return activePhase===3?phase3Claims[current-6].evidence.includes(i):placement[i]===balanceAnswers[activePhase][i]}
function syncSelection(){
 document.querySelectorAll('[data-resource]').forEach(el=>{const i=Number(el.dataset.resource);el.setAttribute('aria-pressed',String(picked===i));if(el.classList.contains('resource')){el.classList.toggle('on-scale',placement[i]!==null);el.setAttribute('aria-label',names[i]+(placement[i]?' · '+sideNames[placement[i]]+' · itzultzeko hautatu':' · arrastatu edo hautatu'))}feedbackChoice(el,resourceCorrect(i),{label:names[i]+(placement[i]?' · '+sideNames[placement[i]]:'')})});
 Object.values(panEls).forEach(el=>el.classList.toggle('drop-ready',picked!==null));
}
let balanceRestTimer=0;
const balanceGeometry={width:820,height:615,pivotX:411.5,pivotY:124,left:{x:280,y:136,panX:281.5,panY:279},right:{x:543,y:137,panX:542.5,panY:279}};
function panDisplacement(side,angle){
 const g=balanceGeometry,p=g[side],r=angle*Math.PI/180,x=p.x-g.pivotX,y=p.y-g.pivotY;
 return {dx:x*(Math.cos(r)-1)-y*Math.sin(r),dy:x*Math.sin(r)+y*(Math.cos(r)-1)}
}
function renderBalance(){session?.save();
 const t=totals(),angle=(t.right-t.left)*.9,stage=$('live-scale');
 clearTimeout(balanceRestTimer);
 if(angle!==0)stage.classList.add('is-tilted');
 else if(stage.classList.contains('is-tilted'))balanceRestTimer=setTimeout(()=>stage.classList.remove('is-tilted'),650);
 $('scale-beam').style.transform='rotate('+angle+'deg)';
 for(const side of ['left','right']){
  const g=balanceGeometry,p=g[side],{dx,dy}=panDisplacement(side,angle),pan=panEls[side];
  $('scale-'+side).style.transform='translate('+dx/g.width*100+'%,'+dy/g.height*100+'%)';
  pan.style.left=((p.panX+dx)/g.width*100)+'%';pan.style.top=((p.panY+dy)/g.height*100)+'%';
  const items=pan.querySelector('.pan-items');items.replaceChildren();
  const load=placement.map((s,i)=>s===side?i:-1).filter(i=>i>=0);
  load.forEach((i,k)=>{const l=itemLayout(load.length,k),item=document.createElement('button');item.type='button';item.className='scale-item';item.dataset.resource=i;item.title=names[i];item.setAttribute('aria-label',names[i]+' · '+sideNames[side]);item.style.setProperty('--item-tilt',((i%2?1:-1)*(5+i%3*3))+'deg');Object.assign(item.style,{left:l.x+'%',bottom:l.bottom+'%',width:l.width+'%',height:l.height+'%',zIndex:String(l.z)});crop(item,i);wireResource(item,i,false);if(settling===i)item.classList.add('settling');items.append(item)});
 }
 $('scale-status').textContent='Metropolia: '+t.left+' · Kolonia: '+t.right+' · '+(t.left===t.right?'Orekatuta':t.left>t.right?'Metropolia astunagoa':'Kolonia astunagoa');
 syncSelection();if(activePhase===3)syncPhase3();else syncBalanceControls();
}
function place(i,side){if(!authenticated||session?.confirmed||(!isTeacherPreview()&&(activePhase===3?done.has(current):phaseComplete(activePhase)))||!Number.isInteger(i)||i<0||i>=names.length||![null,'left','right'].includes(side))return;if(activePhase===3){if(side&&!placement[i]&&placedEvidence(placement).length>=2){$('phase3-feedback').textContent='Bi froga gehienez. Kendu bat beste bat hautatzeko.';$('phase3-feedback').className='incorrect';return}$('phase3-feedback').textContent=''}else{balanceVerified=false;$('balance-feedback').textContent='';$('balance-feedback').className=''}placement[i]=side;picked=null;settling=side?i:null;renderBalance();settling=null}
function resetBalance(){if(session?.confirmed||(!isTeacherPreview()&&(activePhase===3?done.has(current):phaseComplete(activePhase))))return;if(activePhase===3){phase3Verdict=null;$('phase3-feedback').textContent=''}else{balanceVerified=false;$('balance-feedback').textContent='';$('balance-feedback').className=''}placement=names.map(()=>null);picked=null;cancelDrag();renderBalance()}
function activateResource(i,fromSource){if(!authenticated)return;if(fromSource&&placement[i]!==null&&picked===i)place(i,null);else selectResource(i)}
function wireResource(el,i,fromSource){
 el.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)activateResource(i,fromSource)});
 el.addEventListener('pointerdown',e=>{if(!authenticated||!e.isPrimary||e.button!==0||drag)return;e.stopPropagation();drag={i,fromSource,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null,el};try{el.setPointerCapture(e.pointerId)}catch{}});
}
function cancelDrag(){if(!drag)return;const d=drag;drag=null;d.ghost?.remove();d.el.classList.remove('is-dragging');Object.values(panEls).forEach(p=>p.classList.remove('drag-over'));try{if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)}catch{}}
document.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){const ghost=document.createElement('div');ghost.className='scale-ghost';crop(ghost,drag.i);const rect=drag.el.getBoundingClientRect(),size=Math.max(44,Math.min(100,rect.width,rect.height));ghost.style.width=size+'px';ghost.style.height=size+'px';document.body.append(ghost);drag.ghost=ghost;drag.el.classList.add('is-dragging');selectResource(drag.i)}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.scale-pan');Object.values(panEls).forEach(p=>p.classList.toggle('drag-over',p===target));if(e.cancelable)e.preventDefault()}},{passive:false});
document.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,target=document.elementFromPoint(e.clientX,e.clientY);cancelDrag();if(!d.ghost){activateResource(d.i,d.fromSource);return}const pan=target?.closest('.scale-pan'),source=target?.closest('.hotspot.resource');if(pan)place(d.i,pan.dataset.side);else if(source)place(d.i,null);else{const rect=$('stage').getBoundingClientRect();if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top+rect.height*.59&&e.clientY<=rect.top+rect.height*.79)place(d.i,null)}});
document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){picked=null;cancelDrag();syncSelection()}if((e.key==='Delete'||e.key==='Backspace')&&picked!==null){e.preventDefault();place(picked,null)}});
for(const side of ['left','right'])panEls[side].querySelector('.pan-target').addEventListener('click',()=>{if(picked!==null)place(picked,side)});
$('scale-reset').onclick=()=>{if(authenticated)resetBalance()};

function makeHotspots(){const el=$('hotspots');el.replaceChildren();const add=(label,x,y,w,h,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className='hotspot '+cls;b.setAttribute('aria-label',label);b.title=label;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=fn;el.append(b)};
 names.forEach((n,i)=>{const r=resourceSlots[i];add(n,r.x,r.y,r.w,r.h,null,'resource');const b=el.lastElementChild;b.dataset.resource=i;
 if(activePhase!==1){const item=displayObjects[i];b.classList.add('phase2-resource');const photo=document.createElement('img');photo.src=sprites[i]||item.src;photo.alt='';photo.draggable=false;const label=document.createElement('span');label.className='phase2-label';const title=document.createElement('strong');
 if(activePhase===3){
 const titles=['Prentsa\nzentsuratua','Propaganda\nofiziala','Kontratu\nkoloniala','Langile baten\ntestigantza','Merkataritza-\nestatistikak','Eskuliburu\neskolarra'];
 title.textContent=titles[i];label.append(title);
 }else{const desc=document.createElement('small');title.textContent=item.name;desc.textContent='('+item.detail+')';label.append(title,desc)};b.append(photo,label)}
 wireResource(b,i,true)});
 // Individually measured rectangles around the printed phase blocks (820 × 615 reference).
 const phaseFrames=[[666,87,146,74],[666,167,146,66],[666,242,146,69]].map(normalise);
 phases.forEach((p,i)=>{
 const phase=i+1,finished=phaseComplete(phase),isCurrent=activePhase===phase;
 const r=phaseFrames[i];
 add(p,r.x,r.y,r.w,r.h,()=>requestPhase(phase),'phase-choice'+(finished?' done':'')+(isCurrent?' current':''));
 const b=el.lastElementChild;if(isCurrent)b.setAttribute('aria-current','step');
 if(finished){const mark=document.createElement('span');mark.className='phase-completion-mark';mark.textContent='✓';mark.setAttribute('aria-hidden','true');b.append(mark)}
 });
}
function update(){
 const complete=[1,2,3].filter(phaseComplete).length;
 if(complete===3&&(!session||session.preview||session.confirmed))missionHeader?.setComplete(true);
 $('progress').textContent=complete+' / 3 fase'+(complete===3&&(!session||session.preview||session.confirmed)?' · 2. ariketa gaindituta ✓':'');
 makeHotspots();renderBalance();
}
function syncBalanceControls(){
 if(activePhase===3)return;
 const count=placement.filter(Boolean).length;
 $('balance-count').textContent=count+' / '+names.length+' objektu';
 $('balance-instruction').textContent=activePhase===1?'Hautatu lehengai bat eta sakatu dagokion platera (edo arrastatu). Nork jasotzen du onura?':'Hautatu objektua eta sakatu platera (edo arrastatu): metropoliaren onura ala koloniaren kostua?';
 $('balance-check').disabled=!authenticated||!count||balanceVerified;
 $('balance-next').hidden=!phaseComplete(activePhase);
 $('balance-next').textContent=activePhase===1?'II. fasera →':'III. fasera →';
}
function checkBalance(){
 if(!authenticated||activePhase===3)return;
 const result=evaluateBalance(activePhase,placement),feedback=$('balance-feedback');
 feedback.className=result==='correct'?'correct':'incorrect';
 if(result==='incomplete'){feedback.textContent='Jarri objektu guztiak balantzan eta egiaztatu berriro.';return}
 session?.observeCheck?.(result==='correct');
 if(result!=='correct'){feedback.textContent='Ez da zuzena. Berrikusi objektuen kokapena eta saiatu berriro.';return}
 balanceVerified=true;
 for(let i=0;i<3;i++)done.add((activePhase-1)*3+i);
 saveProgress();update();
 feedback.textContent=activePhase===1?'✓ I. fasea gaindituta! Jarraitu II. fasera.':'✓ II. fasea gaindituta! Jarraitu III. fasera.';
}
$('balance-check').onclick=checkBalance;
$('balance-next').onclick=()=>requestPhase(activePhase+1);

// Phase III uses the same original display, bronze layers and pointer interaction.
// The exhibit documents are illustrative teaching reconstructions, not archival sources.
function choosePhase3(i){
 if(!authenticated||activePhase!==3||!phase3Claims[i])return;
 remember();current=6+i;phase3Verdict=session&&!session.preview?claims[i].verdict:null;placement=names.map((_,j)=>session&&!session.preview&&claims[i].evidence.includes(j)?'left':null);picked=null;cancelDrag();
 $('phase3-feedback').textContent='';renderBalance();
}
function syncPhase3(){session?.save();
 const idx=current-6,claim=phase3Claims[idx]||phase3Claims[0],evidence=placedEvidence(placement);
 $('phase3-claim-text').textContent=claim.text;
 $('phase3-evidence-detail').textContent=evidence.length===0?'Hautatu froga bat edo bi eta sakatu edozein plater (edo arrastatu). Ondoren, aukeratu egia ala gezurra.':evidence.map(i=>phase3Objects[i].name+': '+phase3Objects[i].explanation).join(' · ');
 for(const b of $('phase3-choices').querySelectorAll('button')){
  const i=Number(b.dataset.claim);b.setAttribute('aria-pressed',String(i===idx));b.textContent=(done.has(i+6)?'✓ ':'')+(i+1)
 }
 $('phase3-true').setAttribute('aria-pressed',String(phase3Verdict===true));
 $('phase3-false').setAttribute('aria-pressed',String(phase3Verdict===false));
 feedbackChoice($('phase3-true'),phase3Verdict===true?claim.truth===true:null,{fill:true});feedbackChoice($('phase3-false'),phase3Verdict===false?claim.truth===false:null,{fill:true});
 $('phase3-check').disabled=evidence.length===0||evidence.length>2||phase3Verdict===null||done.has(current);
 $('phase3-next').hidden=!done.has(current);
 $('phase3-next').textContent=phaseComplete(3)?'Amaitu ✓':'Hurrengoa →';
 $('phase3-progress').textContent=[6,7,8].filter(i=>done.has(i)).length+' / 3';
}
function placedEvidence(positions){return positions.map((side,i)=>side==='left'||side==='right'?i:-1).filter(i=>i>=0)}
function evaluateEvidence(claim,evidence,verdict){return evidence.length>0&&evidence.every(i=>claim.evidence.includes(i))&&verdict===claim.truth}
async function checkPhase3(){
 if(!authenticated||activePhase!==3||done.has(current))return;
 const claim=phase3Claims[current-6],evidence=placedEvidence(placement);
 if(evidence.length===0||phase3Verdict===null)return;
 const valid=evaluateEvidence(claim,evidence,phase3Verdict);
 if(!valid||![6,7,8].filter(n=>n!==current).every(n=>done.has(n)))session?.observeCheck?.(valid);
 $('phase3-feedback').textContent=valid?'✓ '+claim.explanation:phase3Verdict!==claim.truth?'Berrikusi baieztapena: egiazkoa ala gezurra?':'Hautatutako froga guztiek baieztapenarekin lotura zuzena izan behar dute. Berrikusi dokumentuak.';
 $('phase3-feedback').className=valid?'correct':'incorrect';
 if(valid){if(session&&!session.preview&&[6,7,8].filter(n=>n!==current).every(n=>done.has(n))){const result=await session.submit();if(result!=='completed'){$('phase3-feedback').textContent=mission4SubmitMessage(result);$('phase3-feedback').className='incorrect';return}}done.add(current);saveProgress();update()}else syncPhase3();
}
if(activePhase===3){
 phase3Claims.forEach((claim,i)=>{const b=document.createElement('button');b.type='button';b.dataset.claim=i;b.title=claim.text;b.setAttribute('aria-label',(i+1)+'. '+claim.text);b.onclick=()=>choosePhase3(i);$('phase3-choices').append(b)});
 $('phase3-true').onclick=()=>{if(authenticated&&!session?.confirmed&&(isTeacherPreview()||!done.has(current))){phase3Verdict=true;syncPhase3()}};
 $('phase3-false').onclick=()=>{if(authenticated&&!session?.confirmed&&(isTeacherPreview()||!done.has(current))){phase3Verdict=false;syncPhase3()}};
 $('phase3-check').onclick=checkPhase3;
 $('phase3-next').onclick=()=>{if(!authenticated)return;const i=phase3Claims.findIndex((_,k)=>!done.has(k+6));if(i>=0)choosePhase3(i);else $('phase3-feedback').textContent=done.size===9?'✓ 4. misioa · 2. ariketa gaindituta! Hiru faseak osatuta.':'✓ III. fasea gaindituta! Aurreko faseak osatu.'};
}

function assetState(){const ok=$('art').complete&&$('art').naturalWidth>0;$('missing').hidden=ok;$('stage').hidden=!ok;if(ok){prepareSprites();renderBalance()}}
$('art').addEventListener('load',assetState);$('art').addEventListener('error',assetState);$('local-art').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f);$('art').src=localUrl});
$('reset').onclick=()=>{if(!authenticated||session?.confirmed||session&&!session.preview&&!window.confirm('Ariketa osoa berrabiarazi? Taldearen zigilatu gabeko lana ezabatuko da.'))return;balances=[Array(7).fill(null),Array(6).fill(null)];claims=Array.from({length:3},()=>({verdict:null,evidence:[]}));placement.fill(null);phase3Verdict=null;done.clear();missionHeader?.setComplete(false);saveProgress();if(activePhase!==1){navigatePhase(1);return}resetBalance();update()};
function deny(message='Ezin izan da ariketa ireki. Egiaztatu saioa eta baimena.'){
 session?.dispose();session=null;missionHeader?.destroy();missionHeader=null;cancelDrag();authenticated=false;$('room').hidden=true;$('room').inert=true;
 const gate=$('gate');gate.hidden=false;gate.replaceChildren();
 const msg=document.createElement('span');msg.textContent=message+' ';gate.append(msg);
 const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli · Saioa hasi';gate.append(a);
 const retry=document.createElement('button');retry.type='button';retry.textContent='Saiatu berriro';retry.style.margin='12px';retry.onclick=()=>location.reload();gate.append(retry);mission4GateActions(gate)
}
async function init(){try{session=await connectMission4Room(2,{project,restore:restoreDraft,onDeny:deny});missionHeader=session.header;authenticated=true;$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;if(!session.preview){session.apply();$('room').querySelectorAll('a[href*="teacherpanel"]').forEach(a=>a.href=session.home)}else{progressKey+=':'+session.userId;done=new Set(readProgress());current=[6,7,8].find(i=>!done.has(i))??6}assetState();feedbackGuide($('m4-header-host'),activePhase===3?'24. diapositiba · Hautatu egia/gezurra eta 1–2 froga. Froga edozein plateretan jar dezakezu.':'24. diapositiba · Hautatu objektua eta sakatu platera, edo arrastatu.');update()}catch(e){console.error('Balance:',e);deny('Ezin izan da ariketa ireki. Egiaztatu saioa eta konexioa.')}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
