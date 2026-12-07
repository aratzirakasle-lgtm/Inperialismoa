import {BOSNIA_ART} from "./ww1-bosnia-art.mjs?v=2";
const asset=p=>new URL("../assets/"+p,import.meta.url).href;
// If the optional high-resolution illustration pack has not yet been uploaded,
// the exercise remains fully playable with the existing historical illustrations.
const fallback={
 errusia:asset("ww1-aliantzak/errusia.webp"),austria:asset("ww1-bolbora/austria-hd.webp"),
 otomandar:asset("ww1-bolbora/otomandar-estandarte.svg"),maroko:asset("ww1-bolbora/maroko-hd.svg"),
 anexioa:asset("ww1-bolbora/anexioa-hd.webp"),balkanak:asset("ww1-bolbora/liga-hd.webp")
};
const lines={
 errusia:["Errusiar","Inperioak"],austria:["Austria-Hungariar","Inperioak"],otomandar:["Otomandar","Inperioak"],
 maroko:["Marokoren","independentzia","aldarrikatzea"],anexioa:["Bosnia-Herzegovina","anexionatzea"],balkanak:["Balkanetako","Gerrak"]
};
export function illustratedAnswer(button,id,label){
 const picture=document.createElement("span");picture.className="wx-card-picture";
 const image=document.createElement("img");image.className="wx-card-image";image.alt="";image.draggable=false;image.decoding="async";
 const source=BOSNIA_ART[id];image.src=source||fallback[id];image.dataset.wxArt=source?"hd":"fallback";
 image.addEventListener("error",()=>{if(image.dataset.wxArt==="hd"){image.dataset.wxArt="fallback";image.src=fallback[id]}},{once:true});
 picture.append(image);
 const name=document.createElement("span");name.className="wx-card-name";
 for(const line of lines[id]||[label]){const n=document.createElement("span");n.textContent=line;name.append(n)}
 const mark=document.createElement("span");mark.className="wx-card-mark";mark.setAttribute("aria-hidden","true");mark.textContent="✓";
 button.append(picture,name,mark);
}
