// Shared authorization for Mission 4. Preview never opens a student write transport.
import {createMission4Rpc,createMission4RoomStore} from './m4-team-store.mjs';
export const M4_ROOMS=Object.freeze(['boterearen-makina.html','inperioaren-balantza.html','itxuraren-atzean.html','mugen-ebakuntza.html','naturaren-orbainak.html','isilarazi-gabeko-ahotsak.html']);
export const M4_FINALE='inperioen-itzalak-amaiera.html';
export const M4_HOME='./index.html#mission4';
export function mission4Route(exercise,{preview=false}={}){
 const file=exercise===7?M4_FINALE:M4_ROOMS[exercise-1];
 if(!Number.isInteger(exercise)||!file)throw Error('Ariketa baliogabea');
 return './'+file+(preview?'?preview=1':'');
}
export function mission4Itinerary(completed,preview=false){
 const done=new Set(completed);
 return M4_ROOMS.map((_,i)=>({exercise:i+1,complete:done.has(i+1),available:preview||Array.from({length:i},(_,j)=>j+1).every(n=>done.has(n))}));
}
export async function readMission4Completions(db,teamId){
 if(!teamId)throw Error('Taldea behar da');
 const {data,error}=await db.from('mission4_exercise_completions').select('exercise,completed_at').eq('team_id',teamId);
 if(error||!Array.isArray(data))throw error||Error('Ezin izan da aurrerapena kargatu');
 return new Set(data.map(row=>Number(row.exercise)).filter(n=>Number.isInteger(n)&&n>=1&&n<=6));
}
export async function authorizeMission4(db,{preview=false,exercise=0}={}){
 if(!Number.isInteger(exercise)||exercise<0||exercise>7)throw Error('Ariketa baliogabea');
 const {data,error}=await db.auth.getUser();
 if(error||!data?.user?.id)throw error||Error('Saioa behar da');
 const userId=data.user.id;
 const p=await db.from('profiles').select('role,team_id').eq('id',userId).single();
 if(p.error||!p.data)throw p.error||Error('Profila behar da');
 if(p.data.role==='teacher'){
  if(!preview)throw Error('Irakaslearen aurrebista behar da');
  return {preview:true,userId,teamId:null,completed:new Set()};
 }
 if(preview||p.data.role!=='student'||!p.data.team_id)throw Error('Sarbidea ukatuta');
 const status=await db.rpc('mission4_access_status',{});
 if(status.error||status.data!==true)throw status.error||Error('Laugarren misioa itxita dago');
 const teamId=p.data.team_id,completed=await readMission4Completions(db,teamId);
 if(exercise===7&&completed.size!==6)throw Error('Sei ariketak amaitu behar dira');
 if(exercise>=1&&exercise<=6&&!mission4Itinerary(completed)[exercise-1].available)throw Error('Aurreko ariketak amaitu behar dira');
 return {preview:false,userId,teamId,completed};
}
export async function openMission4Room(db,{preview=false,exercise,storage,notify}={}){
 if(!Number.isInteger(exercise)||exercise<1||exercise>6)throw Error('Ariketa baliogabea');
 const identity=await authorizeMission4(db,{preview,exercise});
 if(identity.preview)return {...identity,store:null};
 const store=createMission4RoomStore({transport:createMission4Rpc(db,exercise),teamId:identity.teamId,userId:identity.userId,exercise,storage,notify});
 if(!await store.load()){store.dispose();throw Error('Ezin izan da taldearen lana kargatu');}
 return {...identity,store};
}
export async function loadMission4ClassProgress(db){
 const {data,error}=await db.rpc('mission4_class_progress_members',{});
 if(error||!Array.isArray(data))throw error||Error('Ezin izan da taldeen aurrerapena kargatu');
 return data;
}
