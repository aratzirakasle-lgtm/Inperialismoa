// Teacher preview only. Source: Ondorio ekologikoak, slide 28.
export const STATIONS=Object.freeze([
 {id:'a',letter:'A',title:'Oihan tropikalaren maketa',task:'Identifikatu oihan tropikaletako baso-soiltzearen bi kausak.',instruction:'Hautatu bi aukera.',choices:[['protect','Basoaren babesa',0],['wood','Egurraren gehiegizko ustiapena',1],['mono','Monolaborantzako landaketak',2]],key:['wood','mono'],result:'Baso-soiltzea'},
 {id:'b',letter:'B',title:'Ibaiaren analisia',task:'Berreraiki ibaien kutsaduraren kausa-katea.',instruction:'Hautatu ordenan: 1 → 2 → 3.',choices:[['mercury','Merkurioa',5],['mining','Meatze-jarduerak',3],['waste','Meatzeetako hondakinak',4]],key:['mining','waste','mercury'],ordered:true,result:'Ibaien kutsadura'},
 {id:'c',letter:'C',title:'Bisontearen arrastoa',task:'Identifikatu bisonteen galeraren kausa eta lotura kulturala.',instruction:'Hautatu bi aukera.',choices:[['hunters','Ehiztari zuriak',6],['natural','Desagerpen naturala',7],['culture','Bisontea, kulturan funtsezkoa',8]],key:['hunters','culture'],result:'Bisonteen ia desagerpena'}
]);
export const FINAL_OPTIONS=Object.freeze([
 ['a','Bisontea berez desagertu zen, eta galerak ez zuen eraginik izan herri indigenen kulturan.'],
 ['b','Ehiztari zuriek bisontea ia desagerrarazi zuten; animalia hori funtsezkoa zen Ipar Amerikako herri indigenen kulturan.'],
 ['c','Meatzeetako merkurioa izan zen bisonteen galeraren arrazoi nagusia.']
]);
export const createState=()=>({choices:{a:[],b:[],c:[]},passed:{a:false,b:false,c:false},final:null,complete:false});
export function toggle(s,id,option){const t=STATIONS.find(t=>t.id===id);if(!t||s.passed[id]||s.complete||!t.choices.some(c=>c[0]===option))return false;
 const a=s.choices[id],i=a.indexOf(option);if(i!==-1){a.splice(i,1);return true}if(a.length>=t.key.length)return false;a.push(option);return true}
export function ready(s,id){const t=STATIONS.find(t=>t.id===id);return !!t&&s.choices[id].length===t.key.length}
export function checkStation(s,id){const t=STATIONS.find(t=>t.id===id);if(!t||!ready(s,id))return false;
 const a=s.choices[id];const ok=t.ordered?t.key.every((v,i)=>a[i]===v):t.key.every(v=>a.includes(v));if(ok)s.passed[id]=true;return ok}
export const allStations=s=>STATIONS.every(t=>s.passed[t.id]);
export function chooseFinal(s,id,preview=false){if((!preview&&!allStations(s))||s.complete||!FINAL_OPTIONS.some(c=>c[0]===id))return false;s.final=id;return true}
export function checkFinal(s,preview=false){if(allStations(s)&&s.final==='b')s.complete=true;return s.complete||(preview&&s.final==='b')}

export function clearStation(s,id){if(!STATIONS.some(t=>t.id===id)||s.passed[id]||s.complete)return false;s.choices[id]=[];return true}
