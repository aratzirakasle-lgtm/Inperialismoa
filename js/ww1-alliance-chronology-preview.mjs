// 3. ariketa, 2. atala. Approved concept B, static artwork only.
const artwork=new URL("../assets/aliantzen-sorrera.png",import.meta.url).href;
export function showAllianceChronologyPreview(root,{onBack,onExit}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-alliance-stage wa-chronology-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 3. ariketa · 2. atala · Aliantzen sorrera. Bi kronologia diplomatiko.";image.draggable=false;image.hidden=true;
 const status=document.createElement("p");status.className="wd-preview-status";status.setAttribute("role","status");status.textContent="Irudia kargatzen…";
 stage.append(image,status);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-chronology-toolbar";
 const back=document.createElement("button");back.type="button";back.className="wa-static-back";back.dataset.chronologyBack="";back.textContent="← 1. atala · Mapa";back.addEventListener("click",onBack);
 const note=document.createElement("p");note.className="wr-status";note.textContent="3. ARIKETA · 2. atala · Aliantzen sorrera · Aurrebista";
 const exit=document.createElement("button");exit.type="button";exit.className="wa-static-back";exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,note,exit);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 root.setAttribute("aria-label","3. ariketa · 2. atala · Aliantzen sorrera");root.replaceChildren(stage,bar);
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1670||image.naturalHeight!==941){status.textContent="Irudiaren neurria ez da zuzena.";return}image.hidden=false;status.hidden=true};
 image.onerror=()=>{if(stage.isConnected)status.textContent="2. atalaren irudia oraindik ez dago eskuragarri."};
 image.src=artwork;back.focus({preventScroll:true});
}
