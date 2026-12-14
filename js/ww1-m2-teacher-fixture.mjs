// Entirely synthetic, static data. Never calls a real data service.
const at='2026-12-10T09:30:00Z',later='2026-12-10T10:00:00Z';
export const sample={classes:[{id:'demo-a',name:'DBH 4A · Ficticia'},{id:'demo-b',name:'DBH 4B · Ficticia'}],teams:[
{id:'a',class_id:'demo-a',name:'1. taldea',members:['Integrante A','Integrante B']},
{id:'b',class_id:'demo-a',name:'2. taldea',members:['Integrante C','Integrante D']},
{id:'c',class_id:'demo-a',name:'3. taldea',members:['Integrante E','Integrante F']},
{id:'d',class_id:'demo-b',name:'4. taldea',members:['Integrante G','Integrante H']},
{id:'e',class_id:'demo-b',name:'5. taldea',members:['Integrante I','Integrante J']},
{id:'f',class_id:'demo-b',name:'6. taldea',members:['Integrante K','Integrante L']}],
progress:[...['a','b'].flatMap(team_id=>Array.from({length:6},(_,i)=>({team_id,exercise:i+1,attempt_count:1,last_attempt_at:at,completed_at:at}))),...Array.from({length:2},(_,i)=>({team_id:'c',exercise:i+1,attempt_count:1,last_attempt_at:at,completed_at:at})),{team_id:'f',exercise:1,attempt_count:2,last_attempt_at:at,completed_at:null}],
drafts:[{team_id:'c',section:3,updated_at:later},{team_id:'e',section:1,updated_at:at}],seals:[{team_id:'a',mission_id:2,completed_at:later}],observations:[{team_id:'c',exercise:1,phase:1,checks:3,incorrect:2,technical:0,last_received:at},{team_id:'c',exercise:1,phase:3,checks:5,incorrect:4,technical:0,last_received:at},{team_id:'c',exercise:3,phase:1,checks:4,incorrect:3,technical:0,last_received:later},{team_id:'c',exercise:3,phase:0,checks:0,incorrect:0,technical:1,last_received:later},{team_id:'f',exercise:1,phase:1,checks:5,incorrect:5,technical:0,last_received:at}],known:{progress:true,drafts:true,seals:true,formative:true},lastSync:later};
