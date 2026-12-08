// La ficha de Jean usa únicamente finalizaciones confirmadas del mundo de guerra.
import {stampLabel} from "./museum-passport.js?v=20261125-signatures29";
export const WAR_MISSION_IDS=Object.freeze([1,2,3,4]);
const ART=new URL("../assets/soldaduaren_fitxa_militarra.png",import.meta.url).href;
const CROPS=[385,640,895,1150];
export function warMissionStamps(rows=[]){
 const byId=new Map();
 for(const row of Array.isArray(rows)?rows:[]){
  const id=Number(row?.mission_id),stamp=stampLabel(row?.completed_at);
  if(!WAR_MISSION_IDS.includes(id)||!stamp)continue;
  if(!byId.has(id)||stamp.iso<byId.get(id).iso)byId.set(id,stamp);
 }
 return WAR_MISSION_IDS.map(id=>({id,stamp:byId.get(id)||null}));
}
// Extract the original engraved artwork as ink, not a rectangular photograph.
// Light parchment becomes transparent; the same paper below shows through.
function seal(id,scope){
 const uid="ww1-"+scope+"-"+id;
 return '<svg class="soldier-earned-seal" viewBox="0 0 232 235" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="'+uid+'-shape"><path d="M116 2 C180 2 221 51 225 115 L231 158 Q220 185 173 204 L150 213 116 235 82 213 59 204 Q12 185 1 158 L7 115 C11 51 52 2 116 2Z"/></clipPath><filter id="'+uid+'-ink" x="0" y="0" width="232" height="235" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.70 -1.40 -.30 0 1.65" result="density"/><feFlood flood-color="#59341c" result="pigment"/><feComposite in="pigment" in2="density" operator="in" result="ink"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="'+(id+11)+'" result="grain"/><feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .24 .24 .24 0 .58" result="wear"/><feComposite in="ink" in2="wear" operator="in"/></filter></defs><g clip-path="url(#'+uid+'-shape)" filter="url(#'+uid+'-ink)"><image href="'+ART+'" x="-'+CROPS[id-1]+'" y="-560" width="1491" height="1055"/></g></svg>';
}
export function soldierStampsMarkup(rows=[],scope="sheet"){
 return warMissionStamps(rows).map(({id,stamp})=>'<div class="soldier-stamp-slot '+(stamp?'is-earned':'is-pending')+'" data-war-mission="'+id+'">'+(stamp?seal(id,scope):'<div class="soldier-empty-seal" aria-hidden="true"><span>'+['I','II','III','IV'][id-1]+'</span></div>')+'<strong class="soldier-mission-label">'+id+'. MISIOA</strong>'+(stamp?'<time datetime="'+stamp.iso+'"><span>'+stamp.date+'</span><span>'+stamp.time+' h</span></time>':'<span class="soldier-pending-text">EGIN GABE</span>')+'</div>').join('');
}
export function updateSoldierProgress(body,rows=[],state="ready"){
 const stamps=warMissionStamps(rows),count=stamps.filter(s=>s.stamp).length;
 for(const [i,node] of Array.from(body.querySelectorAll(".soldier-stamps")).entries())node.innerHTML=soldierStampsMarkup(rows,"panel"+i);
 for(const node of body.querySelectorAll(".soldier-progress-count"))node.textContent=state==="loading"?"AURRERAPENA KARGATZEN…":state==="error"?"AURRERAPENA EGIAZTATU GABE":count+"/4 MISIO GAINDITUTA";
 const note=body.querySelector(".soldier-caption");
 if(note)note.textContent=state==="error"?"Ezin izan dira ohoreak egiaztatu.":state==="loading"?"Ohoreak kargatzen…":"Zigilu bakoitza misioa gainditzean agertuko da, data eta orduarekin.";
 for(const node of body.querySelectorAll(".soldier-pending-text"))if(state!=="ready")node.textContent=state==="loading"?"…":"EGIAZTATU GABE";
}
export async function readWarMissionCompletions(db,teamId){
 if(!db||!teamId)return [];
 const {data,error}=await db.from("ww1_mission_completions").select("mission_id,completed_at").eq("team_id",teamId);
 if(error)throw error;
 return data||[];
}
