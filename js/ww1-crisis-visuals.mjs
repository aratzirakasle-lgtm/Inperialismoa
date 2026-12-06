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
export function crisisVignette(id){
 const v=document.createElement("span");v.className="wb-vignette";v.setAttribute("aria-hidden","true");v.dataset.visual=id;
 if(id==="austria"||id==="independentzia"){v.append(img(A[id],"wb-flag"));return v}
 if(id==="anexioa"){v.append(img(A.anexioa,"wb-cutout wb-cartoon"),img(A.austria,"wb-flag wb-corner-flag"));return v}
 if(id==="kanporatzea"){v.append(img(A.liga,"wb-cutout wb-expulsion"));return v}
 if(A[id])v.append(img(A[id],"wb-cutout"));return v;
}

// Warm the cache before the selector is opened; no network dependency beyond our repository.
export function preloadCrisisVignettes(){for(const src of Object.values(A)){const i=new Image();i.src=src}}
