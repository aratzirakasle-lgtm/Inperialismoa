// Exercise 4, second memory: original teacher-approved static PNG.
// Interactive questions 6–8 are deliberately not enabled yet.
const artwork=new URL("../assets/ekialdeko-auzia-kontzeptua.png",import.meta.url).href;
export function showBosniaPreview(root,{onBack,onExit}={}){
 const stage=document.createElement("div");stage.className="wa-static-stage wa-crisis-stage wa-bosnia-stage";
 const image=document.createElement("img");image.className="wa-static-art";image.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · 2. oroitzapena · Ekialdeko Auzia (1908)";image.draggable=false;image.hidden=true;
 const status=document.createElement("p");status.className="wd-preview-status";status.setAttribute("role","status");status.textContent="Irudia kargatzen…";
 stage.append(image,status);
 const bar=document.createElement("footer");bar.className="wr-toolbar wa-crisis-toolbar wa-bosnia-toolbar";
 const button=(label,action)=>{const b=document.createElement("button");b.type="button";b.className="wa-static-back";b.textContent=label;b.addEventListener("click",()=>action?.());return b};
 const back=button("← 1. oroitzapena",onBack);back.dataset.bosniaBack="";
 const note=document.createElement("p");note.className="wr-status";note.textContent="4. ARIKETA · 2. oroitzapena · Ekialdeko Auzia · Aurrebista";
 const exit=button("Operazio gelara",onExit);
 bar.append(back,note,exit);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 root.setAttribute("aria-label","4. ariketa · 2. oroitzapena · Ekialdeko Auzia");root.replaceChildren(stage,bar);
 image.onload=()=>{if(!stage.isConnected)return;if(image.naturalWidth!==1672||image.naturalHeight!==941){status.textContent="Irudiaren neurria ez da zuzena (1672 × 941 behar da).";return}image.hidden=false;status.hidden=true};
 image.onerror=()=>{if(stage.isConnected)status.textContent="1908ko oroitzapenaren irudia oraindik ez dago eskuragarri."};
 image.src=artwork;back.focus({preventScroll:true});
}
