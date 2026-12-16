import {normalizeDate} from "./ww1-m1-date.mjs";
const E=[
 {id:"de-mob",label:"Alemaniaren mobilizazioa",short:"Alemaniaren mobilizazioa",crop:[1339,215,132,65],card:[1327,180,304,111]},
 {id:"ult",label:"Alemaniaren ultimatuma Errusiari eta Frantziari",short:"Alemaniaren ultimatuma",crop:[1337,326,130,88],card:[1325,298,305,124]},
 {id:"fr-mob",label:"Frantziaren mobilizazioa",short:"Frantziaren mobilizazioa",crop:[1335,455,132,75],card:[1322,427,306,112]},
 {id:"be-inv",label:"Belgikako inbasioa",short:"Belgikako inbasioa",crop:[1330,575,140,62],card:[1319,545,308,100]},
 {id:"uk-war",label:"Erresuma Batuak Alemaniari gerra deklaratu zion",short:"Gerra deklarazioa",crop:[1328,681,141,83],card:[1317,650,309,124]}
];
const ES=[
 {id:"uk",label:"Erresuma Batua → Alemania",clue:"Belgikaren neutraltasuna",rect:[366,522,146,49],answer:"uk-war"},
 {id:"be",label:"Alemania → Belgika",clue:"Belgika",rect:[490,614,110,46],answer:"be-inv"},
 {id:"fr",label:"Frantziaren erabaki militarra",clue:"Frantzia",rect:[374,725,165,66],answer:"fr-mob"},
 {id:"de",label:"Alemaniaren erabaki militarra",clue:"Alemania",rect:[682,570,167,68],answer:"de-mob"},
 {id:"ru",label:"Alemania → Errusia eta Frantzia",clue:"Errusia / Frantzia",rect:[1019,502,176,66],answer:"ult"}
];
const ETRAY=E.map(c=>c.card);
const C=[
 {id:"fr",label:"Frantzia",group:"ai",flag:[548,621,66,40]},
 {id:"ru",label:"Errusia",group:"ai",flag:[1386,167,65,41],pin:[1153,268]},
 {id:"uk",label:"Erresuma Batua",group:"ai",flag:[1387,224,64,43],pin:[744,280]},
 {id:"rs",label:"Serbia",group:"ai",flag:[1385,284,64,41],pin:[1018,420]},
 {id:"it",label:"Italia",group:"al",flag:[1382,345,65,42],pin:[909,410]},
 {id:"us",label:"Estatu Batuak",group:"al",pin:[656,423]},
 {id:"de",label:"Alemania",group:"ci",pin:[920,311]},
 {id:"ah",label:"Austria-Hungaria",group:"ci",flag:[1380,526,65,42],pin:[1009,367]},
 {id:"ot",label:"Otomandar Inperioa",group:"cl",flag:[1380,590,65,42],pin:[1204,453]},
 {id:"bg",label:"Bulgaria",group:"cl",flag:[1379,656,65,40],pin:[1105,429]}
];
const CS=[
 {id:"ai1",group:"ai",rect:[608,620,87,73]}, {id:"ai2",group:"ai",rect:[698,620,87,73]}, {id:"ai3",group:"ai",rect:[788,620,87,73]},
 {id:"al1",group:"al",rect:[577,759,120,75]}, {id:"al2",group:"al",rect:[729,759,120,75]},
 {id:"ci1",group:"ci",rect:[975,625,120,72]}, {id:"ci2",group:"ci",rect:[1125,625,119,72]},
 {id:"cl1",group:"cl",rect:[975,762,120,72]}, {id:"cl2",group:"cl",rect:[1125,762,119,72]}
];
const slotsFor=p=>p===1?ES:CS;
const itemsFor=p=>p===1?E:C.filter(c=>c.id!=="fr");
function normalize(p,v){
 const found=new Set(),allowed=new Set(itemsFor(p).map(i=>i.id));
 return Object.fromEntries(slotsFor(p).map(s=>{const x=v?.[s.id];if(allowed.has(x)&&!found.has(x)){found.add(x);return[s.id,x]}return[s.id,null]}));
}
function correct(p,v){
 const values=normalize(p,v);
 return slotsFor(p).every(s=>p===1?values[s.id]===s.answer:itemsFor(p).find(c=>c.id===values[s.id])?.group===s.group);
}

const cards=[
 {id:"atentatua",label:"Sarajevoko atentatua",date:"1914-06-28",rank:"1",d:[588,223,116,29,-2.8],r:[428,207,52,52]},
 {id:"ultimatuma",label:"Austria-Hungariak Serbiari ultimatuma bidali zion",date:"1914-07-23",rank:"2",d:[1058,222,130,31,5],r:[899,194,50,51]},
 {id:"serbia",label:"Austria-Hungariak Serbiari gerra deklaratu zion",date:"1914-07-28",rank:"3",d:[1230,439,129,30,4],r:[1077,406,50,49]},
 {id:"errusia",label:"Errusiak Serbiaren alde egin eta mobilizazio orokorra agindu zuen",date:"1914-07-30",rank:"4",d:[1040,654,137,32,1.8],r:[875,634,47,49]},
 {id:"alemania",label:"Alemaniak Errusiari gerra deklaratu zion",date:"1914-08-01",rank:"5",d:[585,658,133,31,2.5],r:[428,635,50,49]},
 {id:"frantzia",label:"Alemaniak Frantziari gerra deklaratu zion",date:"1914-08-03",rank:"6",d:[448,432,128,31,1.7],r:[298,410,50,50]}
];

function isCorrect(answers){
 return Array.isArray(answers)&&answers.length===cards.length&&cards.every(c=>
  answers.some(a=>a?.id===c.id&&normalizeDate(a.date)===c.date&&String(a.rank)===c.rank));
}
export {E,ES,ETRAY,C,CS,slotsFor,itemsFor,normalize,correct,cards,isCorrect};
