// Selector de mundos: solo presentación; la sesión y el progreso pertenecen a app.js.
const ROOT = new URL("../assets/", import.meta.url);
const asset = name => new URL(name,ROOT).href;
const STYLE = `
#world-screen[hidden]{display:none!important}
#world-screen{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;background:#100e0b;color:#f5e1b5;overflow:auto;font-family:Georgia,serif}
#world-screen *,#world-screen *::before,#world-screen *::after{box-sizing:border-box}
.world-stage{position:relative;width:min(100vw,calc(100dvh * var(--ratio)));aspect-ratio:var(--ratio);margin:auto;isolation:isolate;background:#191714}
.world-stage picture,.world-stage picture img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.world-stage picture{position:absolute;inset:0}
.world-screen-title,.world-screen-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#world-screen .world-hotspot{position:absolute;display:block;padding:0;border:0;border-radius:4px;background:transparent;cursor:pointer;box-shadow:none;transform:none;min-height:0;color:inherit}
#world-screen .world-hotspot:hover{outline:2px solid rgba(238,197,126,.6);outline-offset:-3px}
#world-screen .world-hotspot:focus-visible{outline:3px solid #fff0c1;outline-offset:-5px}
#world-screen .world-museum{left:0;top:11%;width:50%;height:89%}
#world-screen .world-war{left:50%;top:11%;width:50%;height:89%}
#world-screen .world-m1{left:18%;top:27%;width:25%;height:18%}
#world-screen .world-m2{left:43%;top:27%;width:26%;height:18%}
#world-screen .world-m3{left:16%;top:47%;width:27%;height:22%}
#world-screen .world-m4{left:43%;top:47%;width:28%;height:22%}
#world-screen .world-honors{left:71%;top:40%;width:20%;height:29%}
#world-screen .world-return{left:1%;top:74%;width:21%;height:8%}
#world-screen .world-controls{position:absolute;top:8px;right:8px;z-index:2;display:flex;gap:6px}
#world-screen .world-small,#world-screen .world-dialog button,#world-back{font:600 14px/1.3 Georgia,serif;color:#f8e6bd;background:#211a12;border:1px solid #b68b49;border-radius:5px;padding:8px 12px;cursor:pointer}
#world-screen .world-small:focus-visible,#world-back:focus-visible{outline:2px solid #fff;outline-offset:3px}
#world-screen .world-fallback{display:none}
#world-screen .world-stage.asset-missing{aspect-ratio:auto;min-height:70vh;max-width:900px;padding:32px}
#world-screen .asset-missing picture{display:none}
#world-screen .asset-missing .world-hotspot{position:relative;inset:auto;width:auto;height:auto;min-height:50px;border:1px solid #b68b49;background:#32291e;padding:12px}
#world-screen .asset-missing .world-fallback{display:block;text-align:center}
#world-screen .asset-missing .world-screen-sr{position:static;clip-path:none;width:auto;height:auto;white-space:normal}
#world-screen .asset-missing .world-targets{display:grid;gap:12px;margin:20px auto;max-width:620px}
#world-screen .world-dialog{border:1px solid #c7a86c;background:#211a12;color:#f8e6bd;border-radius:10px;padding:24px;width:min(92vw,460px);text-align:center}
#world-screen .world-dialog::backdrop{background:#0009}
#world-screen .world-dialog h2{color:inherit;margin:0 0 16px}
#world-screen .world-dialog p{color:inherit}
.world-honor-list{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px 0}
.world-honor-list span{opacity:.6;font-size:24px}
@media(max-width:600px){#world-screen .world-controls{position:fixed;top:4px;right:4px}#world-screen .world-small{font-size:12px;padding:6px 8px}#world-screen .world-hotspot:focus-visible{outline-offset:-2px}}
`;
let host;
let active=null;
let handlers={};
function install(){
 if(host)return host;
 const style=document.createElement("style");style.id="world-selector-style";style.textContent=STYLE;document.head.append(style);
 host=document.createElement("section");host.id="world-screen";host.hidden=true;host.lang="eu";host.setAttribute("aria-label","Munduen aukeraketa");document.body.append(host);
 return host;
}
const hit=(cls,label,action)=>'<button type="button" class="world-hotspot '+cls+'" data-world-action="'+action+'" aria-label="'+label+'"><span class="world-screen-sr">'+label+'</span></button>';
function artwork(name){
 return '<picture><source media="(prefers-reduced-motion: reduce)" srcset="'+asset(name+'.png')+'"><img src="'+asset(name+'.webp')+'" alt="" draggable="false"></picture>';
}
function showInfo(action){
 const dialog=host.querySelector("dialog");
 const title=dialog.querySelector("h2"),body=dialog.querySelector(".world-dialog-body");
 if(action==="honors"){title.textContent="OHOREAK";body.innerHTML='<p>0 / 4 misio osatuta</p><div class="world-honor-list" aria-label="Lau ohore lortzeko"><span>♢</span><span>♢</span><span>♢</span><span>♢</span></div><p>Misioak osatutakoan, hemen agertuko dira lortutako ohoreak.</p>'}
 else{title.textContent=action.slice(-1)+". misioa";body.textContent="Misio hau prestatzen ari gara. Oraindik ez dago eskuragarri."}
 if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
}
export function showWorldScreen(mode,callbacks={}){
 install();handlers=callbacks;
 if(active===mode&&!host.hidden)return;
 active=mode;host.hidden=false;
 const war=mode==="war",name=war?"lehen-mundu-gerra":"selector-mundos";
 const title=war?"Lehen Mundu Gerra · Operazio gela":"Aukeratu zure mundua";
 const targets=war?[
  ...[1,2,3,4].map(n=>hit("world-m"+n,n+". misioa · Prestatzen","mission"+n)),
  hit("world-honors","Ohoreak · Ikusi lortutakoak","honors"),hit("world-return","Aukeratu beste mundu bat","back")
 ].join(""):hit("world-museum","Inperialismoaren garaia · Museo digitala · Sartu","museum")+hit("world-war","Lehen Mundu Gerra · Operazio gela · Sartu","war");
 host.innerHTML='<main class="world-stage" style="--ratio:'+(war?"1.333333":"1.792208")+'"><h1 class="world-screen-title" tabindex="-1">'+title+'</h1>'+artwork(name)+'<div class="world-fallback"><h1>'+title+'</h1><p>Irudiak ezin izan dira kargatu.</p></div><div class="world-targets">'+targets+'</div></main><div class="world-controls"><button type="button" class="world-small" data-world-action="logout">Irten ↗</button></div><dialog class="world-dialog"><h2></h2><div class="world-dialog-body"></div><form method="dialog"><button type="submit">Itxi</button></form></dialog>';
 const image=host.querySelector("img");
 image.addEventListener("error",()=>{const stage=host.querySelector(".world-stage");if(stage)stage.classList.add("asset-missing")},{once:true});
 if(image.complete&&image.naturalWidth===0)host.querySelector(".world-stage").classList.add("asset-missing");
 host.onclick=e=>{
  const action=e.target.closest("[data-world-action]")?.dataset.worldAction;
  if(!action)return;
  if(action==="museum"||action==="war"||action==="back"||action==="logout"){handlers[action]?.();return;}
  showInfo(action);
 };
 host.querySelector("h1").focus({preventScroll:true});
}
export function hideWorldScreen(){if(host){host.querySelector("dialog[open]")?.close();host.hidden=true;active=null;}}
export function mountWorldReturn(onClick){
 install();
 document.getElementById("world-back")?.remove();
 const target=document.querySelector(".c-museo-toolbar-actions")||document.querySelector("#view");
 if(!target)return;
 const b=document.createElement("button");b.id="world-back";b.type="button";b.textContent="← Aldatu mundua";b.addEventListener("click",onClick);target.prepend(b);
}
