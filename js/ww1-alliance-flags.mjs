// Match the existing printed German, Italian and French cards; do not recolor them.
const W=1648,H=928,FW=134,FH=88;
const PATCHES=Object.freeze({austria:[686,776,82,53],errusia:[1217,773,76,58]});
const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function drawCrop(ctx,image,rect,dx,dy,dw,dh){
 const [x,y,w,h]=rect;
 ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,dx,dy,dw,dh);
}
function load(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Flag image unavailable"));img.src=src})}
const luminance=(d,i)=>(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
// Sample actual paper and printed ink, removing the large German stripe-to-stripe differences.
function referenceTexture(image){
 const c=canvas(FW,FH),ctx=c.getContext("2d",{willReadFrequently:true});
 drawCrop(ctx,image,[566,783,63,41],0,0,FW,FH);
 const d=ctx.getImageData(0,0,FW,FH).data,texture=new Float32Array(FW*FH);
 for(let y=0;y<FH;y++){
  let avg=0;for(let x=0;x<FW;x++)avg+=luminance(d,(y*FW+x)*4);avg/=FW;
  for(let x=0;x<FW;x++)texture[y*FW+x]=Math.max(-18,Math.min(18,luminance(d,(y*FW+x)*4)-avg));
 }
 return texture;
}
function printedFlag(pdf,texture){
 const c=canvas(FW,FH),ctx=c.getContext("2d",{willReadFrequently:true});
 ctx.imageSmoothingQuality="high";ctx.drawImage(pdf,0,0,FW,FH);
 const pixels=ctx.getImageData(0,0,FW,FH),d=pixels.data;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
  const i=(y*FW+x)*4,r=d[i],g=d[i+1],b=d[i+2],gray=luminance(d,i),grain=texture[y*FW+x]*.56;
  const paper=[236,215,181],ink=[r,g,b];
  const fold=2*Math.sin(x*.13+y*.047)+1.2*Math.cos(x*.31-y*.07);
  // A warm white, muted blue/red, and subtle cloth/paper grain, matching the reference.
  for(let k=0;k<3;k++)d[i+k]=(.91*ink[k]+.09*gray)*.90+paper[k]*.10+grain+fold;
 }
 ctx.putImageData(pixels,0,0);
 const out=canvas(FW,FH),o=out.getContext("2d");
 o.beginPath();o.moveTo(1,2);o.lineTo(22,1);o.lineTo(48,2);o.lineTo(70,0);o.lineTo(92,2);o.lineTo(115,1);o.lineTo(133,2);o.lineTo(132,29);o.lineTo(133,56);o.lineTo(132,86);o.lineTo(105,87);o.lineTo(80,85);o.lineTo(48,87);o.lineTo(22,86);o.lineTo(1,87);o.lineTo(2,54);o.lineTo(0,29);o.closePath();o.clip();o.drawImage(c,0,0);return out;
}
// Restore the original card's own paper around the old emblem, not a copied
// rectangle from another card. Blend the edges, then print the new flag at
// the exact same 67 × 44 size and baseline as the German reference.
function makePatch(image,flag,rect){
 const [x,y,w,h]=rect,pw=w*2,ph=h*2,c=canvas(pw,ph),ctx=c.getContext("2d",{willReadFrequently:true});
 drawCrop(ctx,image,rect,0,0,pw,ph);
 const p=ctx.getImageData(0,0,pw,ph),original=new Uint8ClampedArray(p.data),d=p.data;
 const left=canvas(12,ph),right=canvas(12,ph),lc=left.getContext("2d",{willReadFrequently:true}),rc=right.getContext("2d",{willReadFrequently:true});
 drawCrop(lc,image,[x-6,y,6,h],0,0,12,ph);drawCrop(rc,image,[x+w,y,6,h],0,0,12,ph);
 const l=lc.getImageData(0,0,12,ph).data,r=rc.getImageData(0,0,12,ph).data;
 for(let j=0;j<ph;j++)for(let k=0;k<pw;k++){
  const i=(j*pw+k)*4,t=k/(pw-1),li=(j*12+(11-k%12))*4,ri=(j*12+k%12)*4;
  const edge=Math.min(k,j,pw-1-k,ph-1-j),blend=Math.min(1,edge/5);
  for(let z=0;z<3;z++){const bg=l[li+z]*(1-t)+r[ri+z]*t;d[i+z]=original[i+z]*(1-blend)+bg*blend}
 }
 ctx.putImageData(p,0,0);
 const fx=(pw-FW)/2,fy=(782-y)*2;
 ctx.shadowColor="#69503255";ctx.shadowOffsetY=1;ctx.shadowBlur=.8;ctx.drawImage(flag,fx,fy,FW,FH);
 return {url:c.toDataURL("image/png"),rect};
}
export async function prepareAllianceFlags(image,countries,replacements){
 const texture=referenceTexture(image),result=new Map();
 await Promise.all(countries.map(async card=>{
  let art;
  if(replacements[card.id])art=printedFlag(await load(replacements[card.id]),texture);
  else{
   art=canvas(FW,FH);const ctx=art.getContext("2d");
   ctx.imageSmoothingQuality="high";drawCrop(ctx,image,card.flag,0,0,FW,FH);
  }
  const patch=PATCHES[card.id]?makePatch(image,art,PATCHES[card.id]):null;
  result.set(card.id,{canvas:art,url:art.toDataURL("image/png"),patch});
 }));
 return result;
}
