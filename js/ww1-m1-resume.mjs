// Resume from the first unverified checkpoint, never from a saved navigation index.
import {verifyResearch} from "./ww1-research-logic.mjs?v=1";
import {verifyState as diplomacy} from "./ww1-diplomazia-logic.mjs?v=1";
import {verify as alliances} from "./ww1-alliance-logic.mjs?v=1";
import {verify as treaties} from "./ww1-alliance-chronology-logic.mjs?v=1";
import {verify as morocco} from "./ww1-crisis-1906-logic.mjs?v=1";
import {checkProtectorates} from "./ww1-crisis-protectorates.mjs?v=1";
import {restoreMapState} from "./ww1-bosnia-logic.mjs?v=1908polish3";
import {verifyBalkanDraft} from "./ww1-balkan-logic.mjs";
import {verify as reflection} from "./ww1-reflection-logic.mjs?v=2";
import {verify as sarajevo} from "./ww1-sarajevo-logic.mjs?v=1";

const passed=(draft,verify)=>draft?.passed===true&&verify(draft.state);
export const CHECKPOINTS=Object.freeze([
 ["research",d=>passed(d,verifyResearch)],
 ["diplomacy",d=>passed(d,diplomacy)],
 ["alliances",d=>passed(d,alliances)],
 ["treaties",d=>passed(d,treaties)],
 ["morocco",d=>passed(d,morocco)&&d.extraPassed===true&&checkProtectorates(d.extra)],
 ["bosnia",d=>restoreMapState(d,d?.mapVersion===2?2:1).passed],
 ["balkans",verifyBalkanDraft],
 ["reflection",d=>passed(d,reflection)],
 ["sarajevo",d=>passed(d,sarajevo)]
].map(Object.freeze));
export function resumeCheckpoint(drafts){
 for(const [name,verify] of CHECKPOINTS){
  try{if(!verify(drafts?.[name]))return name}catch{return name}
 }
 // The chronology iframe revalidates its own answers before proceeding to mobilization.
 return "chronology";
}
