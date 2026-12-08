// Interactive overlays on the approved original artwork; coordinates refer to its 1672 × 880 body.
const headerArtwork=new URL("../assets/europa-bolbora-upela.webp",import.meta.url).href;
const bodyArtwork=new URL("../assets/balkanetako-gerrak-kontzeptua.png",import.meta.url).href;
const W=1672,H=880;
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(label,callback){const n=el("button","wa-static-back",label);n.type="button";n.addEventListener("click",()=>callback?.());return n}
function box(n,[x,y,w,h]){Object.assign(n.style,{position:"absolute",left:100*x/W+"%",top:100*y/H+"%",width:100*w/W+"%",height:100*h/H+"%"});return n}
export function showBalkanPreview(root,{onBack,onExit,onNext}={}){
 const stage=el("div","wa-static-stage wa-crisis-stage wa-balkan-stage");
 Object.assign(stage.style,{overflow:"hidden",background:"#422618"});
 const header=el("div","wa-balkan-header");
 Object.assign(header.style,{position:"absolute",inset:"0 0 auto",height:"19.2%",overflow:"hidden"});
 const top=el("img","");top.alt="Soldadu baten egunkaria · 1. misioa · 4. ariketa · Europa, bolbora-upela";top.draggable=false;
 Object.assign(top.style,{display:"block",width:"100%",height:"auto",pointerEvents:"none"});header.append(top);
 const art=el("img","wa-static-art wa-balkan-art");
 art.alt="3. oroitzapena · Balkanetako Gerrak (1912–1913). 1912–1913an Balkanetako Ligak Otomandar Inperioari eraso zion, eta hark Europan zituen lurralde gehienak galdu zituen.";art.draggable=false;
 Object.assign(art.style,{position:"absolute",left:"0",top:"19.2%",width:"100%",height:"80.8%",objectFit:"fill"});
 const overlay=el("div","bk-overlay");
 Object.assign(overlay.style,{position:"absolute",left:"0",top:"19.2%",width:"100%",height:"80.8%",zIndex:"30",pointerEvents:"auto",containerType:"inline-size"});
 const css=el("style","");
 css.textContent=`
 .bk-overlay .bk-hit{appearance:none;display:block;margin:0;padding:0;border:2px solid #a3692180;border-radius:8px;background:transparent;pointer-events:auto;box-shadow:none;cursor:pointer;color:#fff4d3;touch-action:manipulation}
 .bk-overlay .bk-hit:not(:disabled){pointer-events:auto}
 .bk-overlay .bk-hit:hover:not(:disabled){background:#fff1b320;border-color:#f8e0a2}
 .bk-overlay .bk-hit:focus-visible,.bk-overlay input:focus-visible{outline:3px solid #fff4d3;outline-offset:2px}
 .bk-overlay .bk-hit[aria-pressed=true]{border:3px solid #a36921;box-shadow:inset 0 0 0 2px #fff3c2,0 0 0 2px #613a1d;background:#f8d67825}
 .bk-overlay .bk-hit[data-result=correct]{border-color:#426b36;background:#63874730;box-shadow:inset 0 0 0 2px #e5f0cc}
 .bk-overlay .bk-hit[data-result=wrong]{border-color:#982e25;background:#a32e2533;box-shadow:inset 0 0 0 2px #ffd6b7}
 .bk-overlay .bk-mark{position:absolute;right:3%;top:3%;display:grid;place-items:center;min-width:1.9cqw;height:1.9cqw;padding:0 .2cqw;border:1px solid #f4e3b2;border-radius:50%;font:bold 1.35cqw Georgia,serif;background:#80521c;color:#fff4d3;pointer-events:none}
 .bk-overlay [data-result=correct] .bk-mark{background:#426b36}.bk-overlay [data-result=wrong] .bk-mark{background:#982e25}
 .bk-overlay .bk-action:disabled{cursor:not-allowed;background:#2e1e1547}
 .bk-overlay .bk-range{pointer-events:auto;position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:.001;cursor:ew-resize;touch-action:pan-y;z-index:4}
 .bk-overlay .bk-mapframe:focus-within{outline:3px solid #fff4d3;outline-offset:2px}
 .bk-overlay .bk-year{position:absolute;top:0;bottom:0;display:grid;place-content:center;text-align:center;padding:1%;font:bold 1.6cqw Georgia,serif;color:#59351f;line-height:1.2;background:linear-gradient(125deg,#d9bb84,#f4dfb0,#d6b17b)}
 .bk-overlay .bk-year small{font-size:.92cqw;font-weight:normal}
 `;
 const bar=el("footer","wr-toolbar wa-crisis-toolbar");
 const back=button("← 1908",onBack),exit=button("Operazio gelara",onExit);
 const status=el("p","wr-status","Irudia kargatzen…");status.setAttribute("role","status");status.setAttribute("aria-live","polite");bar.append(back,status,exit);
 let loaded=0,failed=false,selected={7:null,9:null},position=50,visited=false,checked=false,passed=false;
 const choices=[];
 const groups=[
 [7,[[747,86,260,160,"liga","Balkanetako Liga"],[1033,87,250,159,"austria","Austria-Hungariar Inperioa"],[1308,87,250,159,"errusia","Errusiar Inperioa"]]],
 [9,[[780,614,230,142,"otomandar","Otomandar Inperioa"],[1046,614,235,142,"austria","Austria-Hungariar Inperioa"],[1313,614,231,142,"errusia","Errusiar Inperioa"]]]
 ];
 const correct={7:"liga",9:"otomandar"};
 function hit(rect,label,cb){const b=el("button","bk-hit");b.type="button";b.setAttribute("aria-label",label);b.title=label;b.addEventListener("click",cb);overlay.append(box(b,rect));return b}
 for(const [q,items] of groups){for(const [x,y,w,h,id,label] of items){
  const b=hit([x,y,w,h],q+". "+label,()=>{selected[q]=id;checked=false;passed=false;render()});
  b.dataset.balkanQuestion=String(q);b.dataset.balkanAnswer=id;
  const mark=el("span","bk-mark","");mark.setAttribute("aria-hidden","true");b.append(mark);choices.push({q,id,b,mark});
 }}
 // Compare the two original map crops in a single, aligned viewport. The printed
 // map stays untouched until the learner interacts with the native range control.
 const mapframe=box(el("div","bk-mapframe"),[737,350,822,192]);mapframe.style.pointerEvents="auto";overlay.append(mapframe);
 const hint=el("span","bk-map-hint","↔");hint.setAttribute("aria-hidden","true");Object.assign(hint.style,{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",border:"2px solid #875b32",borderRadius:"50%",width:"3.2cqw",height:"3.2cqw",display:"grid",placeItems:"center",background:"#f3dcab",color:"#5b3924",font:"bold 1.8cqw Georgia,serif",boxShadow:"0 2px 4px #392414",pointerEvents:"none",zIndex:"3"});mapframe.append(hint);
 const scene=el("div","bk-map-scene");scene.hidden=true;Object.assign(scene.style,{position:"absolute",inset:"0",overflow:"hidden",background:"#e8cea0",pointerEvents:"none"});mapframe.append(scene);
 const leftYear=el("div","bk-year","1911");leftYear.append(el("small","","Lehen"));Object.assign(leftYear.style,{left:"0",width:"24%"});scene.append(leftYear);
 const rightYear=el("div","bk-year","1913");rightYear.append(el("small","","Ondoren"));Object.assign(rightYear.style,{right:"0",width:"24%"});scene.append(rightYear);
 const view=el("div","bk-map-view");Object.assign(view.style,{position:"absolute",left:"24%",width:"52%",height:"100%",overflow:"hidden"});scene.append(view);
 function cropMap(x,y,w,h){const wrap=el("div","bk-map-layer");Object.assign(wrap.style,{position:"absolute",inset:"0",overflow:"hidden"});const im=el("img","");im.alt="";im.draggable=false;im.src=bodyArtwork;Object.assign(im.style,{position:"absolute",maxWidth:"none",maxHeight:"none",width:100*W/w+"%",height:100*H/h+"%",left:-100*x/w+"%",top:-100*y/h+"%"});wrap.append(im);return wrap}
 const after=cropMap(1167,350,392,192),before=cropMap(737,350,414,192);view.append(after,before);
 const seam=el("div","bk-seam");Object.assign(seam.style,{position:"absolute",top:"0",bottom:"0",width:"3px",background:"#f7e5b9",boxShadow:"0 0 3px #332015",transform:"translateX(-50%)"});
 const knob=el("span","","↔");Object.assign(knob.style,{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",border:"2px solid #875b32",borderRadius:"50%",width:"3.2cqw",height:"3.2cqw",display:"grid",placeItems:"center",background:"#f3dcab",color:"#5b3924",font:"bold 1.8cqw Georgia,serif",boxShadow:"0 2px 4px #392414"});seam.append(knob);view.append(seam);
 const range=el("input","bk-range");range.type="range";range.min="0";range.max="100";range.step="1";range.value="50";range.setAttribute("aria-label","8. Otomandar Inperioaren lurraldea: 1911 eta 1913 alderatu");range.dataset.balkanSlider="";mapframe.append(range);
 Object.assign(range.style,{left:"24%",width:"52%"});
 function compare(){hint.hidden=true;scene.hidden=false;before.style.clipPath="inset(0 "+(100-position)+"% 0 0)";seam.style.left=position+"%";range.setAttribute("aria-valuetext",position+"% 1911 · "+(100-position)+"% 1913")}
 range.addEventListener("input",()=>{position=Number(range.value);visited=true;compare();render()});
 range.addEventListener("focus",()=>{if(!scene.hidden)return;compare()});
 const printedBack=hit([67,793,286,77],"Aurreko oroitzapena (1908)",onBack);printedBack.dataset.balkanBack="";
 const verify=hit([640,794,270,77],"Egiaztatu",()=>{if(!ready())return;checked=true;passed=selected[7]===correct[7]&&selected[9]===correct[9];render()});verify.classList.add("bk-action");verify.dataset.balkanVerify="";
 const reset=hit([982,806,194,52],"Berriz saiatu",()=>{selected={7:null,9:null};position=50;visited=false;checked=false;passed=false;range.value="50";scene.hidden=true;hint.hidden=false;render()});reset.dataset.balkanReset="";
 const next=hit([1320,794,301,77],"Hurrengo urratsa (Azken hausnarketa)",()=>{if(passed&&onNext)onNext()});next.classList.add("bk-action");next.dataset.balkanNext="";
 function ready(){return loaded===2&&!failed&&!!selected[7]&&!!selected[9]&&visited}
 function render(){
  const active=loaded===2&&!failed;
  for(const {q,id,b,mark} of choices){const sel=selected[q]===id;b.disabled=!active;b.setAttribute("aria-pressed",String(sel));if(checked&&sel)b.dataset.result=id===correct[q]?"correct":"wrong";else delete b.dataset.result;mark.hidden=false;mark.textContent=sel?(checked?(id===correct[q]?"✓":"×"):"●"):"○"}
  range.disabled=!active;verify.disabled=!ready();reset.disabled=!active;next.disabled=!passed||!onNext;
  const count=Number(!!selected[7])+Number(visited)+Number(!!selected[9]);
  status.textContent=failed?"Irudia ezin izan da kargatu.":!active?"Irudia kargatzen…":passed?"✓ Bikain! Balkanetako Gerrak gaindituta."+(onNext?"":" Azken hausnarketaren orria ez dago lotuta."):checked?"Berrikusi gorriz markatutako erantzuna eta saiatu berriz.":"1912–1913 · Interaktiboa · "+count+"/3 galdera beteta"+(visited?" · Mapa alderatuta.":" · Mugitu maparen graduatzailea.");
  status.classList.toggle("success",passed);
 }
 stage.append(header,art,overlay,css);root.setAttribute("aria-label","4. ariketa · 3. oroitzapena · Balkanetako Gerrak");root.replaceChildren(stage,bar);
 const completed=new Set();
 function imageReady(im){if(completed.has(im))return;completed.add(im);loaded=completed.size;render()}
 function loadArtwork(im,src){im.addEventListener("load",()=>imageReady(im),{once:true});im.addEventListener("error",()=>{failed=true;render()},{once:true});im.src=src;if(im.complete&&im.naturalWidth>0)imageReady(im)}
 loadArtwork(top,headerArtwork);loadArtwork(art,bodyArtwork);
 const escape=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();onBack?.()}};stage.addEventListener("keydown",escape);bar.addEventListener("keydown",escape);
 render();back.focus({preventScroll:true});
}
