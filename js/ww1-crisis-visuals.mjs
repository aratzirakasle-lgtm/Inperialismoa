import {CRISIS_ART} from "./ww1-bolbora-art.mjs?v=1";
// Illustrations from the classroom PDF: Gilen II.a (46), Austria-Hungary (52),
// the two crisis drawings (54), and the Moroccan flag (55).
const asset=path=>new URL("../assets/"+path,import.meta.url).href;
const A={
 // New source-derived images, separate from the assets of earlier exercises.
 gilen:asset("ww1-bolbora/gilen-hd.webp"),
 austria:asset("ww1-bolbora/austria-hd.webp"),
 liga:asset("ww1-bolbora/liga-hd.webp"),
 anexioa:asset("ww1-bolbora/anexioa-hd.webp"),
 independentzia:asset("ww1-bolbora/maroko-hd.svg")
};
function img(src,cls){const i=document.createElement("img");i.src=src;i.className=cls;i.alt="";i.draggable=false;i.decoding="async";return i}
function cloth(src,corner=false){
 const n=document.createElement("span");n.className="wb-cloth"+(corner?" wb-cloth-corner":"");
 n.append(img(src,"wb-flag"));return n;
}
export function crisisVignette(id){
 const v=document.createElement("span");v.className="wb-vignette";v.setAttribute("aria-hidden","true");v.dataset.visual=id;
 const picture=document.createElement("span");picture.className="wb-visual-field";
 v.append(picture);
 // An entire new cutout occupies the same optical field as the former vignette.
 // Preserve the original teaching-source illustrations when the optional pack is absent.
 if(CRISIS_ART[id]){
  v.dataset.generated="true";picture.append(img(CRISIS_ART[id],"wb-cutout wb-generated-cutout"));return v;
 }
 if(id==="austria"||id==="independentzia"){picture.append(cloth(A[id]));return v}
 if(id==="anexioa"){picture.append(img(A.anexioa,"wb-cutout wb-cartoon"),cloth(A.austria,true));return v}
 if(id==="kanporatzea"){picture.append(img(A.liga,"wb-cutout wb-expulsion"));return v}
 if(A[id])picture.append(img(A[id],"wb-cutout"));return v;
}
// Balanced line breaks, with all labels retaining their exact wording.
const LINES=Object.freeze({
 austria:["Austria-Hungariar","Inperioak"],
 gilen:["Gilen II.ak"],
 liga:["Balkanetako","Ligak"],
 anexioa:["Bosnia-Herzegovina","anexionatzea"],
 kanporatzea:["Otomandar Inperioa","kanporatzea"],
 independentzia:["Marokoren","independentzia"]
});
export function crisisLabel(item){
 const n=document.createElement("span");n.className="wb-illustrated-label";
 for(const line of LINES[item.id]||[item.label]){
  const row=document.createElement("span");row.textContent=line;n.append(row);
 }
 return n;
}

// Warm the cache before the selector is opened; no network dependency beyond our repository.
export function preloadCrisisVignettes(){for(const src of Object.values(A)){const i=new Image();i.src=src}}
