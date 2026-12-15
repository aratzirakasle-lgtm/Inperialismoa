// A read-only native dialog using the same artwork; never stores or grades answers.
export function openDocumentReader(root,title,render){
 const trigger=document.activeElement,dialog=document.createElement("dialog");
 dialog.className="wa-document-reader";dialog.lang="eu";
 const heading=document.createElement("h2");heading.id="wa-reader-heading";heading.textContent=title;
 dialog.setAttribute("aria-labelledby",heading.id);
 const close=document.createElement("button");close.type="button";close.className="wa-reader-close";close.textContent="Itxi ×";
 close.onclick=()=>dialog.close();
 dialog.append(close,heading);render(dialog);
 dialog.addEventListener("keydown",event=>event.stopPropagation());
 dialog.addEventListener("close",()=>{dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 root.append(dialog);dialog.showModal();close.focus();
}
export function documentGallery(root,image,documents,W,H){
 if(!image.complete||!image.naturalWidth)return;
 openDocumentReader(root,"Agiriak · Handitu",dialog=>{
  const grid=document.createElement("div");grid.className="wa-reader-grid"+(documents.length===1?" wa-reader-single":"");
  for(const item of documents){
   const f=document.createElement("figure"),c=document.createElement("canvas"),cap=document.createElement("figcaption");
   const [x,y,w,h]=item.crop,sx=image.naturalWidth/W,sy=image.naturalHeight/H;
   c.width=Math.round(w*sx*2);c.height=Math.round(h*sy*2);
   c.setAttribute("role","img");c.setAttribute("aria-label",item.label);
   const ctx=c.getContext("2d");if(ctx){ctx.imageSmoothingQuality="high";ctx.drawImage(image,x*sx,y*sy,w*sx,h*sy,0,0,c.width,c.height)}
   cap.textContent=item.label;f.append(c,cap);grid.append(f);
  }dialog.append(grid);
 });
}
