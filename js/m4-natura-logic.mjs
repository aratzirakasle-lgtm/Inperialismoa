// Teacher preview only. Source: Ondorio ekologikoak, slide 28.
export const STATIONS=Object.freeze([
 {id:'a',letter:'A',title:'Oihan tropikalaren maketa',task:'Hautatu baso-soiltzea eragin zuten bi jarduerak.',instruction:'Hautatu bi jarduera:',choices:[['protect','Basoaren babesa',0],['wood','Egurraren gehiegizko ustiapena',1],['mono','Monolaborantzako landaketak',2]],key:['wood','mono'],result:'Baso-soiltzea'},
 {id:'b',letter:'B',title:'Ibaiaren analisia',task:'Ordenatu ibaiaren kutsaduraren kausa-ondorio katea.',instruction:'Sakatu kausatik kutsatzailera (1 → 2 → 3):',choices:[['mercury','Merkurioa',5],['mining','Meatze-jarduerak',3],['waste','Meatze-hondakinak',4]],key:['mining','waste','mercury'],ordered:true,result:'Ibaien kutsadura'},
 {id:'c',letter:'C',title:'Bisontearen arrastoa',task:'Hautatu bisonteen galeraren kausa eta lotutako kultura-froga.',instruction:'Hautatu kausa eta kultura-froga:',choices:[['hunters','Ehiztari zuriak',6],['natural','Berezko desagerpena',7],['culture','Ipar Amerikako herri indigenen kultura',8]],key:['hunters','culture'],result:'Bisonteen ia desagerpena'}
]);
export const FINAL_OPTIONS=Object.freeze([
 ['a','Bisontearen galera naturala izan zen; ez zuen herri indigenen kulturan eraginik.'],
 ['b','Ehiztari zuriek bisontea ia akabatu zuten, eta bisontea funtsezkoa zen Ipar Amerikako herri indigenen kulturan.'],
 ['c','Meatzeetako merkurioa izan zen bisonteen galeraren arrazoi nagusia.']
]);
export const createState=()=>({choices:{a:[],b:[],c:[]},passed:{a:false,b:false,c:false},final:null,complete:false});
export function toggle(s,id,option){const t=STATIONS.find(t=>t.id===id);if(!t||s.passed[id]||s.complete||!t.choices.some(c=>c[0]===option))return false;
 const a=s.choices[id],i=a.indexOf(option);if(i!==-1){a.splice(i,1);return true}if(a.length>=t.key.length)return false;a.push(option);return true}
export function ready(s,id){const t=STATIONS.find(t=>t.id===id);return !!t&&s.choices[id].length===t.key.length}
export function checkStation(s,id){const t=STATIONS.find(t=>t.id===id);if(!t||!ready(s,id))return false;
 const a=s.choices[id];const ok=t.ordered?t.key.every((v,i)=>a[i]===v):t.key.every(v=>a.includes(v));if(ok)s.passed[id]=true;return ok}
export const allStations=s=>STATIONS.every(t=>s.passed[t.id]);
export function chooseFinal(s,id){if(!allStations(s)||s.complete||!FINAL_OPTIONS.some(c=>c[0]===id))return false;s.final=id;return true}
export function checkFinal(s){if(allStations(s)&&s.final==='b')s.complete=true;return s.complete}

export function clearStation(s,id){if(!STATIONS.some(t=>t.id===id)||s.passed[id]||s.complete)return false;s.choices[id]=[];return true}
