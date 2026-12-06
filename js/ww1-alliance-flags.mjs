// Normalize the flags to the original German/Italian/French printed-card style.
// The artwork and the historical PDF flag images are the only image sources.
const W=1648,H=928,FW=134,FH=88;
const canvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
function drawCrop(ctx,image,rect,dx,dy,dw,dh){
 const [x,y,w,h]=rect;
 ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,dx,dy,dw,dh);
}
function load(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Flag image unavailable"));img.src=src})}
function paperTexture(image){
 const c=canvas(FW,26),ctx=c.getContext("2d",{willReadFrequently:true});
 drawCrop(ctx,image,[566,798,61,11],0,0,FW,26);
 return ctx.getImageData(0,0,FW,26).data;
}
function printedFlag(pdf,texture){
 const c=canvas(FW,FH),ctx=c.getContext("2d",{willReadFrequently:true});
 ctx.imageSmoothingQuality="high";ctx.drawImage(pdf,0,0,FW,FH);
 const pixels=ctx.getImageData(0,0,FW,FH),d=pixels.data;
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
  const i=(y*FW+x)*4,t=y%52<26?y%26:25-y%26,j=(t*FW+x)*4;
  const grain=(texture[j]+texture[j+1]+texture[j+2])/3-216;
  const fine=((x*29+y*67+x*y*3)%17-8)*.55;
  const fold=2.2*Math.sin(x*.115+y*.037)+1.4*Math.cos(x*.31-y*.07);
  // Warm, slightly faded printing ink; keep all flag colors and heraldry legible.
  const r=d[i],g=d[i+1],b=d[i+2],gray=.299*r+.587*g+.114*b;
  const darkEdge=Math.max(0,3-Math.min(x,y,FW-1-x,FH-1-y))*2.2;
  for(let k=0;k<3;k++){
   const value=[r,g,b][k],paper=[235,214,178][k];
   d[i+k]=(.90*value+.10*gray)*.84+paper*.12+grain*.38+fine+fold-darkEdge;
  }
 }
 ctx.putImageData(pixels,0,0);
 // A subtly irregular cut edge, like the three original flags (not a modern icon).
 const out=canvas(FW,FH),o=out.getContext("2d");
 o.beginPath();o.moveTo(1,2);o.lineTo(27,1);o.lineTo(48,2);o.lineTo(86,1);o.lineTo(111,2);o.lineTo(133,1);o.lineTo(132,29);o.lineTo(133,53);o.lineTo(132,86);o.lineTo(105,87);o.lineTo(70,86);o.lineTo(42,87);o.lineTo(19,86);o.lineTo(1,87);o.lineTo(2,59);o.lineTo(0,33);o.closePath();o.clip();o.drawImage(c,0,0);return out;
}
function makePatch(image,flag){
 const c=canvas(192,120),ctx=c.getContext("2d");
 // The exact paper around the German flag provides a matching surrounding texture.
 drawCrop(ctx,image,[548,773,96,60],0,0,192,120);
 // Cover the reference flag with blank paper before laying down its replacement.
 drawCrop(ctx,image,[550,781,10,44],28,14,138,92);
 ctx.shadowColor="#72533355";ctx.shadowOffsetY=1;ctx.shadowBlur=1.5;
 ctx.drawImage(flag,30,16,134,88);return c.toDataURL("image/png");
}
export async function prepareAllianceFlags(image,countries,replacements){
 const texture=paperTexture(image),result=new Map();
 await Promise.all(countries.map(async card=>{
  let art;
  if(replacements[card.id])art=printedFlag(await load(replacements[card.id]),texture);
  else{
   art=canvas(FW,FH);const ctx=art.getContext("2d");ctx.imageSmoothingQuality="high";
   drawCrop(ctx,image,card.flag,0,0,FW,FH);
  }
  const patch=["austria","errusia","britainia"].includes(card.id)?makePatch(image,art):null;
  result.set(card.id,{canvas:art,url:art.toDataURL("image/png"),patch});
 }));
 return result;
}
