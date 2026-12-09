// Durable browser drafts scoped to the signed-in student and team. No credentials stored.
export function readDraft(key){
 if(!key)return null;
 try{const value=localStorage.getItem(key);if(value!==null)return value}catch{}
 try{return sessionStorage.getItem(key)}catch{return null}
}
export function writeDraft(key,value){
 if(!key)return false;
 let stored=false;
 try{if(localStorage.getItem(key)!==value)localStorage.setItem(key,value);stored=true}catch{}
 try{if(sessionStorage.getItem(key)!==value)sessionStorage.setItem(key,value);stored=true}catch{}
 return stored;
}
const prefixes={research:"research:v1:",diplomacy:"diplomazia:v1:",alliances:"aliantzak:v1:",treaties:"aliantzen-sorrera:v1:",morocco:"bolbora:1906:v1:",bosnia:"bolbora:1908:v1:",balkans:"bolbora:1913:v1:",reflection:"bolbora:reflection:v2:",sarajevo:"sarajevo:reading:v1:",chronology:"sarajevo:chronology:v1:",mobilization:"mobilization:v1:"};
export function collectMission1(scope){
 if(!scope)return null;
 return Object.fromEntries(Object.entries(prefixes).map(([name,prefix])=>{try{return [name,JSON.parse(readDraft("inperialismoa:ww1:"+prefix+scope))]}catch{return [name,null]}}));
}
