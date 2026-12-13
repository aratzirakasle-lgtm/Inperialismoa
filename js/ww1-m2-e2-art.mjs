// Original artwork remains intact. Crop out baked-in labels and controls;
// render only the photographic illustrations on a higher-density canvas.
// A mild unsharp mask improves perceived edge definition, not source detail.
const cache=new Map(),restored=new Map();
const crops={
 intro:[1,0,0,315,284],complete:[5,0,0,235,291],
 map:[2,8,183,199,80],events:[3,0,162,241,108],
 report:[4,0,184,227,87],diary:[6,31,86,259,173],
 diaryPhotos:[6,615,2,149,285],completePhoto:[5,609,65,123,136],
 fr:[3,282,44,75,41],ru:[3,282,94,75,40],de:[3,283,144,74,40],loss:[3,283,195,74,46]
};
function load(index){
 if(!cache.has(index))cache.set(index,new Promise((resolve,reject)=>{
  const img=new Image();img.decoding='async';img.onload=()=>resolve(img);img.onerror=reject;img.src=new URL('../assets/ww1-m2-e2-0'+index+'.png',import.meta.url).href;
 }));
 return cache.get(index);
}
function sharpen(ctx,w,h){
 const frame=ctx.getImageData(0,0,w,h),src=new Uint8ClampedArray(frame.data),out=frame.data,stride=w*4;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*stride+x*4;
  for(let c=0;c<3;c++){const j=i+c,v=src[j],avg=(src[j-4]+src[j+4]+src[j-stride]+src[j+stride])/4;const d=v-avg;out[j]=v+Math.max(-12,Math.min(12,d*.42));}
 }
 ctx.putImageData(frame,0,0);
}
export function illustration(name,label='',className=''){
 const spec=crops[name];if(!spec)throw Error('Unknown artwork: '+name);
 const [index,x,y,w,h]=spec,figure=document.createElement('figure');
 figure.className='scene-art '+className;figure.style.setProperty('--art-ratio',w+'/'+h);
 const canvas=document.createElement('canvas');canvas.width=w*3;canvas.height=h*3;canvas.style.aspectRatio=w+'/'+h;
 if(label){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label)}else canvas.setAttribute('aria-hidden','true');
 figure.append(canvas);figure.setAttribute('aria-busy','true');
 load(index).then(img=>{
  if(!figure.isConnected)return;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');
  if(restored.has(name))ctx.drawImage(restored.get(name),0,0);
  else{
   const ratio=img.naturalWidth/766;
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(img,x*ratio,y*ratio,w*ratio,h*ratio,0,0,canvas.width,canvas.height);
   try{sharpen(ctx,canvas.width,canvas.height)}catch{/* retain the smooth crop */}
   const saved=document.createElement('canvas');saved.width=canvas.width;saved.height=canvas.height;saved.getContext('2d').drawImage(canvas,0,0);restored.set(name,saved);
  }
  figure.dataset.ready='true';
 }).catch(()=>{
  if(!figure.isConnected)return;figure.dataset.ready='fallback';canvas.hidden=true;
  const fallback=document.createElement('span');fallback.className='art-fallback';fallback.textContent=label||' ';figure.append(fallback);
 }).finally(()=>figure.removeAttribute('aria-busy'));
 return figure;
}
