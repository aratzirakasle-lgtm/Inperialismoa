// Technical feedback only: never inspect answers or grading results here.
const queued=new Map();
export function preloadNext(stage,...paths){
 if(globalThis.navigator?.connection?.saveData||/^(slow-2g|2g)$/.test(globalThis.navigator?.connection?.effectiveType||""))return;
 const start=()=>{
  if(!stage.isConnected||document.hidden)return;
  for(const path of paths){
   const url=new URL("../assets/"+path,import.meta.url).href;
   if(queued.has(url))continue;
   const img=new Image();img.fetchPriority="low";img.decoding="async";
   queued.set(url,img);
   img.onload=()=>{queued.set(url,true)};
   img.onerror=()=>{queued.delete(url)};
   img.src=url;
  }
 };
 if(typeof requestIdleCallback==="function")requestIdleCallback(start);else setTimeout(start,150);
}
export function confirmReset(passed,preview=false){
 return !passed||preview||globalThis.confirm("Ariketa gaindituta dago. Berriro hasiz gero, atal honetako erantzunak ezabatuko dira. Jarraitu?");
}
// A single retry control for a failed resource; no answers are changed.
export function imageRetry(bar,callback){
 const b=document.createElement("button");b.type="button";b.className="wa-static-back";b.textContent="↻ Berriro kargatu";b.hidden=true;b.dataset.ww1Retry="";
 b.addEventListener("click",()=>{b.hidden=true;callback()});bar.append(b);
 return {show:()=>{b.hidden=false},hide:()=>{b.hidden=true}};
}
export function singleFlight(action){
 let active=null;
 return (...args)=>{
  if(active)return active;
  active=Promise.resolve().then(()=>action(...args)).finally(()=>{active=null});
  return active;
 };
}
