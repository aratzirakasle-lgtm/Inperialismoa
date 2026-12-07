// PDF 54: actor and event. PDF 56: original map, hatched Bosnia-Herzegovina.
// Coordinates are in the doubled map crop, not modern international boundaries.
export const MAP_RECT=[595,352,448,395];
export const BOSNIA=[[153,232],[161,230],[169,239],[185,241],[196,235],[207,243],[226,239],[242,246],[267,247],[273,258],[274,274],[281,280],[291,299],[268,309],[269,324],[261,338],[245,348],[240,367],[224,358],[210,346],[192,331],[174,318],[161,293],[155,273]];
export const OPTIONS={empire:[["errusia","Errusiar Inperioak"],["austria","Austria-Hungariar Inperioak"],["otomandar","Otomandar Inperioak"]],event:[["maroko","Marokoren independentzia aldarrikatzea"],["anexioa","Bosnia-Herzegovina anexionatzea"],["balkanak","Balkanetako Gerrak"]]};
export const emptyState=()=>({point:null,empire:"",event:""});
export function cleanPoint(p){return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=896&&p.y>=0&&p.y<=790?{x:p.x,y:p.y}:null}
export function cleanState(input){const s=emptyState();s.point=cleanPoint(input?.point);for(const k of Object.keys(OPTIONS))if(OPTIONS[k].some(o=>o[0]===input?.[k]))s[k]=input[k];return s}
export function insideBosnia(point){const p=cleanPoint(point);if(!p)return false;let inside=false;for(let i=0,j=BOSNIA.length-1;i<BOSNIA.length;j=i++){const [a,b]=BOSNIA[i],[c,d]=BOSNIA[j];if((b>p.y)!==(d>p.y)&&p.x<(c-a)*(p.y-b)/(d-b)+a)inside=!inside}return inside}
export function ready(input){const s=cleanState(input);return !!(s.point&&s.empire&&s.event)}
export function verify(input){const s=cleanState(input);return ready(s)&&insideBosnia(s.point)&&s.empire==="austria"&&s.event==="anexioa"}
