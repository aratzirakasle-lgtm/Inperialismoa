// The six PNG bodies are the exact uploaded originals. Match the supplied
// canvas composition, reusing only the header of exercise 2.1.
const $=id=>document.getElementById(id);
const view=$('reference-view'),stage=$('stage'),canvas=$('reference-canvas'),ctx=canvas.getContext('2d');
const W=1672,H=754,HH=Math.round(W*941/1672*.135);
const titles=['Sarrera · Bi fronte, gerra bakarra','Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen partea','Ariketa osatuta!','Egunkaria (2.2)'];
const alt=['Jean geltokian, telegrama eta ariketaren sarrera','Europako mapa, bi fronteak eta kokapen-kartelak','Gertaeren eta ondorioen kartelak','Jeanen partea eta hiru aukerak','Ariketa osatuta izateko erreferentzia-irudia','Jeanen egunkaria, ilustrazioak eta testua'];
const load=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url});
const header=load('./assets/ww1-m2-e1-01.png');
const bodies=titles.map((_,i)=>load('./assets/ww1-m2-e2-0'+(i+1)+'.png'));
// Catch preloading failures immediately; the active page reports the error.
for(const p of [header,...bodies])p.catch(()=>{});
let page=0,revision=0;
function headerPaint(image){
 ctx.drawImage(image,0,0,image.width,image.width*941/1672*.135,0,0,W,HH);
 const x=W*.382,y=HH*.38,w=W*.401,h=HH*.60;
 const bg=ctx.createLinearGradient(0,y,0,y+h);bg.addColorStop(0,'#84241d');bg.addColorStop(1,'#7a201b');ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);
 const pad=W*.011,r=W*.033/2;
 for(let i=0;i<6;i++){
  const cx=x+pad+r+i*(w-2*pad-2*r)/5,cy=y+h/2;
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=i===1?'#a76714':'#34251d';
  if(i===1){ctx.shadowColor='#ffb82e';ctx.shadowBlur=W*.007}
  ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=i===1?'#ffe8a0':'#bb9d6f';ctx.lineWidth=W*.0013;ctx.stroke();
  ctx.fillStyle=i===1?'#fff4ce':'#ddc8a7';ctx.font='bold '+(W*.019)+'px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),cx,cy+1);ctx.restore();
 }
}
async function render(){
 const current=++revision,idx=page;
 const status=$('reference-status'),action=$('reference-image-action');
 canvas.setAttribute('aria-label',titles[idx]+' · '+alt[idx]);
 $('reference-count').textContent=(idx+1)+' / 6';
 $('reference-back').textContent=idx?'← Atzera':'← 1. ariketa';
 $('reference-next').textContent=idx===0?'Hasi ariketa →':idx===5?'Ariketa interaktiboa →':idx===4?'Jarraitu →':'Hurrengoa →';
 action.hidden=true;status.hidden=true;ctx.fillStyle='#35291d';ctx.fillRect(0,0,W,H);
 try{
  const [head,body]=await Promise.all([header,bodies[idx]]);
  if(current!==revision)return;
  ctx.drawImage(body,0,HH,W,H-HH);headerPaint(head);
  // Only the two navigation buttons illustrated in the PNG are clickable.
  if(idx===0||idx===4){
   const bounds=idx===0?[395/766,244/284,197/766,38/284]:[362/766,214/291,206/766,47/291];
   const [x,y,w,h]=bounds;action.style.setProperty('--left',x*100+'%');action.style.setProperty('--top',(HH+y*(H-HH))/H*100+'%');action.style.setProperty('--width',w*100+'%');action.style.setProperty('--height',h*(H-HH)/H*100+'%');
   action.setAttribute('aria-label',idx===0?'Hasi ariketa':'Jarraitu');action.hidden=false;
  }
 }catch{
  if(current!==revision)return;
  status.textContent='Ezin izan da irudia kargatu. Ariketa interaktiboa erabil dezakezu.';status.hidden=false;
 }
}
function setMode(reference){
 view.hidden=!reference;stage.hidden=reference;
 if(reference){render();$('reference-next').focus({preventScroll:true})}
 else $('reference-open').focus({preventScroll:true});
}
function send(action){
 if(parent!==window)parent.postMessage({type:'ww1-m2-e2',action},location.origin);
 else location.assign(action==='back'?'./fronterako-bidean.html':'./index.html#teacherpreviewworlds');
}
function forward(){if(page<5){page++;render()}else setMode(false)}
$('reference-next').addEventListener('click',forward);
$('reference-image-action').addEventListener('click',forward);
$('reference-back').addEventListener('click',()=>{if(page){page--;render()}else send('back')});
$('reference-exit').addEventListener('click',()=>send('exit'));
$('reference-play').addEventListener('click',()=>setMode(false));
$('reference-open').addEventListener('click',()=>setMode(true));
// Show the exact reference first. It does not award completion or modify
// student answers; the existing interactive exercise remains available.
setMode(true);
