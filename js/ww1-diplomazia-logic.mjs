// PDF slides 41, 43, 44, 46. Rectangles refer to the 1648 × 928 proportional reference.
export const CARDS=Object.freeze([
 {id:"oreka",label:"Europako botere-oreka mantentzea",group:"realpolitik",rect:[335,661,137,198],crop:[347,673,115,111]},
 {id:"koloniak",label:"Hedapen koloniala bultzatzea",group:"weltpolitik",rect:[483,661,136,198],crop:[494,673,114,111]},
 {id:"isolatu",label:"Frantzia isolatzea",group:"realpolitik",rect:[629,661,136,198],crop:[639,673,115,111]},
 {id:"nagusitasuna",label:"Nagusitasun mundiala bilatzea",group:"weltpolitik",rect:[777,661,135,198],crop:[787,673,115,111]},
 {id:"balkanak",label:"Balkanetan oreka mantentzea",group:"realpolitik",rect:[923,661,135,198],crop:[933,673,115,111]},
 {id:"oldarkorra",label:"Kanpo-politika oldarkorragoa garatzea",group:"weltpolitik",rect:[1066,661,137,198],crop:[1077,673,115,111]},
 {id:"dimisioa",label:"Bismarckek dimititu eta kargua utzi zuen",group:"dates"},
 {id:"tronua",label:"Gilen II.a tronura iritsi zen",group:"dates"}
].map(Object.freeze));
export const TARGETS=Object.freeze({
 realpolitik:[[382,390,141,129],[544,390,141,129],[705,390,141,129]],
 weltpolitik:[[934,390,144,129],[1099,390,144,129],[1265,390,144,129]],
 dates:[[1397,687,198,45],[1397,741,198,45]]
});
export const ZONES=Object.freeze(Object.keys(TARGETS));
export const getCard=id=>CARDS.find(c=>c.id===id);
export const allowed=(zone,id)=>ZONES.includes(zone)&&!!getCard(id)&&((zone==="dates")===(getCard(id).group==="dates"));
export const emptyState=()=>({realpolitik:Array(3).fill(null),weltpolitik:Array(3).fill(null),dates:Array(2).fill(null)});
export function cleanState(input){
 const state=emptyState(),seen=new Set();
 for(const zone of ZONES)state[zone]=state[zone].map((_,i)=>{const id=input?.[zone]?.[i];if(!allowed(zone,id)||seen.has(id))return null;seen.add(id);return id;});
 return state;
}
export function location(state,id){for(const zone of ZONES){const index=state[zone].indexOf(id);if(index>=0)return {zone,index}}return null}
export function removeCard(input,id){const state=cleanState(input),from=location(state,id);if(from)state[from.zone][from.index]=null;return state}
export function moveCard(input,zone,index,id){
 const state=cleanState(input);
 if(!allowed(zone,id)||!Number.isInteger(index)||index<0||index>=state[zone].length)return state;
 const from=location(state,id),displaced=state[zone][index];
 if(from&&from.zone===zone&&from.index===index)return state;
 if(from)state[from.zone][from.index]=displaced;
 state[zone][index]=id;return state;
}
export function isReady(input){const s=cleanState(input);return ZONES.every(zone=>s[zone].every(Boolean))}
export function verifyState(input){const s=cleanState(input);return isReady(s)&&s.realpolitik.every(id=>getCard(id).group==="realpolitik")&&s.weltpolitik.every(id=>getCard(id).group==="weltpolitik")&&s.dates[0]==="tronua"&&s.dates[1]==="dimisioa"}
