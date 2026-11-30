// Optional telemetry, never awaited by game logic. Failed requests can retry on reopening.
export function createRoomEntryRecorder(db){
 const sent=new Set(),pending=new Set();
 return function enter(exercise){
  if(!Number.isInteger(exercise)||exercise<1||exercise>6||sent.has(exercise)||pending.has(exercise))return;
  pending.add(exercise);
  Promise.resolve().then(()=>db.rpc('mission3_start_observation',{p_exercise:exercise})).then(r=>{if(!r.error)sent.add(exercise);}).catch(()=>{}).finally(()=>pending.delete(exercise));
 };
}
