// Approved static concept: exact body from the reviewed HTML and the existing exercise header.
const headerArtwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const bodyArtwork=new URL("../assets/balkanetako-gerrak-kontzeptua.png",import.meta.url).href;
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(label,callback){const n=el("button","wa-static-back",label);n.type="button";n.addEventListener("click",()=>callback?.());return n}
export function showBalkanPreview(root,{onBack,onExit}={}){
 const stage=el("div","wa-static-stage wa-crisis-stage wa-balkan-stage");
 Object.assign(stage.style,{overflow:"hidden",background:"#422618"});
 const header=el("div","wa-balkan-header");
 Object.assign(header.style,{position:"absolute",inset:"0 0 auto",height:"19.2%",overflow:"hidden"});
 const top=el("img","");top.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela";top.draggable=false;
 Object.assign(top.style,{display:"block",width:"100%",height:"auto",pointerEvents:"none"});
 header.append(top);
 const art=el("img","wa-static-art wa-balkan-art");art.alt="3. oroitzapena · Balkanetako Gerrak (1912–1913) · galderen eta mapen aurrebista";art.draggable=false;
 Object.assign(art.style,{position:"absolute",left:"0",top:"19.2%",width:"100%",height:"80.8%",objectFit:"fill"});
 const bar=el("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("← 1908",onBack),exit=button("Operazio gelara",onExit);
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");
 bar.append(back,status,exit);
 const printedBack=button("",onBack);printedBack.setAttribute("aria-label","Aurreko oroitzapena (1908)");printedBack.dataset.balkanBack="";
 Object.assign(printedBack.style,{position:"absolute",left:"4%",top:"92%",width:"17%",height:"7%",background:"transparent",border:"0",boxShadow:"none",padding:"0",opacity:"0"});
 printedBack.addEventListener("focus",()=>{printedBack.style.opacity="1";printedBack.style.outline="2px solid #fff3c8"});
 printedBack.addEventListener("blur",()=>{printedBack.style.opacity="0"});
 stage.append(header,art,printedBack);
 root.setAttribute("aria-label","4. ariketa · 3. oroitzapena · Balkanetako Gerrak");root.replaceChildren(stage,bar);
 let loaded=0,failed=false;
 function success(){if(++loaded===2&&!failed)status.textContent="1912–1913 · Aurrebista estatikoa · Ez da ebaluatzen."}
 function failure(){failed=true;status.textContent="Irudia ezin izan da kargatu."}
 top.onload=art.onload=success;top.onerror=art.onerror=failure;
 top.src=headerArtwork;art.src=bodyArtwork;
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack?.()}};
 stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 back.focus({preventScroll:true});
}
