// Fase 4.4: official progress; no answer keys in this adapter.
export function gradePrefix(exercises){
  if(!Array.isArray(exercises))return 0;
  let n=0;while(n<6&&exercises.includes(n+1))n++;
  return n;
}

export function restoreBookDone(localDone,official){
  const count=3*Math.max(0,gradePrefix(official)-2);
  return Math.max(count,Math.min(Number.isInteger(localDone)?localDone:0,12,count+2));
}

export function createWarMission2GradeStore({client,teamId}){
  if(!client||typeof teamId!=='string'||!teamId)throw Error('Missing team');
  async function load(){
    const {data,error}=await client.from('ww1_mission2_exercise_progress')
      .select('exercise,completed_at').eq('team_id',teamId);
    if(error)throw error;
    if(!Array.isArray(data))throw Error('Invalid progress');
    const ids=data.filter(r=>Number.isInteger(r?.exercise)&&r.exercise>=1&&r.exercise<=6&&typeof r.completed_at==='string'&&r.completed_at).map(r=>r.exercise);
    return Array.from({length:gradePrefix(ids)},(_,i)=>i+1);
  }
  async function submit(exercise,answers){
    if(!Number.isInteger(exercise)||exercise<1||exercise>6||!answers||typeof answers!=='object')throw Error('Invalid submission');
    const {data,error}=await client.rpc('ww1_m2_submit_exercise',{p_team_id:teamId,p_exercise:exercise,p_answers:JSON.parse(JSON.stringify(answers))});
    if(error)throw error;
    if(!data||data.exercise!==exercise||!['completed','rejected','locked'].includes(data.status)||
      data.status==='completed'&&!(typeof data.completed_at==='string'&&data.completed_at))throw Error('Invalid grade response');
    return data.status;
  }
  async function seal(){
    const {data,error}=await client.rpc('ww1_m2_confirm_seal',{p_team_id:teamId});
    if(error)throw error;
    if(data===null)return null;
    if(typeof data!=='string'||!data)throw Error('Invalid seal response');
    return data;
  }
  return {load,submit,seal};
}
