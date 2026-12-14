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
  async function readSeal(){
    const {data,error}=await client.from('ww1_mission_completions')
      .select('completed_at').eq('team_id',teamId).eq('mission_id',2).maybeSingle();
    if(error)throw error;
    if(data===null)return null;
    if(typeof data?.completed_at!=='string'||!data.completed_at)throw Error('Invalid seal record');
    return data.completed_at;
  }
  return {load,submit,seal,readSeal};
}

export function restoreBookDraft(pages,valid,draft,official,grading){
  // Official records may exist without local answer snapshots (another device).
  // Never synthesize solutions; start validating provisional pages at that prefix.
  const answers=pages.map((p,j)=>p.rows.map((r,i)=>{
    const v=draft?.answers?.[j]?.[i],options=r.length===2?p.bank:r[1];
    return Number.isInteger(v)&&v>=0&&options[v]!==undefined?v:null;
  }));
  let done=grading?restoreBookDone(0,official):0;
  while(done<pages.length&&Number.isInteger(draft?.done)&&done<draft.done&&valid(pages[done],answers[done]))done++;
  return {answers,done:grading?restoreBookDone(done,official):done};
}

 // Read official records after an uncertain RPC response; never repeat automatically.
export async function recoverWarMission2Grade(grade,exercise,answers,limited,isCurrent=()=>true){
  try{return await limited(grade.submit(exercise,answers))}
  catch(original){
    if(isCurrent()){
      try{if((await limited(grade.load(),6000)).includes(exercise)&&isCurrent())return 'completed'}catch{}
    }
    throw original;
  }
}
export async function recoverWarMission2Seal(grade,limited,isCurrent=()=>true){
  try{return await limited(grade.seal())}
  catch(original){
    if(isCurrent()){
      try{const stamp=grade.readSeal?await limited(grade.readSeal(),6000):null;if(stamp&&isCurrent())return stamp}catch{}
    }
    throw original;
  }
}
