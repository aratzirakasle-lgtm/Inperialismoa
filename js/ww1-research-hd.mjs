// Mild, luminance-only sharpening: preserve colors and the approved artwork.
export function sharpenLuminance(data,width,height){
 const out=new Uint8ClampedArray(data);
 for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
  const i=(y*width+x)*4;
  const lum=j=>(77*data[j]+150*data[j+1]+29*data[j+2])/256;
  const center=lum(i),blur=(lum(i-4)+lum(i+4)+lum(i-width*4)+lum(i+width*4))/4;
  const detail=center-blur;
  if(Math.abs(detail)<5)continue;
  const adjustment=Math.max(-12,Math.min(12,detail*.28));
  for(let c=0;c<3;c++)out[i+c]=data[i+c]+adjustment;
 }
 return out;
}
// Rasterize at 2× without moving the interaction coordinate system. The native
// image remains underneath as a fallback and remains the source of drag previews.
export function enhanceResearchArt(image,stage){
 if(!stage.isConnected||!image.naturalWidth||stage.querySelector(".wr-hd-art"))return false;
 try{
  const w=image.naturalWidth,h=image.naturalHeight;
  const source=document.createElement("canvas");source.width=w;source.height=h;
  const ctx=source.getContext("2d",{willReadFrequently:true});if(!ctx)return false;
  ctx.drawImage(image,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h);
  pixels.data.set(sharpenLuminance(pixels.data,w,h));ctx.putImageData(pixels,0,0);
  const hd=document.createElement("canvas");hd.width=w*2;hd.height=h*2;
  const display=hd.getContext("2d");if(!display)return false;
  display.imageSmoothingEnabled=true;display.imageSmoothingQuality="high";
  display.drawImage(source,0,0,hd.width,hd.height);
  hd.className="wr-hd-art";hd.setAttribute("aria-hidden","true");
  stage.insertBefore(hd,stage.querySelector(".wa-static-overlay"));
  source.width=0;source.height=0;
  return true;
 }catch{return false}
}
