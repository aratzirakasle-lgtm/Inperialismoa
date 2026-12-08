// PDF 54: actor and event. PDF 56: original map, hatched Bosnia-Herzegovina.
// Coordinates are in the doubled map crop, not modern international boundaries.
export const MAP_RECT=[595,352,448,395];
export const BOSNIA=[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]];
// Illustrated 1536 × 1024 map, traced in normalized input coordinates.
export const ILLUSTRATED_MAP_RECT=[554,392,530,530*2/3];
export const ILLUSTRATED_BOSNIA=[[180.83,342.54],[182.58,337.14],[187.25,332.51],[192.5,325.57],[198.33,323.25],[204.75,327.11],[211.17,329.42],[218.17,331.74],[225.75,336.37],[233.33,341],[239.17,340.22],[245.58,334.82],[252,339.45],[257.25,341],[264.83,343.31],[271.83,341.77],[278.83,346.4],[285.25,352.57],[291.67,357.2],[297.5,361.05],[304.5,361.05],[310.92,366.46],[317.33,370.31],[324.33,370.31],[329.58,368.77],[329.58,376.48],[326.67,384.97],[323.17,394.23],[326.67,402.71],[324.33,408.89],[321.42,415.06],[323.75,422],[319.67,428.17],[315,435.89],[308.58,442.06],[302.75,443.6],[296.33,439.75],[291.08,433.57],[285.83,429.72],[279.42,430.49],[273,434.35],[267.17,442.06],[261.92,451.32],[257.83,458.26],[253.75,462.89],[249.67,456.72],[245.58,449.78],[240.33,444.38],[235.08,437.43],[228.67,432.03],[222.83,427.4],[215.83,420.46],[209.42,413.52],[204.17,405.8],[198.92,396.54],[194.83,387.29],[191.92,378.8],[188.42,370.31],[184.92,359.51],[182.58,350.25]];
export const OPTIONS={empire:[["errusia","Errusiar Inperioak"],["austria","Austria-Hungariar Inperioak"],["otomandar","Otomandar Inperioak"]],event:[["maroko","Marokoren independentzia aldarrikatzea"],["anexioa","Bosnia-Herzegovina anexionatzea"],["balkanak","Balkanetako Gerrak"]]};
export const emptyState=()=>({point:null,empire:"",event:""});
export function cleanPoint(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=896&&p.y>=0&&p.y<=790?{x:p.x,y:p.y}:null}
export function cleanState(input){const s=emptyState();s.point=cleanPoint(input?.point);for(const k of Object.keys(OPTIONS))if(OPTIONS[k].some(o=>o[0]===input?.[k]))s[k]=input[k];return s}
// A click on the boundary counts as part of the territory. Allow a small
// tolerance for the white printed border and touch/mouse rounding, not neighbours.
export function insideBosnia(point,polygon=BOSNIA){
 const p=cleanPoint(point);if(!p)return false;let inside=false;
 const tolerance=polygon===ILLUSTRATED_BOSNIA?4:0.01;
 for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
  const [a,b]=polygon[i],[c,d]=polygon[j],dx=c-a,dy=d-b;
  const t=Math.max(0,Math.min(1,((p.x-a)*dx+(p.y-b)*dy)/(dx*dx+dy*dy||1)));
  if(Math.hypot(p.x-a-t*dx,p.y-b-t*dy)<=tolerance)return true;
  if((b>p.y)!==(d>p.y)&&p.x<(c-a)*(p.y-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
export function mapPoint(clientX,clientY,rect){
 if(!rect||rect.width<=0||rect.height<=0)return null;
 return cleanPoint({x:(clientX-rect.left)/rect.width*896,y:(clientY-rect.top)/rect.height*790});
}
export function ready(input){const s=cleanState(input);return !!(s.point&&s.empire&&s.event)}
export function verify(input,polygon=BOSNIA){const s=cleanState(input);return ready(s)&&insideBosnia(s.point,polygon)&&s.empire==="austria"&&s.event==="anexioa"}

// Preserve verified progress when switching artworks; discard unverified points from the other map.
export function restoreMapState(saved,version){
 const prior=saved?.mapVersion===2?2:1,oldPolygon=prior===2?ILLUSTRATED_BOSNIA:BOSNIA;
 const polygon=version===2?ILLUSTRATED_BOSNIA:BOSNIA;
 const state=cleanState(saved?.state),wasPassed=saved?.passed===true&&verify(state,oldPolygon);
 if(prior!==version&&state.point)state.point=wasPassed?(version===2?{x:257,y:386}:{x:220,y:280}):null;
 return {state,passed:wasPassed&&verify(state,polygon)};
}
