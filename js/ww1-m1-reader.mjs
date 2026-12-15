// Read-only historical dossier. Originals, answers and persistence are unchanged.
const node=(tag,cls="",value="")=>{const el=document.createElement(tag);el.className=cls;if(value)el.textContent=value;return el};
const action=(cls,label,fn)=>{const b=node("button",cls,label);b.type="button";b.onclick=fn;return b};
export function openDocumentReader(root,title,render){
 const trigger=document.activeElement,dialog=node("dialog","wa-document-reader wa-dossier");dialog.lang="eu";
 const head=node("header","wa-dossier-head"),titleGroup=node("div","wa-dossier-title");
 titleGroup.append(node("small","wa-dossier-kicker","SOLDADU BATEN EGUNKARIA · 1. MISIOA"));
 const heading=node("h2","",title);heading.id="wa-reader-heading";titleGroup.append(heading);
 dialog.setAttribute("aria-labelledby",heading.id);
 const close=action("wa-reader-close","Itxi ×",()=>dialog.close());head.append(titleGroup,close);
 dialog.append(head);render(dialog);
 dialog.addEventListener("keydown",event=>event.stopPropagation());
 dialog.addEventListener("close",()=>{dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 root.append(dialog);dialog.showModal();close.focus();
}
function crop(image,item,W,H,c=node("canvas")){const [x,y,w,h]=item.crop,sx=image.naturalWidth/W,sy=image.naturalHeight/H;
 const scale=Math.min(2,2048/Math.max(w*sx,h*sy));
 c.width=Math.max(1,Math.round(w*sx*scale));c.height=Math.max(1,Math.round(h*sy*scale));
 c.setAttribute("role","img");c.setAttribute("aria-label",item.label);
 const ctx=c.getContext("2d");if(ctx){ctx.imageSmoothingQuality="high";ctx.drawImage(image,x*sx,y*sy,w*sx,h*sy,0,0,c.width,c.height)}
 return c;
}
export function documentGallery(root,image,documents,W,H,{title="Ikerketa-agiriak",subtitle="Aztertu jatorrizko irudiak",initial=0}={}){
 if(!image.complete||!image.naturalWidth||!documents.length)return;
 openDocumentReader(root,title,dialog=>{
  const layout=node("div","wa-dossier-layout"),index=node("nav","wa-dossier-index"),work=node("section","wa-dossier-work");
  index.setAttribute("aria-label","Agirien aurkibidea");
  index.append(node("div","wa-index-heading","AGIRIAK · "+String(documents.length).padStart(2,"0")));
  const figures=[],tabs=[];
  const meta=node("div","wa-dossier-meta"),position=node("span","wa-dossier-position"),label=node("strong","wa-dossier-label");
  meta.append(position,label);
  const stack=node("div","wa-dossier-stack");
  documents.forEach((item,i)=>{
   const tab=action("wa-dossier-tab", "",()=>show(i));tab.append(node("span","wa-tab-number",String(i+1).padStart(2,"0")),node("span","",item.label));index.append(tab);tabs.push(tab);
   const f=node("figure","wa-dossier-sheet");const canvas=node("canvas");canvas.setAttribute("role","img");canvas.setAttribute("aria-label",item.label);f.append(canvas,node("figcaption","",item.label));stack.append(f);figures.push(f);
  });
  const foot=node("div","wa-dossier-controls");
  const prev=action("wa-dossier-button","← Aurrekoa",()=>show(current-1)),next=action("wa-dossier-button","Hurrengoa →",()=>show(current+1));
  const zoom=action("wa-dossier-button","Handitu ＋",()=>{const enlarged=stack.classList.toggle("wa-zoomed");zoom.textContent=enlarged?"Egokitu −":"Handitu ＋";zoom.setAttribute("aria-pressed",String(enlarged))});zoom.setAttribute("aria-pressed","false");
  foot.append(prev,zoom,next);work.append(meta,stack,foot);layout.append(index,work);
  dialog.append(layout,node("p","wa-dossier-note",subtitle+" · Jatorrizko irudiaren ebakina"));
  let current=0;
  function show(i){current=Math.max(0,Math.min(documents.length-1,i));const canvas=figures[current].querySelector("canvas");if(!canvas.dataset.painted){crop(image,documents[current],W,H,canvas);canvas.dataset.painted="true"}figures.forEach((f,j)=>f.hidden=j!==current);tabs.forEach((t,j)=>t.setAttribute("aria-pressed",String(j===current)));position.textContent=String(current+1).padStart(2,"0")+" / "+String(documents.length).padStart(2,"0");label.textContent=documents[current].label;prev.disabled=current===0;next.disabled=current===documents.length-1;stack.classList.remove("wa-zoomed");stack.scrollTo(0,0);zoom.textContent="Handitu ＋";zoom.setAttribute("aria-pressed","false")}
  dialog.addEventListener("keydown",event=>{if(event.target.closest("button")&&["ArrowLeft","ArrowRight"].includes(event.key)){event.preventDefault();show(current+(event.key==="ArrowRight"?1:-1));tabs[current].focus({preventScroll:true})}});
  show(initial);
 });
}
export function newspaperReader(root,image,item,W,H,article){
 if(!image.complete||!image.naturalWidth)return;
 openDocumentReader(root,"Sarajevoko albistea",dialog=>{
  const spread=node("div","wa-news-spread"),f=node("figure","wa-dossier-sheet");
  f.append(crop(image,item,W,H),node("figcaption","","Jatorrizko irudiaren ebakina · Fikzio didaktikoa"));
  const text=node("article","wa-news-text");
  text.append(node("div","wa-news-masthead","LE JOURNAL DE PARIS"),node("div","wa-news-date","1914ko ekainaren 29a · Fikzio didaktikoa"),node("h3","","Sarajevoko albistea"),node("p","",article));
  spread.append(f,text);dialog.append(spread);
 });
}
