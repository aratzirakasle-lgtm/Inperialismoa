// Persist each decision independently. Playback, dial position and UI selection stay local.
import * as M from './m3-cinema.mjs';
export function cinemaDraft(s){
 const d={};
 for(const film of M.FILMS){
  if(s.introsSeen.has(film.id))d['intro_'+film.id]=true;
  for(const field of film.fields){
   const id=field.id;
   if(s.answers[id])d['answer_'+id]=s.answers[id];
   if(M.previewSeen(s,id))d['watched_'+id]=s.answers[id];
   if(['right','wrong'].includes(s.results[id]))d['result_'+id]=s.results[id];
  }
 }
 return d;
}
export function restoreCinemaDraft(s,d={},resume=false){
 const next=M.createCinema();
 for(const film of M.FILMS){
  if(!M.selectFilm(next,film.id)||d['intro_'+film.id]!==true)break;
  M.markIntroSeen(next,film.id);
  for(const [i,field] of film.fields.entries()){
   const id=field.id,value=d['answer_'+id];
   if(!M.configure(next,id,value))break;
   if(d['watched_'+id]!==value)break;
   M.markPreviewSeen(next,id,value);
   if(!['right','wrong'].includes(d['result_'+id]))break;
   const approved=d['result_'+id]==='right';
   const ok=i===0?M.checkIdentity(next,film.id,approved):M.checkFilm(next,film.id,approved);
   // Draft results restore UI only; the official receipt always requires the server.
   if(!ok)break;
   if(d['result_'+id]!=='right'){delete next.results[id];next.completed=next.completed.filter(f=>f!==film.id);break;}
  }
 }
 const active=resume?(M.FILMS.find(f=>!next.completed.includes(f.id))?.id||'c'):s.active;
 if(M.available(next,active))M.selectFilm(next,active);
 Object.assign(s,next);return s;
}
