// Classroom PDF, slides 45, 51, 52. PRE-WAR alliances, not belligerents.
// All art coordinates use the 1648 × 928 proportional reference.
export const COUNTRIES=Object.freeze([
 {id:"alemania",label:"Alemania",group:"aliantza",source:[537,769,120,125],flag:[563,781,67,44],pin:[910,388],map:[839,377,159,62]},
 {id:"austria",label:"Austria-Hungaria",group:"aliantza",source:[665,769,121,125],flag:[692,780,68,46],pin:[1026,471],map:[968,460,135,80]},
 {id:"italia",label:"Italia",group:"aliantza",source:[795,769,121,125],flag:[822,781,65,43],pin:[896,565],map:[863,553,102,73]},
 {id:"britainia",label:"Britainia Handia",group:"entente",source:[926,769,122,125],flag:[951,781,73,45],pin:[731,323],map:[637,313,126,69]},
 {id:"frantzia",label:"Frantzia",group:"entente",source:[1061,769,121,125],flag:[1090,781,65,44],pin:[762,480],map:[699,469,135,70]},
 {id:"errusia",label:"Errusia",group:"entente",source:[1193,769,124,125],flag:[1227,778,48,54],pin:[1144,347],map:[1081,334,146,78]}
].map(Object.freeze));
export const TARGETS=Object.freeze({aliantza:[[303,399,233,80],[304,496,233,80],[304,592,233,81]],entente:[[1323,399,251,80],[1324,496,250,80],[1324,592,250,82]]});
export const GROUPS=Object.freeze(Object.keys(TARGETS));
export const country=id=>COUNTRIES.find(c=>c.id===id);
export const emptyState=()=>({aliantza:Array(3).fill(null),entente:Array(3).fill(null)});
export function cleanState(input){
 const state=emptyState(),seen=new Set();
 for(const group of GROUPS)state[group]=state[group].map((_,i)=>{const id=input?.[group]?.[i];if(!country(id)||seen.has(id))return null;seen.add(id);return id});
 return state;
}
export function location(state,id){for(const group of GROUPS){const index=state[group].indexOf(id);if(index>=0)return {group,index}}return null}
export function move(input,group,index,id){
 const s=cleanState(input);if(!GROUPS.includes(group)||!Number.isInteger(index)||index<0||index>=3||!country(id))return s;
 const from=location(s,id),other=s[group][index];
 if(from&&from.group===group&&from.index===index)return s;
 if(from)s[from.group][from.index]=other;s[group][index]=id;return s;
}
export function remove(input,id){const s=cleanState(input),from=location(s,id);if(from)s[from.group][from.index]=null;return s}
export function ready(input){const s=cleanState(input);return GROUPS.every(g=>s[g].every(Boolean))}
export function verify(input){const s=cleanState(input);return ready(s)&&GROUPS.every(g=>s[g].every(id=>country(id).group===g))}
