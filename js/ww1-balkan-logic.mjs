// Hit region on the approved printed 1911 map, not a geographical boundary.
const lost=[[874,395],[887,386],[914,389],[935,378],[958,385],[973,393],[983,409],[974,429],[954,439],[930,436],[913,447],[907,462],[913,476],[903,482],[890,466],[881,447],[876,425]];
export function inLost(p){
 if(!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return false;
 let inside=false;
 for(let i=0,j=lost.length-1;i<lost.length;j=i++){const [xi,yi]=lost[i],[xj,yj]=lost[j];const dx=xj-xi,dy=yj-yi;
  const t=Math.max(0,Math.min(1,((p.x-xi)*dx+(p.y-yi)*dy)/(dx*dx+dy*dy)));
  if(Math.hypot(p.x-xi-t*dx,p.y-yi-t*dy)<=5)return true;
  if((yi>p.y)!==(yj>p.y)&&p.x<(xj-xi)*(p.y-yi)/(yj-yi)+xi)inside=!inside}
 return inside;
}
export function verifyBalkanDraft(d){
 return d?.passed===true&&d.selected?.[7]==="liga"&&d.selected?.[9]==="otomandar"&&(d.visited===true||d.position===100)&&inLost(d.mapPoint);
}
