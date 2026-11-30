// All historical facts assessed here come from slides 29–30 of the class notes.
export const FIELDS=['Urtea','Lekua','Protagonistak','Arrazoia','Emaitza'];
export const CASES=[
 {title:'Boxerren matxinada',tab:'BOXERRAK',art:'china',context:'XIX. mendearen amaieran, atzerriko potentzien presentziak erreakzioa eragin zuen Txinan. Aztertu 29. diapositiba eta berreraiki gertakaria.',task:'Biratu memoriaren makinaren bost gurpilak. Aukeratu gertakariari dagozkion datuak.',
  choices:[
   ['1876','1898','1900','1884–1885'],
   ['Sudan','Pekin, Txina','Ipar Amerika','Berlin'],
   ['Sioux eta cheyenne herriak','Boxerrak','Kolono estatubatuarrak','Europako potentziak'],
   ['Lurraldeak kolonizatzea','Atzerritarrak Txinatik kanporatzea','Merkataritza-akordioak egitea','Kolonoen lurralde-hedapenari aurre egitea'],
   ['AEBetako erregimentu baten porrota','Lurraldearen independentzia lortu zen','Potentzien ekintza militar bateratuak matxinada eten zuen','Berlingo Konferentzia antolatu zen']
  ],answer:[2,1,1,1,2]},
 {title:'Little Big Horneko gudua',tab:'LITTLE BIG HORN',art:'america',context:'Ipar Amerikako herri indigenen eta ekialdetik zetozen kolonoen artean gatazkak izan ziren. Aztertu 30. diapositiba eta berreraiki gertakaria.',task:'Erabili berriz memoriaren makina, oraingoan Ipar Amerikako gertakaria aztertzeko.',
  choices:[
   ['1900','1885','1876','1898'],
   ['Pekin, Txina','Ipar Amerika','Afrika','Europa'],
   ['Boxerrak','Koloniako administratzaileak','Sioux eta cheyenne herrien koalizioa','Europako potentziak'],
   ['Atzerritarrak Txinatik kanporatzea','Kolonoen lurralde-hedapenari aurre egitea','Itsas bideak kontrolatzea','Merkataritza-akordioak egitea'],
   ['Potentzien ekintza bateratuak matxinada eten zuen','AEBetako erregimentu baten porrota','Kolonoek merkataritza-ituna sinatu zuten','Muga kolonial berriak ezarri ziren']
  ],answer:[2,1,2,1,1]}
];
export const COLUMNS=[
 {id:'china',title:'TXINA',subtitle:'Boxerren matxinada',capacity:3},
 {id:'common',title:'BIEK KOMUNEAN',subtitle:'Bi erresistentziak',capacity:2},
 {id:'america',title:'IPAR AMERIKA',subtitle:'Little Big Horneko gudua',capacity:3}
];
// The reference shows 3+2+3 slots. Keep eight plaques by pairing date and
// protagonists in the American column. A US regiment's defeat is NOT a shared fact.
export const CARDS=[
 {id:'pekin',text:'Pekin, Txina',column:'china'},
 {id:'year',text:'1900',column:'china'},
 {id:'expel',text:'Atzerritarrak kanporatzea',column:'china'},
 {id:'resist',text:'Atzerriko nagusitasunari aurre egitea',column:'common'},
 {id:'organise',text:'Tokiko herrien mobilizazioa',column:'common'},
 {id:'coalition',text:'1876 · Sioux eta cheyenne herriak',column:'america'},
 {id:'land',text:'Kolonoen lurralde-hedapenari aurre egitea',column:'america'},
 {id:'result',text:'AEBetako erregimentu baten porrota',column:'america'}
];
export const BANK=['coalition','pekin','year','resist','result','expel','organise','land'];
export function fresh(){return {wheels:[Array(5).fill(-1),Array(5).fill(-1)],slots:COLUMNS.map(c=>Array(c.capacity).fill(null)),passed:[false,false,false]}}
export function verifyWheels(phase,wheels){const c=CASES[phase];return !!c&&Array.isArray(wheels)&&wheels.length===5&&c.answer.every((v,i)=>wheels[i]===v)}
export function cycle(s,phase,index,delta){
 if(!CASES[phase]||s.passed[phase]||!Number.isInteger(index)||index<0||index>=5||![-1,1].includes(delta))return false;
 const n=CASES[phase].choices[index].length,old=s.wheels[phase][index];
 s.wheels[phase][index]=old===-1?(delta===1?0:n-1):(old+delta+n)%n;return true
}
export function findCard(s,id){for(let c=0;c<s.slots.length;c++){const i=s.slots[c].indexOf(id);if(i!==-1)return [c,i]}return null}
export function putCard(s,id,c,i){
 if(s.passed[2]||!CARDS.some(x=>x.id===id)||!Number.isInteger(c)||!Number.isInteger(i)||!s.slots[c]||i<0||i>=s.slots[c].length)return false;
 const old=findCard(s,id),other=s.slots[c][i];if(old&&old[0]===c&&old[1]===i)return true;
 if(old)s.slots[old[0]][old[1]]=other;
 s.slots[c][i]=id;return true
}
export function removeCard(s,id){if(s.passed[2])return false;const loc=findCard(s,id);if(!loc)return false;s.slots[loc[0]][loc[1]]=null;return true}
export function verifyMural(slots){
 if(!Array.isArray(slots)||slots.length!==COLUMNS.length)return false;
 const used=new Set();
 for(let c=0;c<COLUMNS.length;c++){if(!Array.isArray(slots[c])||slots[c].length!==COLUMNS[c].capacity)return false;
 for(const id of slots[c]){const card=CARDS.find(x=>x.id===id);if(!card||card.column!==COLUMNS[c].id||used.has(id))return false;used.add(id)}}
 return used.size===CARDS.length
}
export function restore(raw){
 const s=fresh();if(!raw||typeof raw!=='object')return s;
 for(let p=0;p<2;p++)for(let i=0;i<5;i++){const v=raw.wheels?.[p]?.[i];if(Number.isInteger(v)&&v>=0&&v<CASES[p].choices[i].length)s.wheels[p][i]=v}
 const used=new Set();for(let c=0;c<3;c++)for(let i=0;i<s.slots[c].length;i++){const v=raw.slots?.[c]?.[i];if(CARDS.some(x=>x.id===v)&&!used.has(v)){s.slots[c][i]=v;used.add(v)}}
 s.passed=[!!raw.passed?.[0]&&verifyWheels(0,s.wheels[0]),!!raw.passed?.[1]&&verifyWheels(1,s.wheels[1]),!!raw.passed?.[2]&&verifyMural(s.slots)];
 return s
}
export function exerciseComplete(s){return s.passed.every(Boolean)&&verifyWheels(0,s.wheels[0])&&verifyWheels(1,s.wheels[1])&&verifyMural(s.slots)}
