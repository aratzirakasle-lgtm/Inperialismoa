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
function seal(id){
 return '<svg class="soldier-earned-seal" viewBox="'+CROPS[id-1]+' 560 232 235" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><image href="'+ART+'" width="1491" height="1055"/></svg>';
}
export function soldierStampsMarkup(rows=[]){
 return warMissionStamps(rows).map(({id,stamp})=>'<div class="soldier-stamp-slot '+(stamp?'is-earned':'is-pending')+'" data-war-mission="'+id+'">'+(stamp?seal(id):'<div class="soldier-empty-seal" aria-hidden="true"><span>'+['I','II','III','IV'][id-1]+'</span></div>')+'<strong class="soldier-mission-label">'+id+'. MISIOA</strong>'+(stamp?'<time datetime="'+stamp.iso+'"><span>'+stamp.date+'</span><span>'+stamp.time+' h</span></time>':'<span class="soldier-pending-text">EGIN GABE</span>')+'</div>').join('');
}
export function updateSoldierProgress(body,rows=[],state="ready"){
 const stamps=warMissionStamps(rows),count=stamps.filter(s=>s.stamp).length;
 for(const node of body.querySelectorAll(".soldier-stamps"))node.innerHTML=soldierStampsMarkup(rows);
 for(const node of body.querySelectorAll(".soldier-progress-count"))node.textContent=state==="loading"?"AURRERAPENA KARGATZEN…":state==="error"?"AURRERAPENA EGIAZTATU GABE":count+"/4 MISIO GAINDITUTA";
 const note=body.querySelector(".soldier-caption");
 if(note)note.textContent=state==="error"?"Fikziozko pertsonaia · Ezin izan da aurrerapena egiaztatu.":state==="loading"?"Fikziozko pertsonaia · Aurrerapena kargatzen…":"Fikziozko pertsonaia · Zigilu bakoitza misioa gainditzean agertuko da.";
}
export async function readWarMissionCompletions(db,teamId){
 if(!db||!teamId)return [];
 const {data,error}=await db.from("ww1_mission_completions").select("mission_id,completed_at").eq("team_id",teamId);
 if(error)throw error;
 return data||[];
}
