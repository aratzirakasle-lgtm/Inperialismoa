// Coordinates refer to the approved 1648 × 928 composition (scaled to original PNG).
export const W=1648,H=928;
export const CARDS=Object.freeze({
 tradizionalak:{label:"Potentzia tradizionalek",rect:[1090,338,251,93],icon:[1099,342,99,84]},
 berriak:{label:"Estatu berriek",rect:[1348,338,239,93],icon:[1355,342,104,84]},
 hedapena:{label:"hedapen inperialista",rect:[1090,440,251,94],icon:[1099,444,109,84]},
 lehia:{label:"potentzien arteko lehia",rect:[1348,440,239,94],icon:[1354,444,109,84]},
 gerra:{label:"gerraren ataria",rect:[1090,544,251,95],icon:[1099,548,123,85]},
 bakea:{label:"bake iraunkorra",rect:[1348,544,239,95],icon:[1356,548,110,85]},
 neutraltasuna:{label:"neutraltasun orokorra",rect:[1090,649,251,96],icon:[1099,653,109,86]},
 amaiera:{label:"kolonien amaiera",rect:[1348,649,239,96],icon:[1355,653,123,86]}
});
export const ORDER=Object.freeze(["bakea","hedapena","neutraltasuna","tradizionalak","gerra","amaiera","lehia","berriak"]);
export const BANK=Object.freeze(Object.values(CARDS).map(c=>c.rect));
export const SLOTS=Object.freeze([[439,386,246,39],[439,474,258,37],[647,556,274,38],[543,638,192,40],[674,692,258,39]]);
export const ANSWER=Object.freeze(["tradizionalak","berriak","hedapena","lehia","gerra"]);
export const empty=()=>SLOTS.map(()=>null);
export function clean(value){
 const seen=new Set();
 return empty().map((_,i)=>{const id=value?.[i];if(typeof id!=="string"||!ORDER.includes(id)||seen.has(id))return null;seen.add(id);return id});
}
export function place(value,id,index){
 const state=clean(value);
 if(!ORDER.includes(id)||!Number.isInteger(index)||index<0||index>=state.length)return state;
 const old=state.indexOf(id);
 if(old===index)return state;
 if(old>=0)state[old]=state[index];
 state[index]=id;
 return state;
}
export function remove(value,index){const state=clean(value);if(Number.isInteger(index)&&index>=0&&index<state.length)state[index]=null;return state}
export function ready(value){return clean(value).every(Boolean)}
export function verify(value){const state=clean(value);return ANSWER.every((id,i)=>state[i]===id)}
