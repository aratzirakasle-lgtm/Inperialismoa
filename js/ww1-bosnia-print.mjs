// 1908: print the three question sheets into the train artwork at 2x density.
// No changes to the underlying PNG, the historical map or the answer logic.
import {MAP_RECT,OPTIONS} from "./ww1-bosnia-logic.mjs?v=1";
const W=1648,H=928,S=2;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function edge(ctx,x,y,w,h,seed){
 const random=rng(seed),step=9;
 ctx.beginPath();ctx.moveTo(x,y);
 for(let i=step;i<w;i+=step)ctx.lineTo(x+i,y-1.6*random());
 ctx.lineTo(x+w,y);for(let i=step;i<h;i+=step)ctx.lineTo(x+w+1.6*random(),y+i);
 ctx.lineTo(x+w,y+h);for(let i=w-step;i>0;i-=step)ctx.lineTo(x+i,y+h+1.9*random());
 ctx.lineTo(x,y+h);for(let i=h-step;i>0;i-=step)ctx.lineTo(x-1.5*random(),y+i);ctx.closePath();
}
function parchment(w,h,seed){
 const c=document.createElement("canvas");c.width=Math.ceil(w*S);c.height=Math.ceil(h*S);
 const ctx=c.getContext("2d");const im=ctx.createImageData(c.width,c.height),d=im.data,random=rng(seed);
 // Fine fibres plus slowly varying aging. No copied text in the texture.
 const gw=19,gh=17,grid=Array.from({length:gw*gh},()=>random()*2-1);
 const noise=(x,y)=>{const a=Math.min(gw-2,Math.floor(x)),b=Math.min(gh-2,Math.floor(y)),u=x-a,v=y-b;return (grid[b*gw+a]*(1-u)+grid[b*gw+a+1]*u)*(1-v)+(grid[(b+1)*gw+a]*(1-u)+grid[(b+1)*gw+a+1]*u)*v};
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const i=(y*c.width+x)*4,xx=x/c.width,yy=y/c.height;
  const border=Math.exp(-Math.min(x,y,c.width-1-x,c.height-1-y)/14);
  const n=noise(xx*(gw-1),yy*(gh-1))*9+noise(xx*8,yy*7)*5+(random()-.5)*8-17*border;
  const light=5*Math.sin(xx*2.7+yy*1.6);
  d[i]=233+n+light;d[i+1]=211+n+light;d[i+2]=174+n*.89+light;d[i+3]=255;
 }
 ctx.putImageData(im,0,0);return c;
}
function sheet(ctx,x,y,w,h,seed){
 ctx.save();edge(ctx,x,y,w,h,seed);ctx.shadowColor="#2b190fc9";ctx.shadowBlur=6;ctx.shadowOffsetY=3;ctx.fillStyle="#a88759";ctx.fill();ctx.shadowColor="transparent";ctx.clip();
 ctx.drawImage(parchment(w+4,h+4,seed),x-2,y-2,w+4,h+4);
 const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,"#fff1c32b");g.addColorStop(.55,"#8e5c1f00");g.addColorStop(1,"#73502b22");ctx.fillStyle=g;ctx.fillRect(x-2,y-2,w+4,h+4);ctx.restore();
 edge(ctx,x,y,w,h,seed);ctx.strokeStyle="#987247";ctx.lineWidth=1.35;ctx.stroke();
 ctx.strokeStyle="#88633c77";ctx.lineWidth=.8;ctx.strokeRect(x+7,y+6,w-14,h-12);
}
function tack(ctx,x,y){
 ctx.save();ctx.shadowColor="#39241788";ctx.shadowBlur=2;ctx.shadowOffsetY=1.8;
 const g=ctx.createRadialGradient(x-1.5,y-2,.5,x,y,5);g.addColorStop(0,"#ffe2a1");g.addColorStop(.4,"#bf8c49");g.addColorStop(1,"#64401f");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,4.6,0,Math.PI*2);ctx.fill();ctx.restore();
 ctx.strokeStyle="#71502d";ctx.lineWidth=.7;ctx.stroke();
}
function ink(ctx,text,x,y,size=23,style="bold",color="#382316"){
 ctx.save();ctx.globalCompositeOperation="multiply";ctx.fillStyle=color;ctx.font=style+" "+size+'px Georgia, "Times New Roman", serif';ctx.textBaseline="alphabetic";ctx.fillText(text,x,y);ctx.restore();
}
function medallion(ctx,n,x,y){
 ctx.save();const g=ctx.createRadialGradient(x-3,y-4,2,x,y,18);g.addColorStop(0,"#a34c35");g.addColorStop(1,"#70251e");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,16,0,Math.PI*2);ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#a47543";ctx.stroke();ctx.beginPath();ctx.arc(x,y,13.2,0,Math.PI*2);ctx.strokeStyle="#e1bb79";ctx.lineWidth=.7;ctx.stroke();ctx.font='bold 23px Georgia, serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff0d3";ctx.fillText(String(n),x,y+1);ctx.restore();
}
function row(ctx,x,y,w,h,label){
 ctx.save();ctx.beginPath();ctx.moveTo(x+5,y);ctx.lineTo(x+w-5,y+.5);ctx.lineTo(x+w,y+5);ctx.lineTo(x+w-1,y+h-5);ctx.lineTo(x+w-5,y+h);ctx.lineTo(x+4,y+h-.5);ctx.lineTo(x,y+h-5);ctx.lineTo(x,y+5);ctx.closePath();
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,"#fff4d54d");g.addColorStop(1,"#9d692524");ctx.fillStyle=g;ctx.fill();ctx.strokeStyle="#9f794d";ctx.lineWidth=1;ctx.stroke();ctx.restore();
 ctx.beginPath();ctx.arc(x+21,y+h*.49,8.2,0,Math.PI*2);ctx.strokeStyle="#62452d";ctx.lineWidth=1.7;ctx.stroke();
 // Match the printed type size to the long option without changing the wording.
 let size=21.5;ctx.save();while(size>17){ctx.font='bold '+size+'px Georgia, serif';if(ctx.measureText(label).width<w-52)break;size-=.5}ctx.restore();
 ink(ctx,label,x+41,y+h*.68,size);
}
export function paintBosniaSheets(image){
 const c=document.createElement("canvas");c.width=W*S;c.height=H*S;c.className="wx-printed-sheets";c.setAttribute("aria-hidden","true");const ctx=c.getContext("2d");if(!ctx)return null;ctx.scale(S,S);ctx.imageSmoothingQuality="high";
 // Extend past the original rectangular artwork by a few pixels to conceal its edges.
 sheet(ctx,532,304,575,465,1908);
 sheet(ctx,1109,304,473,225,1909);
 sheet(ctx,1109,535,473,211,1910);
 const [x,y,w,h]=MAP_RECT;
 ctx.drawImage(image,x*image.naturalWidth/W,y*image.naturalHeight/H,w*image.naturalWidth/W,h*image.naturalHeight/H,x,y,w,h);
 ctx.strokeStyle="#805c37";ctx.lineWidth=1.5;ctx.strokeRect(x-.8,y-.8,w+1.6,h+1.6);
 medallion(ctx,6,568,331);ink(ctx,"Non dago Bosnia-Herzegovina?",594,339,24);
 ink(ctx,"56. diapositiba · Mapan hautatu.",554,758,14,"italic","#63462e");
 medallion(ctx,7,1141,333);ink(ctx,"Zein inperiok anexionatu zuen",1166,330,21.5);ink(ctx,"Bosnia-Herzegovina?",1166,352,21.5);
 medallion(ctx,8,1141,558);ink(ctx,"Zer gertatu zen 1908an?",1166,565,23);
 // One printed rule per question, leaving the full answer area for the real HTML cards.
 ctx.strokeStyle="#916c4288";ctx.lineWidth=.85;
 for(const y of [360,574]){ctx.beginPath();ctx.moveTo(1125,y);ctx.lineTo(1566,y);ctx.stroke()}

 for(const [a,b] of [[541,313],[1098,313],[541,760],[1098,760],[1118,313],[1573,313],[1118,520],[1573,520],[1118,544],[1573,544],[1118,737],[1573,737]])tack(ctx,a,b);
 return c;
}
