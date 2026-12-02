// Teacher-preview model. The real student verifier must be private on the server before release.
export const CLUES=[
 {id:'a',name:'Ospitalea',x:19,y:53,note:'Osasun-arretaren aztarna aurkitu duzu.'},
 {id:'b',name:'Biztanleria',x:80,y:27,note:'Biztanleriaren aztarna aurkitu duzu.'},
 {id:'c',name:'Herrixka',x:46,y:84,note:'Gizartearen aztarna aurkitu duzu.'},
 {id:'d',name:'Bizimodua',x:78,y:70,note:'Bizimoduaren aztarna aurkitu duzu.'}
];
export const OPTIONS=[
 ['k7','Garraio-azpiegiturak garatu'],['k3','Gizarte tradizionala hautsi'],
 ['k8','Ekosistemak kaltetu'],['k2','Jaiotzak gora, goseteak ugaritu'],
 ['k5','Kapitalismoaren garapena ahalbidetu'],['k4','Mendebaldeko bizimodua inposatu'],
 ['k1','Indigenen heriotzak gutxitu'],['k6','Muga politiko berriak ezarri']
];
// Two possible consequences per clue. The eight original labels and the key are unchanged.
export const OPTION_PAIRS=Object.freeze({a:Object.freeze(['k5','k1']),b:Object.freeze(['k2','k8']),c:Object.freeze(['k3','k6']),d:Object.freeze(['k7','k4'])});
export const CLAIMS=[
 ['a','Ondorio sozio-kultural guztiak onuragarriak izan ziren.'],
 ['b','Osasun-ohitura berriak sartu ziren, baina gizarte tradizionala hautsi eta mendebaldeko bizimodua inposatu zen.'],
 ['c','Biztanleria hazi zen, baina tokiko gizartea eta bizimodua ia ez ziren aldatu.']
];
export const EVIDENCE=[
 ['e4','Jaiotzak gora, goseteak ugaritu','b'],['e1','Indigenen heriotzak gutxitu','a'],
 ['e5','Kapitalismoaren garapena','coins'],['e3','Mendebaldeko bizimodua inposatu','d'],
 ['e6','Portuak eta trenbideak','rail'],['e2','Gizarte tradizionala hautsi','c']
];
export const createState=()=>({found:new Set(),links:{},claim:null,evidence:new Set(),passed:[false,false,false],phase:1});
export function clueAt(x,y){return CLUES.find(c=>Math.hypot((c.x-x)*1.5,c.y-y)<=12)||null}
export function discover(s,x,y){const c=clueAt(x,y);if(!c||s.passed[0])return null;s.found.add(c.id);if(s.found.size===CLUES.length)s.passed[0]=true;return c}
export function setLink(s,source,option){if(s.passed[1]||!s.passed[0]||!OPTION_PAIRS[source]?.includes(option))return false;for(const k of Object.keys(s.links))if(s.links[k]===option)delete s.links[k];s.links[source]=option;return true}
const LINK_KEY=Object.freeze({a:'k1',b:'k2',c:'k3',d:'k4'});
export const wrongLinks=s=>CLUES.filter(c=>s.links[c.id]!==LINK_KEY[c.id]);
export const wrongEvidence=s=>[...s.evidence].filter(id=>!['e1','e2','e3'].includes(id));
export const wrongClaim=s=>s.claim!=='b';
export function verifyLinks(s){if(!s.passed[0])return false;const ok=wrongLinks(s).length===0;if(ok)s.passed[1]=true;return ok}
export function chooseClaim(s,id){if(!s.passed[1]||s.passed[2]||!CLAIMS.some(c=>c[0]===id))return false;s.claim=id;return true}
export function toggleEvidence(s,id){if(!s.passed[1]||s.passed[2]||!EVIDENCE.some(e=>e[0]===id))return false;if(s.evidence.has(id))s.evidence.delete(id);else if(s.evidence.size<3)s.evidence.add(id);else return false;return true}
export function verifyFinal(s){if(!s.passed[1])return false;const ok=s.claim==='b'&&s.evidence.size===3&&['e1','e2','e3'].every(id=>s.evidence.has(id));if(ok)s.passed[2]=true;return ok}
export function canEnter(s,p){return Number.isInteger(p)&&p>=1&&p<=3&&(p===1||s.passed[p-2])}
