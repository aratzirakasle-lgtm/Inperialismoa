// Transport only; the existing preview remains untouched until the classroom UI is migrated.
// All authority, answer validation and progression reside on the server.
export function classroomRoomTransport(db,room) {
  if (!db || typeof db.rpc!=='function' || !Number.isInteger(room) || room<1 || room>6) throw new TypeError('Invalid room transport');
  async function request(action,payload) {
    const params={p_room:room,p_action:action,p_revision:null,p_draft:null};
    if (action!=='load') {
      if (!Number.isSafeInteger(payload?.revision) || payload.revision<0 ||
          !payload.draft || typeof payload.draft!=='object' || Array.isArray(payload.draft)) throw new TypeError('Invalid draft payload');
      params.p_revision=payload.revision;
      params.p_draft=payload.draft;
    }
    const {data,error}=await db.rpc('mission3_room',params);
    if (error) throw new Error('Mission 3 request failed',{cause:error});
    if (!data || typeof data!=='object') throw new Error('Invalid server response');
    const valid={load:['loaded','approved'],save:['saved','conflict','approved'],verify:['approved','rejected','conflict']};
    if (!valid[action].includes(data.status)) throw new Error('Invalid server status');
    if (data.status!=='rejected' && (!Number.isSafeInteger(data.revision)||data.revision<0||
       !data.draft || typeof data.draft!=='object'||Array.isArray(data.draft))) throw new Error('Invalid server revision');
    if (data.status==='approved') {
      const receipt=data.receipt;
      if (!receipt || typeof receipt.completedAt!=='string' || !Number.isFinite(Date.parse(receipt.completedAt))) throw new Error('Invalid receipt');
      if (room===6 ? receipt.scope!=='mission'||JSON.stringify(receipt.rooms)!=='[1,2,3,4,5,6]' : receipt.scope!=='room'||receipt.room!==room) throw new Error('Invalid receipt scope');
    }
    return data;
  }
  async function stage(id,revision) {
    if (room===6||typeof id!=='string'||!id||!Number.isSafeInteger(revision)||revision<0) throw new TypeError('Invalid stage request');
    const {data,error}=await db.rpc('mission3_stage',{p_room:room,p_stage:id,p_revision:revision});
    if(error)throw new Error('Mission 3 stage failed',{cause:error});
    if(!data||!['stage-approved','stage-rejected','conflict'].includes(data.status))throw new Error('Invalid stage result');
    if(data.status!=='stage-rejected'&&(!Number.isSafeInteger(data.revision)||data.revision<0||
       !data.draft||typeof data.draft!=='object'||Array.isArray(data.draft)||
       !Array.isArray(data.stages)||!data.stages.every(s=>typeof s==='string')))throw new Error('Invalid stage revision');
    if(data.status==='stage-approved'&&!data.stages.includes(id))throw new Error('Missing stage receipt');
    return data;
  }
  return {load:()=>request('load'),save:p=>request('save',p),verify:p=>request('verify',p),stage};
}

export async function classroomMission3Progress(db) {
  const {data,error}=await db.rpc('mission3_progress');
  if (error||!Array.isArray(data)) throw new Error('Mission 3 progress unavailable',{cause:error});
  return data;
}
export async function teacherSetMission3Access(db,classId,open) {
  if (typeof classId!=='string'||typeof open!=='boolean') throw new TypeError('Invalid class access request');
  const {data,error}=await db.rpc('teacher_set_mission3_access',{p_class_id:classId,p_open:open});
  if (error||data!==open) throw new Error('Mission 3 access not confirmed',{cause:error});
  return data;
}

// Scope pending changes by identity, class, team and room. Clear on sign-out or scope change.
// Use sessionStorage by default; no cross-account reads. Server remains source of truth.
export function mission3Pending(storage,{userId,classId,teamId,room}) {
  if (!storage||![userId,classId,teamId].every(v=>typeof v==='string'&&v.length>0)||
      !Number.isInteger(room)||room<1||room>6) throw new TypeError('Invalid pending scope');
  const key='inperialismoa:m3:'+JSON.stringify([userId,classId,teamId,room]);
  return {
    read(){try{const v=storage.getItem(key);return v?JSON.parse(v):null;}catch{return null;}},
    write(value){try{storage.setItem(key,JSON.stringify(value));}catch{/* offline cache unavailable */}},
    clear(){try{storage.removeItem(key);}catch{/* storage unavailable */}}
  };
}
