// Classroom mounting adapter for the existing jury UI. Not yet connected to the museum router.
// Only mount after the authenticated host has resolved the student's real class and team.
import {CASES} from './m3-jury.mjs';
import {createJurySession} from './m3-jury-session.mjs';
import {attachJury,detachJury} from './m3-jury-ui.mjs';
import {classroomRoomTransport,mission3Pending} from './m3-classroom-transport.mjs';

// Public choice schema, no answer key. The private catalog must be provisioned separately.
export function juryFieldCatalog() {
  const fields={};
  for (const c of CASES) {
    fields[c.id+'_verdict']={choices:['egia','gezurra']};
    fields[c.id+'_evidence']={choices:[...c.evidence],count:c.count};
    fields[c.id+'_argument']={choices:c.arguments.map(([id])=>id)};
  }
  return fields;
}

export function createClassroomJurySession(db,scope,storage) {
  const pending=storage ? mission3Pending(storage,{...scope,room:6}) : undefined;
  const session=createJurySession({transport:classroomRoomTransport(db,6),pending});
  return {session,pending};
}

export function mountClassroomJury(root,db,scope,{storage,onComplete=()=>{},museumUrl='./index.html'}={}) {
  const {session,pending}=createClassroomJurySession(db,scope,storage);
  const controller=new AbortController();
  let reported=false;
  const report=receipt=>{
    if (!reported && receipt?.scope==='mission') {reported=true;onComplete(receipt);}
  };
  const unsubscribe=session.subscribe(()=>report(session.state.receipt));
  attachJury(root,session,{museumUrl,onComplete:report});
  const refresh=()=>{if (!document.hidden) void session.refresh();};
  const retry=()=>{if (!document.hidden) void session.flush().then(refresh);};
  const timer=setInterval(refresh,15000);
  document.addEventListener('visibilitychange',refresh,{signal:controller.signal});
  window.addEventListener('focus',refresh,{signal:controller.signal});
  window.addEventListener('online',retry,{signal:controller.signal});
  let disposed=false;
  return {session,dispose({signOut=false}={}){
    if (!disposed) {
      disposed=true;controller.abort();clearInterval(timer);unsubscribe();detachJury(root);
    }
    if (signOut) pending?.clear();
  }};
}
