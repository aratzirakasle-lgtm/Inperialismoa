// Illustrations from the classroom PDF: Gilen II.a (46), Austria-Hungary (52),
// the two crisis drawings (54), and the Moroccan flag (55).
const asset=path=>new URL("../assets/"+path,import.meta.url).href;
const A={
 gilen:asset("ww1-diplomazia/gilen.webp"),
 austria:asset("ww1-aliantzak/austria.webp"),
 liga:asset("ww1-bolbora/liga.webp"),
 anexioa:asset("ww1-bolbora/anexioa.webp"),
 independentzia:asset("ww1-bolbora/maroko.webp")
};
function img(src,cls){const i=document.createElement("img");i.src=src;i.className=cls;i.alt="";i.draggable=false;return i}
export function crisisVignette(id){
 const v=document.createElement("span");v.className="wb-vignette";v.setAttribute("aria-hidden","true");v.dataset.visual=id;
 if(id==="austria"||id==="independentzia"){v.append(img(A[id],"wb-flag"));return v}
 if(id==="anexioa"){v.append(img(A.anexioa,"wb-cutout wb-cartoon"),img(A.austria,"wb-flag wb-corner-flag"));return v}
 if(id==="kanporatzea"){v.append(img(A.liga,"wb-cutout wb-expulsion"));return v}
 if(A[id])v.append(img(A[id],"wb-cutout"));return v;
}
