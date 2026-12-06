// Approved exercise 3: image only, with independent navigation.
const artwork=new URL("../assets/aliantza-sekretuak.png",import.meta.url).href;
export function showAlliancePreview(root,{onBack,onExit}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-alliance-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 3. ariketa · Aliantza sekretuak. Europako mapa eta bi aliantzen espedienteak.";image.draggable=false;image.hidden=true;
 const status=document.createElement("p");status.className="wd-preview-status";status.setAttribute("role","status");status.textContent="Irudia kargatzen…";
 stage.append(image,status);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-alliance-toolbar";
 const back=document.createElement("button");back.type="button";back.className="wa-static-back";back.dataset.allianceBack="";back.textContent="← 2. ariketa";back.addEventListener("click",onBack);
 const note=document.createElement("p");note.className="wr-status";note.textContent="3. ARIKETA · Aliantza sekretuak · Aurrebista";
 const exit=document.createElement("button");exit.type="button";exit.className="wa-static-back";exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,note,exit);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 root.setAttribute("aria-label","3. ariketa · Aliantza sekretuak");root.replaceChildren(stage,bar);
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1670||image.naturalHeight!==941){status.textContent="Irudiaren neurria ez da zuzena.";return}image.hidden=false;status.hidden=true};
 image.onerror=()=>{if(stage.isConnected)status.textContent="3. ariketaren irudia oraindik ez dago eskuragarri."};
 image.src=artwork;back.focus({preventScroll:true});
}
