// Question 10: the final reflection, with no partial-answer hints.
export const CARDS=Object.freeze({
 tradizionalak:"Potentzia tradizionalek",
 berriak:"Estatu berriek",
 inperioak:"Inperio kolonialak",
 gatazka:"lehia inperialista areagotu zen",
 bakea:"potentzien arteko lehia desagertu zen",
 isolamendua:"hedapen kolonialari uko egin zioten"
});
export const ORDER=Object.freeze(["bakea","berriak","inperioak","gatazka","isolamendua","tradizionalak"]);
export const ANSWER=Object.freeze(["tradizionalak","berriak","gatazka"]);
export const empty=()=>[null,null,null];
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
