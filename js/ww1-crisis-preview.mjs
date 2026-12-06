// Exercise 4, concept A. Static artwork until the four interactive scenes are ready.
const artwork=new URL("../assets/europa-bolbora-upela.png",import.meta.url).href;
export function showCrisisPreview(root,{onBack,onExit}={}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-crisis-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela. Jean Moreau trenean, Ekialdeko Auziaren oroitzapena.";image.draggable=false;image.hidden=true;
 const status=document.createElement("p");status.className="wd-preview-status";status.setAttribute("role","status");status.textContent="Irudia kargatzen…";
 stage.append(image,status);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-crisis-toolbar";
 const back=document.createElement("button");back.type="button";back.className="wa-static-back";back.dataset.crisisBack="";back.textContent="← 3. ariketa";back.addEventListener("click",onBack);
 const note=document.createElement("p");note.className="wr-status";note.textContent="4. ARIKETA · Europa, bolbora-upela · Aurrebista";
 const exit=document.createElement("button");exit.type="button";exit.className="wa-static-back";exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,note,exit);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 root.setAttribute("aria-label","4. ariketa · Europa, bolbora-upela");root.replaceChildren(stage,bar);
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){status.textContent="Irudiaren neurria ez da zuzena.";return}image.hidden=false;status.hidden=true};
 image.onerror=()=>{if(stage.isConnected)status.textContent="4. ariketaren irudia oraindik ez dago eskuragarri."};
 image.src=artwork;back.focus({preventScroll:true});
}
