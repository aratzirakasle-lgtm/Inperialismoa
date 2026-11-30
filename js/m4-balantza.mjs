import {SUPABASE_URL,SUPABASE_ANON_KEY} from './config.js';
const $=id=>document.getElementById(id);
const phases=['Aberastasunaren ibilbidea','Balantza desorekatua','Museoko gezurrak'];
// Fictional museum prompts; every assessed claim is supported by slide 26.
const tasks=[
{title:'Plantazioaren ibilbidea',prompt:'Lurrak tokiko biztanleei kendu zaizkie; plantazio berriak eta portua antolatu dituzte. Osatu azalpen ekonomikoa.',choices:['Plantazioen ustiapena','Garraio-azpiegituren garapena','Kapitalismoaren garapena','Bertako industriak sustatzea'],answer:[0,1,2],order:true},
{title:'Meategiaren ibilbidea',prompt:'Meategi bat ustiatzen hasi dira eta portu bat garatu dute. Lotu jarduera, bitartekoa eta ondorio ekonomikoa.',choices:['Kapitalismoaren garapena','Bertako industria babestea','Meategien ustiapena','Garraio-azpiegiturak'],answer:[2,3,0],order:true},
{title:'Lanaren eta kapitalaren lotura',prompt:'Koloniako ekoizpena bertako eskulan merkean eta plantazioen ustiapenean oinarritzen da. Hautatu sistema azaltzen duten hiru elementuak.',choices:['Eskulan merkea','Plantazioen ustiapena','Tokiko industria garatzeko interesa','Kapitalismoaren garapena'],answer:[0,1,3]},
{title:'Lurraren bi aurpegiak',prompt:'Lurra tokiko biztanleei kendu eta plantazioak ustiatzeko erabili da. Hautatu egoerarekin bat datozen bi ondorioak.',choices:['Tokiko biztanleek lurrak galdu zituzten','Bertako industriak garatzeko interesa handitu zen','Plantazioen ustiapena indartu zen','Tokiko biztanleek baliabideen kontrola berreskuratu zuten'],answer:[0,2]},
{title:'Eskulanaren prezioa',prompt:'Museoko cartela batek langile indigenen egoera eta sistema ekonomikoaren emaitza azaldu behar ditu. Hautatu bi baieztapen bateragarriak.',choices:['Indigenak eskulan merke bihurtu ziren','Kapitalismoaren garapena ahalbidetu zen','Tokiko industria izan zen lehentasuna','Eskulan merkea desagertu zen'],answer:[0,1]},
{title:'Portua ez da fabrika',prompt:'Portu berria eraikitzeak ez du berez esan nahi tokiko industria sustatu zenik. Hautatu apunteek bereizten dituzten bi ezaugarriak.',choices:['Bertako industriak garatzeko interesik eza','Garraio-azpiegituren garapena','Plantazioen ustiapena amaitzea','Bertako industria lehentasun bihurtzea'],answer:[0,1]},
{title:'Museoko lehen baieztapena',prompt:'«Portuak garatu zirenez, bertako industria garatzea izan zen inperialismoaren lehentasuna». Hautatu zuzenketa eta hura babesten duen beste ondorio bat.',choices:['Bertako industriak garatzeko interesik ez zegoen','Plantazioak eta meategiak ustiatu zituzten','Tokiko industria zen helburu nagusia','Garraio-azpiegiturak ez ziren garatu'],answer:[0,1]},
{title:'Museoko bigarren baieztapena',prompt:'«Kolonialismoak tokiko biztanleen lurrak eta lan-baldintzak babestu zituen». Hautatu baieztapena gezurtatzen duten bi datu.',choices:['Indigenak eskulan merke bihurtu ziren','Lurrak tokiko biztanleei kendu zizkieten','Tokiko industriak lehentasuna izan zuen','Tokiko biztanleen lurrak babestu zituzten'],answer:[0,1]},
{title:'Museoko azken baieztapena',prompt:'«Inperialismoak kapitalismoaren garapena eragotzi eta garraio-azpiegiturak baztertu zituen». Hautatu bi zuzenketak.',choices:['Kapitalismoaren garapena ahalbidetu zuen','Garraio-azpiegiturak garatu ziren','Meategiak ustiatzeari utzi zioten','Kapitalismoaren garapena eragotzi zuen'],answer:[0,1]}
];
const progressKey='m4-balantza-progress-v1';
function readProgress(){try{return JSON.parse(sessionStorage.getItem(progressKey)||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<9)}catch{return []}}
const requestedPhase=Number(new URLSearchParams(location.search).get('phase'));
const activePhase=[2,3].includes(requestedPhase)?requestedPhase:1;
let done=new Set(readProgress()),current=(activePhase-1)*3,selected=[],passed=false,authenticated=false,localUrl=null;
const unfinished=tasks.findIndex((_,i)=>Math.floor(i/3)===activePhase-1&&!done.has(i));
if(unfinished>=0)current=unfinished;
function phaseComplete(phase){return [0,1,2].every(i=>done.has((phase-1)*3+i))}
function navigatePhase(phase){saveProgress();const url=new URL(location.href);url.searchParams.set('phase',String(phase));url.searchParams.set('preview','1');url.searchParams.set('v','14');location.href=url.href}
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
$('phase2-cabinet').hidden=activePhase===1;$('phase3-controls').hidden=activePhase!==3;if(activePhase===3)$('art').alt='Museoko erakusketa · III. fasea · Museoko gezurrak';
if(activePhase===2)$('art').alt='Museoko erakusketa · II. fasea · Balantza desorekatua';
function saveProgress(){try{sessionStorage.setItem(progressKey,JSON.stringify([...done]))}catch{}}
function phaseTwo(){if(activePhase===2)return;if(!phaseComplete(1)){const i=tasks.findIndex((_,k)=>k<3&&!done.has(k));openTask(i<0?0:i);return}navigatePhase(2)}
const names=activePhase!==1?displayObjects.map(o=>o.name):['Kotoia','Mineralak','Kakaoa','Kafea','Zura','Espeziak','Bolia'];

/* Every resource represents one symbolic weight unit, not a historical quantity. */
// Coordinates measured on the original image at 820 × 615, not on a generic diagram.
const normalise=([x,y,w,h])=>({x:x/820*100,y:y/615*100,w:w/820*100,h:h/615*100});
const resourceSlots=(activePhase===3?displayObjects.map((_,i)=>[87+i*111.5,376,111.5,92]):activePhase===2?displayObjects.map((_,i)=>[87+i*111.5,376,111.5,92]):[[93,378,90,90],[187,378,94,90],[283,378,93,90],[378,378,90,90],[470,378,95,90],[568,378,94,90],[663,378,92,90]]).map(normalise);
const spriteSlots=[[99,389,82,59],[199,389,80,59],[290,389,84,59],[385,387,79,61],[476,390,85,58],[574,385,83,63],[665,387,83,60]].map(normalise);
let placement=names.map(()=>null),picked=null,drag=null,settling=null;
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
function syncSelection(){
 document.querySelectorAll('[data-resource]').forEach(el=>{const i=Number(el.dataset.resource);el.setAttribute('aria-pressed',String(picked===i));if(el.classList.contains('resource')){el.classList.toggle('on-scale',placement[i]!==null);el.setAttribute('aria-label',names[i]+(placement[i]?' · '+sideNames[placement[i]]+' · itzultzeko hautatu':' · arrastatu edo hautatu'))}});
 Object.values(panEls).forEach(el=>el.classList.toggle('drop-ready',picked!==null));
}
let balanceRestTimer=0;
const balanceGeometry={width:820,height:615,pivotX:411.5,pivotY:124,left:{x:280,y:136,panX:281.5,panY:279},right:{x:543,y:137,panX:542.5,panY:279}};
function panDisplacement(side,angle){
 const g=balanceGeometry,p=g[side],r=angle*Math.PI/180,x=p.x-g.pivotX,y=p.y-g.pivotY;
 return {dx:x*(Math.cos(r)-1)-y*Math.sin(r),dy:x*Math.sin(r)+y*(Math.cos(r)-1)}
}
function renderBalance(){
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
 syncSelection();if(activePhase===3)syncPhase3();
}
function place(i,side){if(!authenticated||!Number.isInteger(i)||i<0||i>=names.length||![null,'left','right'].includes(side))return;if(activePhase===3){phase3Verdict=null;$('phase3-feedback').textContent=''}placement[i]=side;picked=null;settling=side?i:null;renderBalance();settling=null}
function resetBalance(){if(activePhase===3){phase3Verdict=null;$('phase3-feedback').textContent=''}placement=names.map(()=>null);picked=null;cancelDrag();renderBalance()}
function activateResource(i,fromSource){if(!authenticated)return;if(fromSource&&placement[i]!==null&&picked===i)place(i,null);else selectResource(i)}
function wireResource(el,i,fromSource){
 el.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)activateResource(i,fromSource)});
 el.addEventListener('pointerdown',e=>{if(!authenticated||!e.isPrimary||e.button!==0||drag)return;e.stopPropagation();drag={i,fromSource,id:e.pointerId,x:e.clientX,y:e.clientY,ghost:null,el};try{el.setPointerCapture(e.pointerId)}catch{}});
}
function cancelDrag(){if(!drag)return;const d=drag;drag=null;d.ghost?.remove();d.el.classList.remove('is-dragging');Object.values(panEls).forEach(p=>p.classList.remove('drag-over'));try{if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)}catch{}}
document.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){const ghost=document.createElement('div');ghost.className='scale-ghost';crop(ghost,drag.i);const rect=drag.el.getBoundingClientRect(),size=Math.max(44,Math.min(100,rect.width,rect.height));ghost.style.width=size+'px';ghost.style.height=size+'px';document.body.append(ghost);drag.ghost=ghost;drag.el.classList.add('is-dragging');selectResource(drag.i)}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.scale-pan');Object.values(panEls).forEach(p=>p.classList.toggle('drag-over',p===target));if(e.cancelable)e.preventDefault()}},{passive:false});
document.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,target=document.elementFromPoint(e.clientX,e.clientY);cancelDrag();if(!d.ghost){activateResource(d.i,d.fromSource);return}const pan=target?.closest('.scale-pan'),source=target?.closest('.hotspot.resource');if(pan)place(d.i,pan.dataset.side);else if(source)place(d.i,null);else{const rect=$('stage').getBoundingClientRect();if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top+rect.height*.59&&e.clientY<=rect.top+rect.height*.79)place(d.i,null)}});
document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('challenge').open){picked=null;cancelDrag();syncSelection()}if((e.key==='Delete'||e.key==='Backspace')&&picked!==null&&!$('challenge').open){e.preventDefault();place(picked,null)}});
for(const side of ['left','right'])panEls[side].querySelector('.pan-target').addEventListener('click',()=>{if(picked!==null)place(picked,side)});
$('scale-reset').onclick=()=>{if(authenticated)resetBalance()};

function makeHotspots(){const el=$('hotspots');el.replaceChildren();const add=(label,x,y,w,h,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.className='hotspot '+cls;b.setAttribute('aria-label',label);b.title=label;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});b.onclick=fn;el.append(b)};
 names.forEach((n,i)=>{const r=resourceSlots[i];add(n,r.x,r.y,r.w,r.h,null,'resource');const b=el.lastElementChild;b.dataset.resource=i;
 if(activePhase!==1){const item=displayObjects[i];b.classList.add('phase2-resource');const photo=document.createElement('img');photo.src=sprites[i]||item.src;photo.alt='';photo.draggable=false;const label=document.createElement('span');label.className='phase2-label';const title=document.createElement('strong');const desc=document.createElement('small');
 if(activePhase===3){
 const titles=['Prentsa\nzentsuratua','Propaganda\nofiziala','Kontratu\nkoloniala','Langile baten\ntestigantza','Merkataritza-\nestatistikak','Eskuliburu\neskolarra'];
 const notes=['benetako arazoak\nezkutatzen ditu','kolonialismoa\njustifikatzeko','lan-baldintza\nezberdinak','bertakoen\nesperientzia','aberastasunaren\nbanaketa','gezurrak eta\nzuzenketak'];
 title.textContent=titles[i];desc.textContent=notes[i];
 }else{title.textContent=item.name;desc.textContent='('+item.detail+')'}label.append(title,desc);b.append(photo,label)}
 wireResource(b,i,true)});
 phases.forEach((p,i)=>{
 const phase=i+1,finished=phaseComplete(phase),isCurrent=activePhase===phase;
 add(p,80.7,15.5+i*12.7,18.6,11,()=>{if(phase===activePhase){const n=tasks.findIndex((_,k)=>Math.floor(k/3)===i&&!done.has(k));openTask(n<0?i*3:n)}else if(phase===2&&activePhase===1){phaseTwo()}else if(phase===3&&!phaseComplete(2)){if(activePhase===1)phaseTwo();else openTask(tasks.findIndex((_,k)=>k>=3&&k<6&&!done.has(k)))}else navigatePhase(phase)},'phase-choice'+(finished?' done':'')+(isCurrent?' current':''));
 const b=el.lastElementChild;if(isCurrent)b.setAttribute('aria-current','step');
 if(finished){const mark=document.createElement('span');mark.className='phase-completion-mark';mark.textContent='✓';mark.setAttribute('aria-hidden','true');b.append(mark)}
 });
}
function update(){ $('progress').textContent=done.size+' / '+tasks.length;makeHotspots();renderBalance(); }
function openTask(i){if(!authenticated)return;if(activePhase===3){choosePhase3(Math.max(0,Math.min(2,i-6)));return}current=Math.max(0,Math.min(tasks.length-1,i));selected=[];passed=false;const t=tasks[current];$('phase-name').textContent=(Math.floor(current/3)+1)+'. FASEA · '+phases[Math.floor(current/3)]+' · '+(current+1)+'/9';$('task-title').textContent=t.title;$('instruction').textContent=t.order?'Hautatu hiru elementu, hurrenkera logikoan.':'Hautatu '+t.answer.length+' erantzun zuzen.';$('prompt').textContent=t.prompt;$('feedback').textContent='';$('feedback').className='';$('next').hidden=true;$('clear').disabled=false;draw();update();if(!$('challenge').open)$('challenge').showModal();}
function draw(){const t=tasks[current];$('choices').replaceChildren();t.choices.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed',String(selected.includes(i)));b.disabled=passed;b.onclick=()=>{if(selected.includes(i))selected=selected.filter(j=>j!==i);else if(selected.length<t.answer.length)selected.push(i);draw()};$('choices').append(b)});$('selection').textContent=selected.map(i=>t.choices[i]).join(t.order?' → ':' · ');$('check').disabled=passed||selected.length!==t.answer.length;}
function check(){if(passed)return;const t=tasks[current],valid=t.order?selected.join(',')===t.answer.join(','):selected.slice().sort().join(',')===t.answer.slice().sort().join(',');$('feedback').className=valid?'ok':'bad';$('feedback').textContent=valid?'✓ Erronka gaindituta.':'Ez da zuzena. Berrikusi apunteak eta saiatu berriro.';if(!valid)return;passed=true;done.add(current);saveProgress();$('clear').disabled=true;$('next').hidden=false;$('next').textContent=done.size===tasks.length?'Amaitu ✓':phaseComplete(activePhase)&&activePhase<3?(activePhase===1?'II. fasera →':'III. fasera →'):'Jarraitu →';draw();update();}
function next(){
 if(done.size===tasks.length){$('challenge').close();$('progress').textContent='9 / 9 · Ariketa gaindituta ✓';return}
 if(activePhase<3&&phaseComplete(activePhase)){navigatePhase(activePhase+1);return}
 const i=tasks.findIndex((_,k)=>Math.floor(k/3)===activePhase-1&&!done.has(k));
 if(i>=0)openTask(i);else $('challenge').close()
}

// Phase III uses the same original display, bronze layers and pointer interaction.
// The exhibit documents are illustrative teaching reconstructions, not archival sources.
function choosePhase3(i){
 if(!authenticated||activePhase!==3||!phase3Claims[i])return;
 current=6+i;phase3Verdict=null;placement.fill(null);picked=null;cancelDrag();
 $('phase3-feedback').textContent='';renderBalance();
}
function syncPhase3(){
 const idx=current-6,claim=phase3Claims[idx]||phase3Claims[0],evidence=placedEvidence(placement);
 $('phase3-claim-text').textContent=claim.text;
 $('phase3-evidence-detail').textContent=evidence.length===0?'Arrastatu froga egoki bat edo gehiago edozein plateretara.':evidence.map(i=>phase3Objects[i].name+': '+phase3Objects[i].explanation).join(' · ');
 for(const b of $('phase3-choices').querySelectorAll('button')){
  const i=Number(b.dataset.claim);b.setAttribute('aria-pressed',String(i===idx));b.textContent=(done.has(i+6)?'✓ ':'')+(i+1)
 }
 $('phase3-true').setAttribute('aria-pressed',String(phase3Verdict===true));
 $('phase3-false').setAttribute('aria-pressed',String(phase3Verdict===false));
 $('phase3-check').disabled=evidence.length===0||phase3Verdict===null||done.has(current);
 $('phase3-next').hidden=!done.has(current);
 $('phase3-next').textContent=phaseComplete(3)?'Amaitu ✓':'Hurrengoa →';
 $('phase3-progress').textContent=[6,7,8].filter(i=>done.has(i)).length+' / 3';
}
function placedEvidence(positions){return positions.map((side,i)=>side==='left'||side==='right'?i:-1).filter(i=>i>=0)}
function evaluateEvidence(claim,evidence,verdict){return evidence.length>0&&evidence.every(i=>claim.evidence.includes(i))&&verdict===claim.truth}
function checkPhase3(){
 if(!authenticated||activePhase!==3||done.has(current))return;
 const claim=phase3Claims[current-6],evidence=placedEvidence(placement);
 if(evidence.length===0||phase3Verdict===null)return;
 const valid=evaluateEvidence(claim,evidence,phase3Verdict);
 $('phase3-feedback').textContent=valid?'✓ '+claim.explanation:phase3Verdict!==claim.truth?'Berrikusi baieztapena: egiazkoa ala gezurra?':'Hautatutako froga guztiek baieztapenarekin lotura zuzena izan behar dute. Berrikusi dokumentuak.';
 $('phase3-feedback').className=valid?'correct':'incorrect';
 if(valid){done.add(current);saveProgress();update()}else syncPhase3();
}
if(activePhase===3){
 phase3Claims.forEach((claim,i)=>{const b=document.createElement('button');b.type='button';b.dataset.claim=i;b.title=claim.text;b.setAttribute('aria-label',(i+1)+'. '+claim.text);b.onclick=()=>choosePhase3(i);$('phase3-choices').append(b)});
 $('phase3-true').onclick=()=>{if(authenticated){phase3Verdict=true;syncPhase3()}};
 $('phase3-false').onclick=()=>{if(authenticated){phase3Verdict=false;syncPhase3()}};
 $('phase3-check').onclick=checkPhase3;
 $('phase3-next').onclick=()=>{if(!authenticated)return;const i=phase3Claims.findIndex((_,k)=>!done.has(k+6));if(i>=0)choosePhase3(i);else $('phase3-feedback').textContent=done.size===9?'✓ Ariketa osoa gaindituta!':'✓ III. fasea gaindituta! Aurreko faseak osatu.'};
}

function assetState(){const ok=$('art').complete&&$('art').naturalWidth>0;$('missing').hidden=ok;$('stage').hidden=!ok;if(ok){prepareSprites();renderBalance()}}
$('art').addEventListener('load',assetState);$('art').addEventListener('error',assetState);$('local-art').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f);$('art').src=localUrl});
$('start').onclick=()=>openTask(current);$('reset').onclick=()=>{done.clear();saveProgress();if(activePhase!==1){navigatePhase(1);return}current=0;resetBalance();update();openTask(0)};$('close').onclick=()=>$('challenge').close();$('check').onclick=check;$('next').onclick=next;$('clear').onclick=()=>{selected=[];draw();$('feedback').textContent=''};
function deny(){cancelDrag();authenticated=false;if($('challenge').open)$('challenge').close();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Irakaslearen saioa behar da. ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';$('gate').append(a)}
async function init(){try{if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('Preview only');const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('Session');const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();if(pe||profile?.role!=='teacher')throw Error('Role');authenticated=true;db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')deny()});$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;assetState();update()}catch{deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});