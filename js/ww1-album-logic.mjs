// Alemaniaren gorakada · primera pantalla del álbum aprobado.
// Contenido evaluable exclusivamente de las diapositivas 40, 43 y 47-49 del PDF.
export const CARDS=Object.freeze([
 {id:"bateratzea",label:"Alemaniaren bateratzea",group:"de"},
 {id:"industria",label:"Industria-hazkundea",group:"de"},
 {id:"lurraldeak",label:"Alsazia eta Lorena galtzea",group:"fr"},
 {id:"gerra",label:"Frantzia-Prusia Gerra",group:"fr"},
 {id:"lehia",label:"Britainia Handiarekiko lehia",group:"de"},
 {id:"errebantxismoa",label:"Frantziaren errebantxismoa",group:"fr"}
].map(Object.freeze));
export const EXERCISES=Object.freeze(["Alemaniaren gorakada","Diplomaziaren artxiboa","Aliantza sekretuak","Europa, bolbora-upela","Sarajevoko telegrama","Mobilizazio-agindua"]);
export const emptySlots=()=>Array(6).fill(null);
export function cleanSlots(value){
 const seen=new Set();
 return emptySlots().map((_,i)=>{
  const id=Array.isArray(value)?value[i]:null;
  if(!CARDS.some(card=>card.id===id)||seen.has(id))return null;
  seen.add(id);return id;
 });
}
export function moveCard(value,id,index){
 const slots=cleanSlots(value);
 if(!CARDS.some(c=>c.id===id)||!Number.isInteger(index)||index< -1||index>5)return slots;
 const previous=slots.indexOf(id);
 if(previous===index)return slots;
 if(index===-1){if(previous>=0)slots[previous]=null;return slots;}
 const displaced=slots[index];
 if(previous>=0)slots[previous]=displaced;
 slots[index]=id;return slots;
}
export function readyToVerify(value){return cleanSlots(value).every(Boolean)}
export function verifyAlbum(value){
 const slots=cleanSlots(value);
 return readyToVerify(slots)&&slots.every((id,i)=>CARDS.find(c=>c.id===id).group===(i<3?"de":"fr"));
}
