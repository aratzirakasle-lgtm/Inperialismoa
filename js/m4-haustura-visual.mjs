import {showReview,clearReview,wrongIndexes} from './m4-feedback.mjs?v=1';
import {CAUSE,CASES} from './m4-mugen-logic.mjs?v=2';
// Phase II: approved original artwork with accessible, live controls.
export const PHASE_TWO_ASSET='./assets/m4-e4-hausturaren-aztarnak-original.png';
const W=1648,H=928;
const cards=[
 ['forced','Muga berriek komunitate batzuk zatitu eta beste batzuk administrazio berean batu zituzten.',[385,192,296,187]],
 ['rail','Baliabideak ustiatzeko trenbideak eta portuak eraiki zituzten.',[696,192,297,187]],
 ['border','Potentziek aurreko gizarte-egiturak kontuan hartu gabe ezarri zituzten mugak.',[1003,192,302,187]],
 ['language','Europako hizkuntzak eta erlijioak hedatu zituzten kolonietan.',[380,392,301,191]],
 ['risk','Haustura horiek komunitateen arteko gatazkak sor edo larriagotu zitzaketen.',[696,392,301,191]],
 ['peace','Muga berriek komunitateen arteko gatazkak konpondu zituzten.',[1006,392,303,191]]
];
const cases=['Ruanda','Liberia','Aljeria','India'];
const slots=[[427,691,280,113],[778,691,280,113],[1126,691,279,113]];
// Exact original gold nameplates: redraw over the photo, never over the drop target.
const slotPlates=[[470,664,195,45],[820,664,200,45],[1167,664,200,45]];
const mem=new WeakMap();
function model(s){if(!mem.has(s))mem.set(s,{chosen:new Set(s.phaseTwoSelection||s.cause),chain:Array.isArray(s.phaseTwoSlots)?[...s.phaseTwoSlots]:[s.cause[0]||null,s.cause[1]||null,s.cause[2]||null],focus:null,message:'',kind:''});return mem.get(s)}
function sync(s,m){s.cause=m.chain.filter(Boolean);s.phaseTwoSelection=[...m.chosen];s.phaseTwoSlots=[...m.chain]}
function node(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function place(n,[x,y,w,h]){Object.assign(n.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});return n}
function crop(n,asset,[x,y,w,h]){Object.assign(n.style,{backgroundImage:'url("'+asset+'")',backgroundSize:W/w*100+'% '+H/h*100+'%',backgroundPosition:x/(W-w)*100+'% '+y/(H-h)*100+'%'});return n}
function photoRect([x,y,w,h]){return [x+12,y+10,w-80,110]}
function photo(asset,box){const r=photoRect(box);const p=crop(node('span','p2-photo'),asset,r);p.style.aspectRatio=r[2]+'/'+r[3];p.setAttribute('aria-hidden','true');return p}
// Compute an aspect-preserving cover crop within the photograph, not the entire atlas.
function coverRect([x,y,w,h],ratio){
 const cw=Math.min(w,h*ratio),ch=Math.min(h,w/ratio);
 return [x+(w-cw)/2,y+(h-ch)/2,cw,ch];
}
function slotPhoto(asset,box,slot){
 const p=crop(node('span','p2-photo'),asset,coverRect(photoRect(box),slot[2]/slot[3]));
 p.setAttribute('aria-hidden','true');return p;
}
function dragPhoto(e,id,p){e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';if(p?.clientWidth)e.dataTransfer.setDragImage(p,Math.round(p.clientWidth/2),Math.round(p.clientHeight/2))}
// Erase only the ink in the original instruction area; keep the surrounding parchment.
function cleanInk(artwork,box){
 if(!artwork?.naturalWidth)return null;
 const [x,y,w,h]=box,cv=node('canvas','p2-clean-ink');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
 ctx.drawImage(artwork,x*artwork.naturalWidth/W,y*artwork.naturalHeight/H,w*artwork.naturalWidth/W,h*artwork.naturalHeight/H,0,0,w,h);
 const d=ctx.getImageData(0,0,w,h),src=new Uint8ClampedArray(d.data),mask=new Uint8Array(w*h),wide=new Uint8Array(w*h);
 for(let i=0;i<mask.length;i++){const k=i*4;mask[i]=(.299*src[k]+.587*src[k+1]+.114*src[k+2])<158?1:0}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let hit=0;for(let dy=-2;dy<=2&&!hit;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<w&&yy>=0&&yy<h&&mask[yy*w+xx]){hit=1;break}}wide[y*w+x]=hit}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!wide[y*w+x])continue;let r=0,g=0,b=0,n=0;for(let dy=-9;dy<=9;dy+=2)for(let dx=-9;dx<=9;dx+=2){const xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h||wide[yy*w+xx])continue;const k=(yy*w+xx)*4;r+=src[k];g+=src[k+1];b+=src[k+2];n++}const k=(y*w+x)*4;if(n){d.data[k]=r/n;d.data[k+1]=g/n;d.data[k+2]=b/n}else{d.data[k]=237;d.data[k+1]=213;d.data[k+2]=173}}
 ctx.putImageData(d,0,0);cv.setAttribute('aria-hidden','true');return cv;
}
export function renderPhaseTwo(host,s,{redraw,check,notes,go,asset=PHASE_TWO_ASSET,artwork}){
 const m=model(s),done=s.passed[1];
 host.replaceChildren();host.hidden=false;host.className='phase-two-original';
 host.style.backgroundImage='url("'+asset+'")';
 const rerender=(id)=>{sync(s,m);redraw();if(id)document.getElementById(id)?.focus({preventScroll:true})};
 const say=(t,k='')=>{m.message=t;m.kind=k};
 const patch=(box,txt,cls='')=>{const n=place(node('div','p2-patch '+cls,txt),box);host.append(n);return n};
 const button=(id,box,label,action,disabled=false)=>{const b=place(node('button','p2-hot'),box);b.type='button';b.id=id;b.title=label;b.setAttribute('aria-label',label);b.disabled=disabled;b.onclick=action;host.append(b);return b};
 function select(id){if(done)return;if(m.chosen.has(id)){if(m.focus===id){m.chosen.delete(id);m.chain=m.chain.map(x=>x===id?null:x);m.focus=null}else m.focus=id}else{if(m.chosen.size===3){say('Gehienez hiru froga. Kendu bat beste bat hautatzeko.','bad');rerender('p2-card-'+id);return}m.chosen.add(id);m.focus=id}say('');rerender('p2-card-'+id)}
 function put(id,i){if(done||!cards.some(c=>c[0]===id))return;if(!m.chosen.has(id)){if(m.chosen.size===3){say('Kendu froga bat lehenik.','bad');rerender();return}m.chosen.add(id)}const old=m.chain.indexOf(id),displaced=m.chain[i];if(old>=0)m.chain[old]=displaced===id?null:displaced;m.chain[i]=id;m.focus=null;say('');rerender('p2-slot-'+i)}
 const instruction=(box,txt)=>{const n=patch(box,txt,'p2-left p2-ink-integrated');const clean=cleanInk(artwork,box);if(clean)n.prepend(clean);return n};
 instruction([72,334,265,66],'Hautatu muga kolonialek\neragindako haustura azaltzen\nduten hiru frogak.');
 patch([701,133,393,39],'Hautatu haustura azaltzen duten 3 frogak.','p2-top');
 instruction([72,460,265,88],'Arrastatu hautatutako\nargazkiak eta osatu katea:\nkausa → aldaketa → ondorioa.');
 patch([758,611,794,32],'Arrastatu hautatutako hiru argazkiak eta jarri ordenan.','p2-top');
 patch([1102,137,190,30],'Hautatutakoak: '+m.chosen.size+' / 3','p2-count');
 patch([1368,221,264,91],'Aukeratu apunteetan aipatutako bi kasu historikoak.','p2-right');
 for(const [id,t,box] of cards){
   const [x,y,w,h]=box;
   patch([x+9,y+121,w-18,h-128],t,'p2-caption');
   const b=button('p2-card-'+id,box,t,()=>select(id),done);
   b.setAttribute('aria-pressed',String(m.chosen.has(id)));b.draggable=!done;const p=photo(asset,box);const r=photoRect(box);p.classList.add('p2-source-photo');Object.assign(p.style,{left:(r[0]-x)/w*100+'%',top:(r[1]-y)/h*100+'%',width:r[2]/w*100+'%',height:r[3]/h*100+'%'});b.append(p);
   if(m.chosen.has(id)){b.classList.add('p2-selected');b.append(placeWithin(node('span','p2-tick','✓')));if(m.focus===id)b.classList.add('p2-focused')}
   b.ondragstart=e=>{if(!done)dragPhoto(e,id,p)};
 }
 for(let i=0;i<3;i++){
   const id=m.chain[i],b=button('p2-slot-'+i,slots[i],['Kausa','Aldaketa','Ondorioa'][i]+(id?' · '+cards.find(c=>c[0]===id)[1]:''),()=>{if(m.focus){put(m.focus,i)}else if(id){m.chain[i]=null;say('');rerender('p2-slot-'+i)}else{say('Hautatu froga bat eta sakatu hutsunea.');rerender('p2-slot-'+i)}},done);
   if(id){b.classList.add('p2-filled','p2-photo-filled');const p=slotPhoto(asset,cards.find(c=>c[0]===id)[2],slots[i]);b.append(p);b.draggable=!done;b.ondragstart=e=>{if(!done)dragPhoto(e,id,p)}}
   b.ondragover=e=>{if(!done){e.preventDefault();b.classList.add('p2-hover')}};b.ondragleave=()=>b.classList.remove('p2-hover');b.ondrop=e=>{e.preventDefault();put(e.dataTransfer.getData('text/plain'),i)};
   if(id){const plate=place(crop(node('span','p2-slot-plate'),asset,slotPlates[i]),slotPlates[i]);plate.setAttribute('aria-hidden','true');host.append(plate);}
 }
 for(let i=0;i<cases.length;i++){const name=cases[i],y=326+i*56;if(i===1||i===2)patch([1437,y+6,161,34],name,'p2-case-label');const b=button('p2-case-'+i,[1385,y,223,46],name,()=>{const j=s.cases.indexOf(name);if(j>=0)s.cases.splice(j,1);else if(s.cases.length<2)s.cases.push(name);else{say('Bi kasu baino ez hautatu.','bad');rerender('p2-case-'+i);return}say('');rerender('p2-case-'+i)},done);b.setAttribute('aria-pressed',String(s.cases.includes(name)));if(s.cases.includes(name))b.append(node('span','p2-case-tick','✓'))}
 button('p2-clear',[1451,704,131,64],'Ordena garbitu',()=>{m.chain=[null,null,null];m.focus=null;say('');rerender('p2-clear')},done);
 button('p2-notes',[49,855,237,60],'Apunteak ikusi',notes);
 button('p2-back',[693,851,57,59],'I. fasera itzuli',()=>go(1));
 button('p2-forward',[900,850,55,59],'III. fasera joan',()=>go(3),!done);
 const verify=button('p2-check',[1384,852,224,64],done?'Jarraitu':'Egiaztatu',()=>{if(done){go(3);return}if(m.chosen.size!==3||m.chain.some(x=>!x)||s.cases.length!==2){say('Osatu hiru frogak, katea eta bi kasuak.','bad');rerender('p2-check');return}sync(s,m);check();if(s.passed[1])say('Ongi! Hausturaren katea osatu duzu.','good');else say('Berrikusi markatutako frogak eta kasuak.','bad');rerender('p2-check');if(!s.passed[1])showReview([...wrongIndexes(m.chain,CAUSE).map(i=>({label:['Kausa','Aldaketa','Ondorioa'][i],selector:'#p2-slot-'+i})),...s.cases.filter(c=>!CASES.includes(c)).map(c=>({label:c,selector:'#p2-case-'+cases.indexOf(c)}))])});
 if(done){verify.textContent='Jarraitu →';verify.classList.add('p2-next')}
 if(m.message){const n=patch([35,678,284,65],m.message,'p2-feedback '+m.kind);n.setAttribute('role','status')}
}
function placeWithin(n){return n}
