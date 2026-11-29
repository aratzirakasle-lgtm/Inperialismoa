export const BOXES=['A','B','C','D'];
export const COUNTRIES={it:'Italia',be:'Belgika',pt:'Portugal',es:'Espainia'};
export const CLUES={
A:{text:'Nire hedapena Leopoldoren II.arekin lotuta dago.',question:'Norekin lotuta dago inperioaren hedapena?',options:[['one','Leopoldo I.arekin'],['two','Leopoldo II.arekin'],['three','Leopoldo III.arekin']],art:'portrait'},
B:{text:'Berandu iritsi nintzen hedapen imperialistara. Eritrea nire lurraldeetako bat zen.',question:'Zein lurralde aipatzen da esaldian?',options:[['somalia','Somalia'],['libya','Libia'],['eritrea','Eritrea']],art:'eritrea'},
C:{text:'Nire inperioak Angola eta Mozambike zituen.',question:'Zein bi lurralde aipatzen dira?',options:[['am','Angola eta Mozambike'],['ac','Angola eta Kongo'],['ms','Mozambike eta Somalia']],art:'angola'},
D:{text:'Sahara eta Ekuatore Ginea nire lurraldeetako bi ziren.',question:'Zein bi lurralde aipatzen dira esaldian?',options:[['sc','Sahara eta Kongo'],['sg','Sahara eta Ekuatore Ginea'],['ge','Ekuatore Ginea eta Eritrea']],art:'sahara'}
};
export const TERRITORIES=[
['congo','Kongo','river'],['angola','Angola','savanna'],['mozambique','Mozambike','harbor'],['libya','Libia','ruins'],['eritrea','Eritrea','mountain'],['somalia','Somalia','camel'],['capeverde','Cabo Verde','island'],['bissau','Guinea Bissau','mangrove'],['morocco','Marokoko protektoratua','fort'],['equatorial','Ekuatore Ginea','forest'],['sahara','Sahara Espainiarra','dunes']
].map(([id,name,art])=>({id,name,art}));
export const createEnigma=()=>({identities:{},territories:{},opened:{},read:{},answers:{},verified:{},identitiesChecked:false,identityResults:{},scores:{},checked:false});
export function identify(s,b,p){if(identitiesConfirmed(s))return false;if(!BOXES.includes(b)||p!==''&&!Object.hasOwn(COUNTRIES,p))return false;if(p&&BOXES.some(x=>x!==b&&s.identities[x]===p))return false;if(p)s.identities[b]=p;else delete s.identities[b];s.identitiesChecked=false;s.identityResults={};s.checked=false;s.scores={};return true;}
export function assign(s,id,b){if(!canAssign(s))return false;if(!TERRITORIES.some(t=>t.id===id)||b!==''&&!BOXES.includes(b))return false;if(b)s.territories[id]=b;else delete s.territories[id];s.checked=false;s.scores={};return true;}
export function acknowledge(s,b,field,value){if(!BOXES.includes(b)||!['read','answers'].includes(field))return false;if(field==='read'&&!['','yes','no'].includes(value))return false;if(field==='answers'&&value!==''&&!CLUES[b].options.some(([id])=>id===value))return false;s[field][b]=value;delete s.verified[b];s.identitiesChecked=false;s.identityResults={};s.checked=false;s.scores={};return true;}
export const clueReady=(s,b)=>s.read[b]==='yes'&&!!CLUES[b]?.options.some(([id])=>id===s.answers[b]);
export function confirmClue(s,b,approved=false){if(approved!==true||!BOXES.includes(b)||!clueReady(s,b))return false;s.verified[b]=true;return true;}
export const cluesDone=s=>BOXES.every(b=>s.verified[b]&&clueReady(s,b));
export const progress=s=>BOXES.filter(b=>Object.hasOwn(COUNTRIES,s.identities[b])).length+TERRITORIES.filter(t=>BOXES.includes(s.territories[t.id])).length;
export const correct=s=>progress(s)===15&&BOXES.every(b=>{const x=s.scores[b];return x?.identityCorrect===true&&x.right===x.total&&x.wrong===0&&x.missing===0&&x.overflow===0;});
export const finished=s=>s.checked&&canAssign(s)&&correct(s);
export const canCheckIdentities=s=>cluesDone(s)&&BOXES.every(b=>Object.hasOwn(COUNTRIES,s.identities[b]));
export const identitiesConfirmed=s=>s.identitiesChecked===true&&BOXES.every(b=>s.identityResults[b]===true);
export function checkIdentities(s,verdict={}){if(!canCheckIdentities(s))return false;s.identitiesChecked=true;s.identityResults=Object.fromEntries(BOXES.map(b=>[b,verdict[b]===true]));return identitiesConfirmed(s);}
export const canAssign=s=>cluesDone(s)&&identitiesConfirmed(s);
export const canCheck=canAssign;
export function seal(s,scores={}){s.checked=canCheck(s);s.scores=s.checked?{...scores}:{};return finished(s);}
// Capacities follow the selected country, not the secret identity of a drawer.
export const COUNTRY_TERRITORY_COUNT=Object.freeze({it:3,be:1,pt:4,es:3});
export const expectedSlotsForBox=(s,b)=>COUNTRY_TERRITORY_COUNT[s.identities[b]]||0;
// Score photographs against the displayed country. Identity is checked independently.
export function boxResults(s,b){return s.checked&&BOXES.includes(b)?s.scores[b]||null:null;}
export function reset(s){Object.assign(s,createEnigma());}
