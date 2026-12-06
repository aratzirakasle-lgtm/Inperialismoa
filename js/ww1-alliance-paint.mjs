// A single exclusive pixel owner per territory. Border pixels are painted INWARD.
export const MAP_RECT=Object.freeze([550,200,750,555]);
const SCALE=2,W=MAP_RECT[2]*SCALE,H=MAP_RECT[3]*SCALE;
const PALETTE=Object.freeze({aliantza:{fill:[201,71,58],border:[146,46,40]},entente:{fill:[55,127,174],border:[39,85,121]}});
export function createTerritoryPaint(canvas,territories){
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d');
 const temp=document.createElement('canvas');temp.width=W;temp.height=H;
 const scan=temp.getContext('2d',{willReadFrequently:true});
 const ids=Object.keys(territories),owner=new Int8Array(W*H),coverage=new Uint8Array(W*H),edge=new Uint8Array(W*H);
 for(const [i,id] of ids.entries()){
  scan.setTransform(1,0,0,1,0,0);scan.clearRect(0,0,W,H);scan.setTransform(SCALE,0,0,SCALE,0,0);
  scan.fillStyle='#fff';scan.fill(new Path2D(territories[id]));
  const pixels=scan.getImageData(0,0,W,H).data;
  for(let p=0;p<owner.length;p++){
   const a=pixels[p*4+3];if(!a)continue;
   if(owner[p]===0){owner[p]=i+1;coverage[p]=a;}
   else {owner[p]=-1;coverage[p]=0;} // overlapping pixels belong to neither country
  }
 }
 // Detect the interior side of each border. No stroke can extend outside the mask.
 const R=4; // two reference pixels, at 2× raster density
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const p=y*W+x,id=owner[p];if(id<=0)continue;
  if(x<R||y<R||x>=W-R||y>=H-R){edge[p]=1;continue;}
  for(const [dx,dy] of [[-R,0],[R,0],[0,-R],[0,R],[-3,-3],[3,-3],[-3,3],[3,3]]){
   const q=p+dy*W+dx;if(owner[q]!==id||coverage[q]<128){edge[p]=1;break;}
  }
 }
 temp.width=0;temp.height=0;
 const frame=ctx.createImageData(W,H);
 return function paint(assignments){
  const palette=ids.map(id=>PALETTE[assignments[id]]||null),data=frame.data;
  for(let p=0;p<owner.length;p++){
   const offset=p*4,style=owner[p]>0?palette[owner[p]-1]:null;
   if(!style){data[offset+3]=0;continue;}
   const rgb=edge[p]?style.border:style.fill;
   data[offset]=rgb[0];data[offset+1]=rgb[1];data[offset+2]=rgb[2];
   data[offset+3]=Math.round(coverage[p]*(edge[p]?.94:.52));
  }
  ctx.putImageData(frame,0,0);
  for(const id of ids)canvas.setAttribute('data-'+id,assignments[id]||'');
 };
}
