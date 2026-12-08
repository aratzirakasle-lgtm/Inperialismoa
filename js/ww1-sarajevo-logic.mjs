// Source: teacher's PDF, slide 58. The newspaper is a didactic recreation.
export const W=1648,H=928;
export const QUESTIONS=Object.freeze([
 {id:"victims",question:"Nor hil zituzten atentatuan?",rect:[1238,453,374,96],answer:"bikotea",options:[
  {id:"enperadorea-sofia",label:"Frantzisko Jose I.a eta Sofia Chotek",icons:["emperor","sophie"]},
  {id:"bikotea",label:"Frantzisko Fernando eta Sofia Chotek",icons:["archduke","sophie"]},
  {id:"princip-fernando",label:"Gavrilo Princip eta Frantzisko Fernando",icons:["princip","archduke"]},
  {id:"fernando-jose",label:"Frantzisko Fernando eta Frantzisko Jose I.a",icons:["archduke","emperor"]}]},
 {id:"city",question:"Non gertatu zen erasoa?",rect:[1238,553,374,96],answer:"sarajevo",options:[
  {id:"viena",label:"Viena",icons:["vienna"]},{id:"paris",label:"Paris",icons:["paris"]},{id:"konstantinopla",label:"Konstantinopla",icons:["istanbul"]},{id:"sarajevo",label:"Sarajevo",icons:["sarajevo"]}]},
 {id:"author",question:"Nork egin zuen atentatua?",rect:[1238,652,374,96],answer:"princip",options:[
  {id:"armada",label:"Serbiako armada",icons:["army"]},{id:"zerbitzua",label:"Austria-Hungariako zerbitzu sekretua",icons:["agent"]},{id:"princip",label:"Gavrilo Princip",icons:["princip"]},{id:"eskubeltza",label:"Esku Beltza elkartea",icons:["hand"]}]},
 {id:"effect",question:"Zer eragin izan zuen atentatuak Austria-Hungariaren eta Serbiaren arteko harremanetan?",rect:[1238,751,374,94],answer:"tentsioa",options:[
  {id:"tentsioa",label:"Tentsioa areagotu zuen",icons:["tension"]},{id:"ituna",label:"Itun berri bat sinatu zuten",icons:["treaty"]},{id:"gutxitu",label:"Tentsioa gutxitu zuen",icons:["decrease"]},{id:"bakea",label:"Bakea sendotu zuen",icons:["peace"]}]}
]);
export const ICONS=Object.freeze({
 archduke:[1267,473,42,19],sophie:[1263,491,47,19],emperor:[1274,509,31,20],princip:[1274,671,37,22],
 sarajevo:[1270,574,69,20],paris:[1291,592,27,19],vienna:[1269,610,69,19],istanbul:[1269,628,70,20],
 hand:[1278,694,31,20],army:[1266,713,57,20],agent:[1278,731,30,18],
 tension:[1274,770,34,21],peace:[1275,789,38,19],treaty:[1267,807,50,18],decrease:[1276,825,33,18]
});
export const empty=()=>Object.fromEntries(QUESTIONS.map(q=>[q.id,null]));
export function clean(value){return Object.fromEntries(QUESTIONS.map(q=>[q.id,q.options.some(o=>o.id===value?.[q.id])?value[q.id]:null]))}
export function ready(value){return Object.values(clean(value)).every(Boolean)}
export function verify(value){const s=clean(value);return QUESTIONS.every(q=>s[q.id]===q.answer)}
export function choose(value,id,option){const s=clean(value),q=QUESTIONS.find(q=>q.id===id);if(q?.options.some(o=>o.id===option))s[id]=option;return s}
