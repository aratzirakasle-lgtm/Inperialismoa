// Asmatu includes two teacher-supplied historical context questions, not named in slide 18.
export const QUIZ=[
{id:'politician',x:51,y:13,question:'Nor da politikari hau?',options:[['napoleon','Napoleon III.a'],['bismarck','Bismarck'],['cavour','Cavour']]},
{id:'beneficiaries',x:17,y:36,question:'Nortzuk izan ziren banaketan onuradun nagusiak?',options:[['italyspain','Italia eta Espainia'],['germanyportugal','Alemania eta Portugal'],['britainfrance','Britainia Handia eta Frantzia']]},
{id:'continent',x:48,y:61,question:'Zein kontinenteri egiten dio erreferentzia tartak?',options:[['africa','Afrika'],['asia','Asia'],['america','Amerika']]}
];
export function quizScore(s){return QUIZ.filter(q=>s.quizResults[q.id]===true).length;}
export function quizReady(s){return QUIZ.every(q=>q.options.some(([id])=>id===s.quizAnswers[q.id]));}
export function quizComplete(s){return s.quizChecked&&quizReady(s)&&quizScore(s)===QUIZ.length;}
export function chooseQuiz(s,qid,value){const q=QUIZ.find(q=>q.id===qid);if(!q?.options.some(([id])=>id===value)||quizComplete(s))return false;s.quizAnswers[qid]=value;s.quizChecked=false;s.quizResults={};s.checked=false;s.resultCount=0;return true;}
export function sealQuiz(s,verdict={}){s.quizChecked=quizReady(s);s.quizResults=s.quizChecked?Object.fromEntries(QUIZ.map(q=>[q.id,verdict[q.id]===true])):{};return quizComplete(s);}
export const CLUES=[
{id:'people',x:17,y:36,title:'Pertsonak',description:'Mahai baten inguruan hainbat gizon daude.',position:'10% 32%'},
{id:'knife',x:45,y:45,title:'Objektua',description:'Erdiko gizonak labana bat du eskuan.',position:'43% 44%'},
{id:'cake',x:48,y:61,title:'Irudia eta testua',description:'Mahai gaineko tartan AFRIQUE hitza irakur daiteke.',position:'48% 63%'}
];
export const CARDS=[
{id:'division',label:'Afrika irudikatzen duen tarta banatzea',icon:'✦'},
{id:'local',label:'Afrikako herriek beren artean lurraldeak banatzea',icon:'◇'},
{id:'powers',label:'Potentzia nagusien ordezkariak',icon:'♛'},
{id:'critique',label:'Potentziek Afrika beren artean banatzea',icon:'⚖'},
{id:'inscription',label:'Tartan dagoen AFRIQUE hitza',icon:'✎'},
{id:'symbol',label:'Lurraldeen banaketa sinbolikoa',icon:'◇'},
{id:'limits',label:'Potentzia bakoitzak zein lurralde hartu zuen',icon:'⌖'},
{id:'literal',label:'Benetako oturuntza baten kontakizuna',icon:'✦'}
];
export const SLOTS=[{id:'who',question:'Nor ageri da?'},{id:'action',question:'Zer egiten ari dira?'},{id:'message',question:'Zer mezu iradokitzen du?'},{id:'evidence',question:'Nola dakigu tartak zer kontinente irudikatzen duen?'},{id:'meaning',question:'Zer adierazten du tarta zatitzeak modu sinbolikoan?'},{id:'boundary',question:'Zer ezin da jakin karikatura honetatik bakarrik?'}];
export const CARTOON_PAGES=[{title:'Behaketa eta mezua',cards:['division','local','powers','critique'],slots:['who','action','message']},{title:'Frogak eta mugak',cards:['limits','literal','inscription','symbol'],slots:['evidence','meaning','boundary']}];
export function createCartoon(){return {seen:new Set(),active:null,selected:null,answers:{},checked:false,quizActive:null,quizAnswers:{},quizChecked:false,quizResults:{},resultCount:0};}
export function observe(s,id){if(CLUES.some(c=>c.id===id)){s.seen.add(id);s.active=id;}}
export function selectCard(s,id){if(CARDS.some(c=>c.id===id))s.selected=s.selected===id?null:id;}
export function place(s,slot,id=s.selected){if(!CARTOON_PAGES.some(p=>p.slots.includes(slot)&&p.cards.includes(id)))return false;for(const key of Object.keys(s.answers))if(s.answers[key]===id)delete s.answers[key];s.answers[slot]=id;s.selected=null;s.checked=false;return true;}
export function remove(s,slot){if(!SLOTS.some(x=>x.id===slot)||!Object.hasOwn(s.answers,slot))return false;delete s.answers[slot];s.selected=null;s.checked=false;return true;}
// A click on a filled slot removes its answer unless another card is selected.
export function activateSlot(s,slot){if(!SLOTS.some(x=>x.id===slot))return false;if(s.selected)return place(s,slot);return remove(s,slot);}
// Reset only the current interpretation round; keep the quiz, observations and other round.
export function resetPage(s,pageIndex){const page=CARTOON_PAGES[pageIndex];if(!page)return false;const changed=page.slots.some(id=>Object.hasOwn(s.answers,id));for(const id of page.slots)delete s.answers[id];s.selected=null;if(changed)s.checked=false;return changed;}
export function ready(s){return quizComplete(s)&&SLOTS.every(x=>CARDS.some(c=>c.id===s.answers[x.id]));}
export function score(s){return s.resultCount||0;}
export function sealCartoon(s,resultCount=0){s.checked=ready(s);s.resultCount=s.checked&&Number.isInteger(resultCount)?Math.max(0,Math.min(SLOTS.length,resultCount)):0;return completeCartoon(s);}
export function completeCartoon(s){return s.checked&&ready(s)&&score(s)===SLOTS.length;}
