// Approved exercise 2 artwork. Static only until the activity is implemented.
const artwork=new URL("../assets/diplomaziaren-artxiboa.png",import.meta.url).href;
export function showDiplomacyPreview(root,{onBack,onExit}){
 const stage=document.createElement("div");stage.className="wa-static-stage wd-preview-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 2. ariketa · Diplomaziaren artxiboa. Realpolitik eta Weltpolitik espedienteak.";image.draggable=false;image.hidden=true;
 const status=document.createElement("p");status.className="wd-preview-status";status.setAttribute("role","status");status.textContent="Irudia kargatzen…";
 stage.append(image,status);
 const bar=document.createElement("footer");bar.className="wr-toolbar wd-preview-toolbar";
 const back=document.createElement("button");back.type="button";back.className="wa-static-back";back.dataset.diplomacyBack="";back.textContent="← 1. ariketa";back.addEventListener("click",onBack);
 const note=document.createElement("p");note.className="wr-status";note.textContent="2. ARIKETA · Diplomaziaren artxiboa · Aurrebista";
 const exit=document.createElement("button");exit.type="button";exit.className="wa-static-back";exit.textContent="Operazio gelara";exit.addEventListener("click",onExit);
 bar.append(back,note,exit);
 root.setAttribute("aria-label","2. ariketa · Diplomaziaren artxiboa");
 root.replaceChildren(stage,bar);
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){status.textContent="Irudiaren neurria ez da zuzena.";return}image.hidden=false;status.hidden=true};
 image.onerror=()=>{if(stage.isConnected)status.textContent="2. ariketaren irudia oraindik ez dago eskuragarri."};
 image.src=artwork;back.focus({preventScroll:true});
}
