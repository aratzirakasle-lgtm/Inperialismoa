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
let current=0,done=new Set(),selected=[],passed=false,authenticated=false,localUrl=null;
const names=['Kotoia','Mineralak','Kakaoa','Kafea','Zura','Espeziak','Bolia'];

/* Every resource represents one symbolic weight unit, not a historical quantity. */
// Coordinates measured on the original image at 820 × 615, not on a generic diagram.
const normalise=([x,y,w,h])=>({x:x/820*100,y:y/615*100,w:w/820*100,h:h/615*100});
const resourceSlots=[[93,378,90,90],[187,378,94,90],[283,378,93,90],[378,378,90,90],[470,378,95,90],[568,378,94,90],[663,378,92,90]].map(normalise);
const spriteSlots=[[99,389,82,59],[199,389,80,59],[290,389,84,59],[385,387,79,61],[476,390,85,58],[574,385,83,63],[665,387,83,60]].map(normalise);
let placement=names.map(()=>null),picked=null,drag=null,settling=null;
const sideNames={left:'Metropolia',right:'Kolonia'};
const panEls={left:$('pan-left'),right:$('pan-right')};
function totals(){return {left:placement.filter(s=>s==='left').length,right:placement.filter(s=>s==='right').length}}
let spriteSource='',sprites=[];
function makeSprite(art,r){
 const w=192,h=Math.max(80,Math.round(w*r.h*art.naturalHeight/(r.w*art.naturalWidth))),canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
 ctx.drawImage(art,art.naturalWidth*r.x/100,art.naturalHeight*r.y/100,art.naturalWidth*r.w/100,art.naturalHeight*r.h/100,0,0,w,h);
 const image=ctx.getImageData(0,0,w,h),d=image.data,n=w*h,bins=new Map(),edge=[];
 for(let x=0;x<w;x+=8)edge.push(x,(h-1)*w+x);
 for(let y=0;y<h;y+=8)edge.push(y*w,y*w+w-1);
 for(const p of edge){const k=p*4,a=d[k],b=d[k+1],c=d[k+2],key=(a>>4)*256+(b>>4)*16+(c>>4),q=bins.get(key)||[0,0,0,0];q[0]+=a;q[1]+=b;q[2]+=c;q[3]++;bins.set(key,q)}
 const palette=[...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,12).map(q=>q.slice(0,3).map(v=>v/q[3]));
 const bg=new Uint8Array(n),queue=new Int32Array(n);let first=0,last=0;
 function push(p){if(bg[p])return;const k=p*4;if(d[k+3]<16||palette.some(c=>(d[k]-c[0])**2+(d[k+1]-c[1])**2+(d[k+2]-c[2])**2<38**2)){bg[p]=1;queue[last++]=p}}
 for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
 while(first<last){const p=queue[first++],x=p%w,y=Math.floor(p/w);if(x)push(p-1);if(x<w-1)push(p+1);if(y)push(p-w);if(y<h-1)push(p+w)}
 const usable=last>n*.08&&last<n*.89;let left=w,right=-1,top=h,bottom=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,k=p*4;let a=d[k+3];if(usable){if(bg[p])a=0;else a*=1-.13*((x>0&&bg[p-1]?1:0)+(x<w-1&&bg[p+1]?1:0)+(y>0&&bg[p-w]?1:0)+(y<h-1&&bg[p+w]?1:0))}else{const radius=Math.hypot((x-w/2)/(w*.58),(y-h/2)/(h*.58));a*=Math.max(0,Math.min(1,(1-radius)*5))}a*=Math.min(1,Math.min(x,w-1-x,y,h-1-y)/5);d[k+3]=Math.round(a);if(a>32){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}}
 if(right<left||bottom<top)return null;ctx.putImageData(image,0,0);
 const out=document.createElement('canvas');out.width=right-left+5;out.height=bottom-top+5;out.getContext('2d').drawImage(canvas,left,top,right-left+1,bottom-top+1,2,2,right-left+1,bottom-top+1);return out.toDataURL('image/png')
}
// Kakaoa: hand-traced silhouette of the two original cacao pods.
 // The red/brown husks resemble the tray background, so automatic colour removal
 // incorrectly makes them translucent. Clip geometry only; keep every interior pixel opaque.
function makeCacaoSprite(art){
 const canvas=document.createElement('canvas'),x=289,y=391,w=82,h=56;
 const sx=art.naturalWidth/820,sy=art.naturalHeight/615;
 canvas.width=Math.ceil(w*sx);canvas.height=Math.ceil(h*sy);
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 ctx.scale(canvas.width/w,canvas.height/h);ctx.translate(-x,-y);
 ctx.beginPath();
 // Whole pod, diagonal behind the opened pod.
 ctx.moveTo(292,435);
 ctx.bezierCurveTo(295,422,304,414,314,406);
 ctx.bezierCurveTo(325,396,338,392,346,395);
 ctx.bezierCurveTo(350,396,352,398,349,402);
 ctx.bezierCurveTo(345,410,336,418,326,425);
 ctx.bezierCurveTo(314,432,302,435,292,435);ctx.closePath();
 // Open pod, including its rim, dark interior and all cacao beans.
 ctx.moveTo(319,434);
 ctx.bezierCurveTo(325,423,340,415,350,412);
 ctx.bezierCurveTo(359,410,365,411,367,416);
 ctx.bezierCurveTo(371,426,360,438,346,443);
 ctx.bezierCurveTo(333,448,322,445,319,440);
 ctx.bezierCurveTo(318,438,318,436,319,434);ctx.closePath();
 ctx.clip();ctx.drawImage(art,0,0,820,615);
 return canvas.toDataURL('image/png');
}
function prepareSprites(){const art=$('art'),key=art.currentSrc||art.src;if(!art.naturalWidth||key===spriteSource)return;sprites=spriteSlots.map((r,i)=>{try{return names[i]==='Kakaoa'?makeCacaoSprite(art):makeSprite(art,r)}catch{return null}});spriteSource=key}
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
 syncSelection();
}
function place(i,side){if(!authenticated||!Number.isInteger(i)||i<0||i>=names.length||![null,'left','right'].includes(side))return;placement[i]=side;picked=null;settling=side?i:null;renderBalance();settling=null}
function resetBalance(){placement=names.map(()=>null);picked=null;cancelDrag();renderBalance()}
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
 names.forEach((n,i)=>{const r=resourceSlots[i];add(n,r.x,r.y,r.w,r.h,null,'resource');const b=el.lastElementChild;b.dataset.resource=i;wireResource(b,i,true)});
 phases.forEach((p,i)=>add(p,80.7,15.5+i*12.7,18.6,11,()=>openTask(tasks.findIndex((_,j)=>Math.floor(j/3)===i&&!done.has(j))<0?i*3:tasks.findIndex((_,j)=>Math.floor(j/3)===i&&!done.has(j))),[0,1,2].every(j=>done.has(i*3+j))?'done':Math.floor(current/3)===i?'current':''));
}
function update(){ $('progress').textContent=done.size+' / '+tasks.length;makeHotspots();renderBalance(); }
function openTask(i){if(!authenticated)return;current=Math.max(0,Math.min(tasks.length-1,i));selected=[];passed=false;const t=tasks[current];$('phase-name').textContent=(Math.floor(current/3)+1)+'. FASEA · '+phases[Math.floor(current/3)]+' · '+(current+1)+'/9';$('task-title').textContent=t.title;$('instruction').textContent=t.order?'Hautatu hiru elementu, hurrenkera logikoan.':'Hautatu '+t.answer.length+' erantzun zuzen.';$('prompt').textContent=t.prompt;$('feedback').textContent='';$('feedback').className='';$('next').hidden=true;$('clear').disabled=false;draw();update();if(!$('challenge').open)$('challenge').showModal();}
function draw(){const t=tasks[current];$('choices').replaceChildren();t.choices.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.setAttribute('aria-pressed',String(selected.includes(i)));b.disabled=passed;b.onclick=()=>{if(selected.includes(i))selected=selected.filter(j=>j!==i);else if(selected.length<t.answer.length)selected.push(i);draw()};$('choices').append(b)});$('selection').textContent=selected.map(i=>t.choices[i]).join(t.order?' → ':' · ');$('check').disabled=passed||selected.length!==t.answer.length;}
function check(){if(passed)return;const t=tasks[current],valid=t.order?selected.join(',')===t.answer.join(','):selected.slice().sort().join(',')===t.answer.slice().sort().join(',');$('feedback').className=valid?'ok':'bad';$('feedback').textContent=valid?'✓ Erronka gaindituta.':'Ez da zuzena. Berrikusi apunteak eta saiatu berriro.';if(!valid)return;passed=true;done.add(current);$('clear').disabled=true;$('next').hidden=false;$('next').textContent=done.size===tasks.length?'Amaitu ✓':'Jarraitu →';draw();update();}
function next(){if(done.size===tasks.length){$('challenge').close();$('progress').textContent='9 / 9 · Ariketa gaindituta ✓';return}const i=tasks.findIndex((_,j)=>j>current&&!done.has(j));openTask(i<0?tasks.findIndex((_,j)=>!done.has(j)):i)}
function assetState(){const ok=$('art').complete&&$('art').naturalWidth>0;$('missing').hidden=ok;$('stage').hidden=!ok;if(ok){prepareSprites();renderBalance()}}
$('art').addEventListener('load',assetState);$('art').addEventListener('error',assetState);$('local-art').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f);$('art').src=localUrl});
$('start').onclick=()=>openTask(current);$('reset').onclick=()=>{done.clear();current=0;resetBalance();update();openTask(0)};$('close').onclick=()=>$('challenge').close();$('check').onclick=check;$('next').onclick=next;$('clear').onclick=()=>{selected=[];draw();$('feedback').textContent=''};
function deny(){cancelDrag();authenticated=false;if($('challenge').open)$('challenge').close();$('room').hidden=true;$('room').inert=true;$('gate').hidden=false;$('gate').textContent='Irakaslearen saioa behar da. ';const a=document.createElement('a');a.href='./index.html?teacherpanel=1';a.textContent='Museora itzuli';$('gate').append(a)}
async function init(){try{if(new URLSearchParams(location.search).get('preview')!=='1'||!window.supabase)throw Error('Preview only');const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data:{user},error}=await db.auth.getUser();if(error||!user)throw Error('Session');const {data:profile,error:pe}=await db.from('profiles').select('role').eq('id',user.id).single();if(pe||profile?.role!=='teacher')throw Error('Role');authenticated=true;db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')deny()});$('gate').hidden=true;$('room').hidden=false;$('room').inert=false;assetState();update()}catch{deny()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});