// Store only structured exercise answers under the existing student/team key.
// Standalone activity and private free-text notes remain tab-local.
import {readDraft,writeDraft} from "./ww1-m1-storage.mjs?v=1";
const scoped=key=>typeof key==="string"&&!key.includes(":standalone");
export function readProgress(key){
 if(!key)return null;
 if(scoped(key))return readDraft(key);
 try{return sessionStorage.getItem(key)}catch{return null}
}
export function writeProgress(key,value){
 if(!key)return false;
 if(scoped(key))return writeDraft(key,value);
 try{sessionStorage.setItem(key,value);return true}catch{return false}
}
