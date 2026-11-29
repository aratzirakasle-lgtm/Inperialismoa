// Public classroom contract for the approved six rooms.
// Contains only option IDs and stage dependencies, never an answer key.
// Independent of preview grading modules so it can be safely used by the future classroom client.
const choice=choices=>({choices:[...choices]});
const set=(choices,count)=>({choices:[...choices],count});
const field=(prefix,ids,choices)=>Object.fromEntries(ids.map(id=>[prefix+id,choice(choices)]));
const stage=(id,fields,requires=[])=>({id,fields,requires});
const keys=o=>Object.keys(o);
const pow=['uk','fr','de'], boxes=['A','B','C','D'], countries=['it','be','pt','es'];
const territories3=['india','egypt','suez','algeria','tunisia','morocco','indochina','swafrica','cameroon','eafrica'];
const territories4=['congo','angola','mozambique','libya','eritrea','somalia','capeverde','bissau','morocco','equatorial','sahara'];
const act={act_clauses:set(['wrongDate','agents','wrongScope','date','wrongGoal','goal'],3),
 act_chain_0:choice(['expansion','end','religion']),act_chain_1:choice(['tension','peace','independence']),act_chain_2:choice(['berlin','fashoda','war'])};
const map={map_scope:choice(['small','almost','all']),...field('map_arrow_',[1,2,3,4],['false','true']),map_legend:choice(['authority-control','control-authority'])};
const quiz={quiz_politician:choice(['napoleon','bismarck','cavour']),quiz_beneficiaries:choice(['italyspain','germanyportugal','britainfrance']),quiz_continent:choice(['africa','asia','america'])};
const cartoon={...field('cartoon_',['who','action','message'],['division','local','powers','critique']),...field('cartoon_',['evidence','meaning','boundary'],['limits','literal','inscription','symbol'])};
const axes={red_points:set(['N','S','W','E'],2),blue_points:set(['N','S','W','E'],2),red_country:choice(['uk','fr']),blue_country:choice(['uk','fr'])};
const encounter={region:choice(['algeria','cameroon','sudan']),year:choice(['1885','1898','1914'])};
const telegram={cause:choice(['trade','rail','independence']),withdrawal:choice(['uk','fr','both']),result:choice(['fr','uk','none'])};
const atlas={...field('territory_',territories3,pow),...field('strategy_',pow,['ns','ew','late']),rivalry:set(pow,2)};
const clues={A:['one','two','three'],B:['somalia','libya','eritrea'],C:['am','ac','ms'],D:['sc','sg','ge']};
const clueFields=Object.fromEntries(boxes.flatMap(b=>[['read_'+b,choice(['yes','no'])],['clue_'+b,choice(clues[b])]]));
const identities=field('identity_',boxes,countries),inventory=field('inventory_',territories4,boxes);
const films={
 a:{t_a_sender:choice(['jp','ru','us']),t_a_siberia:choice(['formosa','puerto-rico','siberia']),t_a_direction:choice(['himalaya-india','cuba-puerto-rico','libya-eritrea']),t_a_china:choice(['cape-verde','china','sahara'])},
 b:{t_b_sender:choice(['jp','ru','us']),t_b_occupation:choice(['siberia-india','philippines-puerto-rico','formosa-korea']),t_b_cuba:choice(['annex','transfer','control']),t_b_war:choice(['war-1898','berlin-1884','fachoda-1898'])},
 c:{t_c_sender:choice(['jp','ru','us']),t_c_annex:choice(['angola-mozambique','formosa-korea','philippines-puerto-rico']),t_c_manchuria:choice(['cuba','siberia','manchuria']),t_c_rivals:choice(['china-russia','spain-portugal','belgium-italy'])}
};
const juryOptions=[
 ['j1',['E21P','E18','E19'],2,['j1-fachoda-lehen','j1-kolonizazioa','j1-tirabirak']],
 ['j2',['E20F','E20D','E19','E20U'],3,['j2-berdinak','j2-sudan','j2-alemania-italia']],
 ['j3',['E20U','E21B','E20D'],1,['j3-hedapena','j3-belgika','j3-indotxina']],
 ['j4',['E21I','E21P','E21B'],2,['j4-portugal-espainia','j4-italia','j4-kongo']],
 ['j5',['E22J','E22R','E22U'],2,['j5-europa','j5-pazifikoa','j5-hedapenik-ez']],
 ['j6',['E21S','E22U','E22J'],1,['j6-japonia','j6-kontrola','j6-gerrarik-ez']]
];
const jury=Object.fromEntries(juryOptions.flatMap(([id,ev,count,args])=>[[id+'_verdict',choice(['egia','gezurra'])],[id+'_evidence',set(ev,count)],[id+'_argument',choice(args)]]));
const stages5=Object.entries(films).flatMap(([id,fields],i)=>{
 const previous=i?['film_'+['a','b','c'][i-1]]:[];
 return [stage('identify_'+id,['t_'+id+'_sender'],previous),stage('film_'+id,keys(fields).filter(k=>k!=='t_'+id+'_sender'),['identify_'+id])];
});
const contract={
 1:{fields:{...act,...map,...quiz,...cartoon},stages:[stage('act',keys(act)),stage('map',keys(map)),stage('quiz',keys(quiz)),stage('cartoon',keys(cartoon),['quiz'])]},
 2:{fields:{...axes,...encounter,...telegram},stages:[stage('axes',keys(axes)),stage('encounter',keys(encounter),['axes']),stage('telegram',keys(telegram),['encounter'])]},
 3:{fields:atlas,stages:[stage('atlas',keys(atlas))]},
 4:{fields:{...clueFields,...identities,...inventory},stages:[...boxes.map(b=>stage('clue_'+b,['read_'+b,'clue_'+b])),stage('identities',keys(identities),boxes.map(b=>'clue_'+b)),stage('inventory',keys(inventory),['identities'])]},
 5:{fields:{...films.a,...films.b,...films.c},stages:stages5},
 6:{fields:jury,stages:[stage('jury',keys(jury))]}
};
export function roomContract(room){
 if (!Object.hasOwn(contract,room)) throw new RangeError('Unknown mission 3 room');
 return JSON.parse(JSON.stringify(contract[room]));
}
const present=(v)=>v!==undefined&&v!==null&&v!=='';
const record=(prefix,values)=>Object.fromEntries(Object.entries(values||{}).filter(([,v])=>present(v)).map(([k,v])=>[prefix+k,v]));
export function encodeRoomDraft(room,state){
 let draft={};
 if(room===1){
  const a=state.audit||{},c=state.cartoon||{};
  draft={act_clauses:[...(state.act||[])],...record('act_chain_',state.chain),map_scope:a.scope,
   ...Object.fromEntries((a.directions||[]).map((v,i)=>['map_arrow_'+(i+1),String(v)])),
   map_legend:a.legend?.length===2?a.legend.join('-'):undefined,...record('quiz_',c.quizAnswers),...record('cartoon_',c.answers)};
 } else if(room===2){
  for(const color of ['red','blue']){const a=state.axes?.[color];if(a?.points?.length)draft[color+'_points']=[...a.points];if(a?.country)draft[color+'_country']=a.country;}
  draft={...draft,region:state.region,year:state.year,...state.answers};
 } else if(room===3){
  draft={...record('territory_',state.territories),...record('strategy_',state.strategies),rivalry:[...(state.rivalry||[])]};
 } else if(room===4){
  draft={...record('read_',state.read),...record('clue_',state.answers),...record('identity_',state.identities),...record('inventory_',state.territories)};
 } else if(room===5) draft={...state.answers};
 else if(room===6) draft={...state};
 else throw new RangeError('Unknown mission 3 room');
 const {fields}=roomContract(room);
 const result={};
 for(const [k,v] of Object.entries(draft)){
  const spec=fields[k];
  if(!spec||!present(v)||Array.isArray(v)&&v.length===0)continue;
  if(spec.count!==undefined){
   if(!Array.isArray(v)||v.length>spec.count||new Set(v).size!==v.length||!v.every(x=>spec.choices.includes(x))) throw new TypeError('Invalid field '+k);
   result[k]=[...v].sort();
  } else {
   if(typeof v!=='string'||!spec.choices.includes(v)) throw new TypeError('Invalid field '+k);
   result[k]=v;
  }
 }
 return result;
}
// Restore only answer data. Completion, seals, phase locks, and verdicts must come from receipts.
export function decodeRoomDraft(room,draft,state={}){
 const take=prefix=>Object.fromEntries(Object.entries(draft).filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v]));
 if(room===1){
  state.act=new Set(draft.act_clauses||[]);
  state.chain=Array.from({length:3},(_,i)=>draft['act_chain_'+i]||'');
  state.audit={...state.audit,scope:draft.map_scope||'small',
   directions:Array.from({length:4},(_,i)=>draft['map_arrow_'+(i+1)]===undefined?[false,true,false,true][i]:draft['map_arrow_'+(i+1)]==='true'),
   legend:draft.map_legend?.split('-')||['authority','control'],checked:false};
  state.cartoon={...state.cartoon,quizAnswers:take('quiz_'),answers:take('cartoon_'),quizChecked:false,checked:false};
  state.actChecked=false;
 } else if(room===2){
  state.axes=Object.fromEntries(['red','blue'].map(c=>[c,{country:draft[c+'_country']||null,points:draft[c+'_points']||[]} ]));
  state.region=draft.region||null;state.year=draft.year||null;state.answers={};
  for(const k of keys(telegram))if(present(draft[k]))state.answers[k]=draft[k];
  state.sealed=[false,false,false];state.unlocked=0;state.feedback=null;
 } else if(room===3){
  state.territories=take('territory_');state.strategies=take('strategy_');state.rivalry=draft.rivalry||[];state.checked=false;
 } else if(room===4){
  state.read=take('read_');state.answers=take('clue_');state.identities=take('identity_');state.territories=take('inventory_');
  state.verified={};state.identitiesChecked=false;state.checked=false;
 } else if(room===5){
  state.answers={...draft};state.results={};state.filmsChecked=new Set();state.completed=[];
 } else if(room===6)return {...draft};
 else throw new RangeError('Unknown mission 3 room');
 return state;
}
export function stageReady(room,id,draft){
 const {fields,stages}=roomContract(room),s=stages.find(x=>x.id===id);
 if(!s)return false;
 return s.fields.every(k=>{
  const spec=fields[k],v=draft[k];
  return spec.count===undefined?spec.choices.includes(v):Array.isArray(v)&&v.length===spec.count&&new Set(v).size===v.length&&v.every(x=>spec.choices.includes(x));
 });
}
