// PDF 54: actor and event. PDF 56: original map, hatched Bosnia-Herzegovina.
// Coordinates are in the doubled map crop, not modern international boundaries.
export const MAP_RECT=[595,352,448,395];
export const BOSNIA=[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]];
// Illustrated 1536 × 1024 map, traced in normalized input coordinates.
export const ILLUSTRATED_MAP_RECT=[554,392,530,530*2/3];
export const ILLUSTRATED_BOSNIA=[[181,343],[184,334],[196,325],[208,329],[220,333],[233,341],[246,336],[257,343],[271,342],[284,350],[297,361],[309,362],[320,372],[330,370],[327,384],[323,394],[327,403],[321,413],[323,424],[316,434],[306,443],[296,440],[286,430],[277,430],[265,443],[259,455],[253,461],[246,451],[239,443],[226,430],[215,420],[204,404],[196,390],[190,370],[184,359]];
export const OPTIONS={empire:[["errusia","Errusiar Inperioak"],["austria","Austria-Hungariar Inperioak"],["otomandar","Otomandar Inperioak"]],event:[["maroko","Marokoren independentzia aldarrikatzea"],["anexioa","Bosnia-Herzegovina anexionatzea"],["balkanak","Balkanetako Gerrak"]]};
export const emptyState=()=>({point:null,empire:"",event:""});
export function cleanPoint(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=896&&p.y>=0&&p.y<=790?{x:p.x,y:p.y}:null}
export function cleanState(input){const s=emptyState();s.point=cleanPoint(input?.point);for(const k of Object.keys(OPTIONS))if(OPTIONS[k].some(o=>o[0]===input?.[k]))s[k]=input[k];return s}
export function insideBosnia(point,polygon=BOSNIA){const p=cleanPoint(point);if(!p)return false;let inside=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [a,b]=polygon[i],[c,d]=polygon[j];if((b>p.y)!==(d>p.y)&&p.x<(c-a)*(p.y-b)/(d-b)+a)inside=!inside}return inside}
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
