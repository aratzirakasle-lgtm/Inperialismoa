// Classroom answers use durable storage; private notes and standalone practice stay in the session.
const scoped=key=>typeof key==='string'&&!key.endsWith(':standalone')&&!key.includes(':standalone:')
export function readProgress(key){
 if(!key)return null
 try{const v=sessionStorage.getItem(key);if(v!==null)return v}catch{}
 if(scoped(key))try{return localStorage.getItem(key)}catch{}
 return null
}
export function writeProgress(key,value){
 if(!key)return false
 if(scoped(key))try{
  localStorage.setItem(key,value)
  try{sessionStorage.removeItem(key)}catch{}
  return true
 }catch{}
 try{sessionStorage.setItem(key,value);return true}catch{}
 return false
}
