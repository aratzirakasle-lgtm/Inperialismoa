import {openWarAlbum} from "./ww1-album-ui.mjs?v=m1-flow2";
import {createWarMission2Sync} from "./ww1-m2-draft-sync.mjs";
import {validWarMission2Draft} from "./ww1-m2-draft-store.mjs";
import {createFormativeQueue,validFormativeEvent} from './ww1-m2-formative.mjs';
import {gradePrefix,recoverWarMission2Grade,recoverWarMission2Seal} from "./ww1-m2-grade-store.mjs";
import {mergeWarMission2Notebook} from "./ww1-m2-draft-merge.mjs";
import {pages as warNotebookPages} from "./ww1-m2-pages.mjs";
// Selector de mundos: solo presentación; la sesión y el progreso pertenecen a app.js.
import {updateSoldierProgress} from "./ww1-soldier-progress.mjs?v=ohoreak1";
const ROOT = new URL("../assets/", import.meta.url);
const asset = name => new URL(name,ROOT).href;
const STYLE = `
#world-screen[hidden]{display:none!important}
#world-screen{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;background:#100e0b;color:#f5e1b5;overflow:auto;font-family:Georgia,serif}
#world-screen *,#world-screen *::before,#world-screen *::after{box-sizing:border-box}
.world-stage{position:relative;width:min(100vw,calc(100dvh * var(--ratio)));aspect-ratio:var(--ratio);margin:auto;isolation:isolate;background:#191714}
.world-stage picture,.world-stage picture img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
.world-stage picture{position:absolute;inset:0}
#world-screen .world-hd-frame{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;display:block}
#world-screen .asset-missing .world-hd-frame{display:none}
#world-screen .war-hotspots{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
#world-screen .war-hotspots .interactive{pointer-events:visibleFill;cursor:pointer;outline:none}
#world-screen .war-hotspots .hit{fill:transparent;stroke:none}
#world-screen .war-hotspots .glow{pointer-events:none;fill:none;stroke:#ffd69c;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;opacity:0;filter:drop-shadow(0 0 2px #fff3cc) drop-shadow(0 0 5px #ffa542) drop-shadow(0 0 10px #e37b20);transition:opacity .19s ease}
#world-screen .war-hotspots .interactive:hover .glow,#world-screen .war-hotspots .interactive:focus-visible .glow{opacity:1}
#world-screen .war-hotspots .interactive:active .glow{stroke-width:4}
#world-screen .war-hotspots .notebookGlow{stroke-width:4;filter:drop-shadow(0 0 2px #fff3cc) drop-shadow(0 0 5px #ffa542) drop-shadow(0 0 9px #e37b20)}
#world-screen .war-hotspots .buttonGlow{stroke:#ffda8f;filter:drop-shadow(0 0 2px #fff7d8) drop-shadow(0 0 7px #ffbf58) drop-shadow(0 0 14px #ff8a24)}
#world-screen .world-hotspot.world-war-fallback{display:none}
#world-screen .asset-missing .war-hotspots{display:none}
#world-screen .asset-missing .world-hotspot.world-war-fallback{display:block}
@media(prefers-reduced-motion:reduce){#world-screen .war-hotspots .glow{transition:none}}
#world-screen .world-small[aria-pressed=true]{border-color:#f8e6bd}

.world-screen-title,.world-screen-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#world-screen .world-hotspot{position:absolute;display:block;padding:0;border:0;border-radius:4px;background:transparent;cursor:pointer;box-shadow:none;transform:none;min-height:0;color:inherit}
#world-screen .world-hotspot:hover{outline:2px solid rgba(238,197,126,.6);outline-offset:-3px}
#world-screen .world-hotspot:focus-visible{outline:3px solid #fff0c1;outline-offset:-5px}
/* Los botones están pintados en la base original de 1672 × 941. */
#world-screen .world-entry{top:86.07864%;width:17.76316%;height:9.13921%;border-radius:0}
#world-screen .world-museum{left:18.30144%}
#world-screen .world-war{left:65.07177%}
#world-screen .world-entry:hover,#world-screen .world-entry:focus-visible{outline:none}
#world-screen .world-entry-border{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
#world-screen .world-entry-glow{fill:none;stroke:#ffe1a0;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round;opacity:0;filter:drop-shadow(0 0 2px #fff3cc) drop-shadow(0 0 5px #ffb34e) drop-shadow(0 0 10px #e88727);transition:opacity .18s ease}
#world-screen .world-entry:hover .world-entry-glow,#world-screen .world-entry:focus-visible .world-entry-glow,#world-screen .world-entry:active .world-entry-glow{opacity:1}
#world-screen .asset-missing .world-entry-border{display:none}
#world-screen .asset-missing .world-entry:focus-visible{outline:2px solid #fff0c1}
@media(prefers-reduced-motion:reduce){#world-screen .world-entry-glow{transition:none}}
#world-screen .world-m1{left:18%;top:27%;width:25%;height:18%}
#world-screen .world-m2{left:43%;top:27%;width:26%;height:18%}
#world-screen .world-m3{left:16%;top:47%;width:27%;height:22%}
#world-screen .world-m4{left:43%;top:47%;width:28%;height:22%}
#world-screen .world-hotspot.world-honors{left:71%;top:40%;width:20%;height:29%}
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
#world-screen .world-dialog.soldier-dialog{width:min(96vw,calc((100dvh - 112px) * 1.4133),1491px);max-width:96vw;max-height:96dvh;padding:12px;overflow:auto;background:#18130e;border-color:#bc995b;box-shadow:0 12px 50px #000b}
#world-screen .soldier-dialog h2{font-size:clamp(15px,2vw,24px);margin:0 0 8px;letter-spacing:.04em}
#world-screen .soldier-dialog .soldier-image{display:block;width:100%;height:auto;margin:auto;border-radius:4px}
#world-screen .soldier-dialog .soldier-sheet{position:relative;container-type:inline-size}
#world-screen .soldier-dialog .soldier-sheet[hidden],#world-screen .soldier-dialog .soldier-image[hidden],#world-screen .soldier-dialog .soldier-fallback[hidden]{display:none}
#world-screen .soldier-sheet>.soldier-stamps{position:absolute;left:25.5%;top:53.3%;width:67.2%;height:22.15%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:stretch;gap:1.5cqw;padding:.15cqw .65cqw;background:radial-gradient(ellipse at 30% 20%,#ebcd9d 0,transparent 68%),radial-gradient(ellipse at 85% 85%,#cda36c 0,transparent 80%),#dfbb88;color:#503019;isolation:isolate}
#world-screen .soldier-sheet>.soldier-stamps::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.38' numOctaves='4' stitchTiles='stitch' seed='8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)' opacity='.48'/%3E%3C/svg%3E");background-size:18cqw;mix-blend-mode:multiply;opacity:.38}
#world-screen .soldier-sheet>.soldier-stamps::after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 1.1cqw #a9783b22;z-index:-1}
#world-screen .soldier-stamp-slot{display:flex;flex-direction:column;justify-content:center;align-items:center;min-width:0;gap:.12cqw;line-height:1.1;text-align:center}
#world-screen .soldier-earned-seal,#world-screen .soldier-empty-seal{width:12.3cqw;height:11.7cqw;flex:none}
#world-screen .soldier-earned-seal{display:block;overflow:hidden;mix-blend-mode:multiply;opacity:.96;filter:contrast(1.035)}
#world-screen .soldier-stamp-slot.is-earned .soldier-mission-label{color:#5c361f}
#world-screen .soldier-stamp-slot.is-earned time{mix-blend-mode:multiply}
#world-screen .soldier-empty-seal{width:10.4cqw;height:10.4cqw;border:2px dashed #87653d9c;border-radius:50%;box-shadow:inset 0 0 0 .45cqw #dfbb8840,inset 0 0 0 .55cqw #8a653d5c;display:grid;place-items:center;margin:.4cqw 0;color:#86653f}
#world-screen .soldier-empty-seal span{font-size:2.7cqw;font-weight:bold;opacity:.5}
#world-screen .soldier-mission-label{font-size:1.35cqw;letter-spacing:.03em}
#world-screen .soldier-stamp-slot time{display:flex;flex-direction:column;font-size:1.13cqw;font-weight:700;color:#702b22;white-space:nowrap;line-height:1.12;font-variant-numeric:tabular-nums}
#world-screen .soldier-pending-text{font-size:1.12cqw;color:#75512e;letter-spacing:.03em}
#world-screen .soldier-sheet>.soldier-progress-count{position:absolute;left:40.9%;top:77%;width:35.8%;height:4%;display:grid;place-items:center;background:linear-gradient(90deg,#79351f,#63291c 50%,#79351f);color:#f7d995;font-size:2.15cqw;line-height:1;letter-spacing:.045em;font-weight:700;text-shadow:0 1px 2px #35130a;white-space:nowrap}
#world-screen .soldier-fallback .soldier-stamps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;container-type:inline-size}
#world-screen .soldier-fallback .soldier-empty-seal,#world-screen .soldier-fallback .soldier-earned-seal{width:16cqw;height:16cqw}
#world-screen .soldier-fallback .soldier-mission-label,#world-screen .soldier-fallback .soldier-pending-text,#world-screen .soldier-fallback .soldier-stamp-slot time{font-size:2cqw}
#world-screen .soldier-fallback .soldier-progress-count{display:block;text-align:center;margin:12px 0;font-weight:bold}
#world-screen .soldier-dialog .soldier-fallback{color:#362513;background:#e4cda2;padding:clamp(12px,3vw,32px);border:2px solid #9a7441;text-align:left;border-radius:4px}
#world-screen .soldier-fallback h3{margin:0 0 10px;color:inherit}
#world-screen .soldier-fallback dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
#world-screen .soldier-fallback dl div{border-bottom:1px solid #9a7441;padding:5px}
#world-screen .soldier-fallback dt{font-weight:bold}
#world-screen .soldier-fallback dd{margin:2px 0 0}
#world-screen .soldier-fallback .world-honor-list span{font-size:14px;text-align:center;border:1px dashed #765734;border-radius:5px;padding:8px 2px}
#world-screen .soldier-dialog form{margin-top:8px}
#world-screen .soldier-dialog .soldier-caption{font-size:12px;margin:6px 0;opacity:.85}
@media(max-width:600px){#world-screen .world-dialog.soldier-dialog{width:96vw;padding:8px}#world-screen .soldier-fallback dl{grid-template-columns:1fr}}
.world-honor-list{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px 0}
.world-honor-list span{opacity:.6;font-size:24px}
@media(max-width:600px){#world-screen .world-controls{position:fixed;top:4px;right:4px}#world-screen .world-small{font-size:12px;padding:6px 8px}#world-screen .world-hotspot:focus-visible{outline-offset:-2px}}

/* Keep the original soldier portrait and identity; replace the printed awards panel only. */
#world-screen .jean-archive-patch{position:absolute;left:25.1%;top:49.5%;width:68.1%;height:33.1%;display:flex;align-items:stretch;background:radial-gradient(ellipse at 30% 20%,#ead0a4 0,transparent 70%),radial-gradient(ellipse at 85% 85%,#cda36c 0,transparent 80%),#dfbb88;box-shadow:inset 0 0 1.1cqw #a9783b44;color:#503019;padding:.7cqw 1cqw;isolation:isolate;text-align:left}
#world-screen .jean-archive-patch::before,#world-screen .honors-album::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.38' numOctaves='4' stitchTiles='stitch' seed='8'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)' opacity='.48'/%3E%3C/svg%3E");background-size:180px;mix-blend-mode:multiply;opacity:.34}
#world-screen .jean-archive{width:100%;display:flex;flex-direction:column;justify-content:space-between;color:#4e301d;gap:.45cqw}
#world-screen .jean-archive h3{margin:0;text-align:center;letter-spacing:.08em;font-size:1.55cqw;border-bottom:1px solid #91683c;padding-bottom:.35cqw;color:#713728}
#world-screen .jean-keepsakes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.9cqw}
#world-screen .jean-keepsakes article{display:flex;flex-direction:column;align-items:center;text-align:center;gap:.24cqw;padding:.45cqw .25cqw;border:1px solid #93704388;border-radius:2px;box-shadow:inset 0 0 .4cqw #9a6b3444;background:#e8c99a55}
#world-screen .keepsake-icon{font-size:2.5cqw;line-height:1;color:#805234}
#world-screen .jean-keepsakes strong{font-size:1.25cqw;line-height:1.1}
#world-screen .jean-keepsakes small{font-size:1.04cqw;font-style:italic;line-height:1.1}
#world-screen .jean-archive blockquote{margin:.25cqw 0 0;padding:.5cqw 1cqw;border-top:1px solid #91683c;color:#62402a;font-size:1.25cqw;line-height:1.28;font-style:italic}
#world-screen .jean-archive cite{display:block;text-align:right;font-size:1.03cqw;margin-top:.25cqw}
#world-screen .soldier-fallback .jean-archive{container-type:inline-size}
#world-screen .soldier-fallback .jean-archive h3{font-size:clamp(16px,2.4cqw,26px)}
#world-screen .soldier-fallback .jean-keepsakes strong{font-size:clamp(12px,1.8cqw,20px)}
#world-screen .soldier-fallback .jean-keepsakes small,#world-screen .soldier-fallback .jean-archive cite{font-size:clamp(11px,1.4cqw,16px)}
#world-screen .soldier-fallback .jean-archive blockquote{font-size:clamp(14px,2cqw,22px)}
#world-screen .world-dialog.honors-dialog{width:min(94vw,960px);max-width:94vw}
#world-screen .honors-album{position:relative;container-type:inline-size;isolation:isolate;padding:4%;border:5px double #815832;border-radius:4px;background:radial-gradient(ellipse at 45% 20%,#efdbb4 0,transparent 75%),#d3ad79;color:#51311e;box-shadow:inset 0 0 26px #8e633e88}
#world-screen .honors-album header{border-bottom:2px solid #946637;padding-bottom:2%;margin-bottom:3%;color:#65341f}
#world-screen .honors-album header span{font-size:1.7cqw;letter-spacing:.15em}
#world-screen .honors-album h3{font-size:4cqw;margin:1% 0;letter-spacing:.08em;color:#752b22}
#world-screen .honors-album header p{font-size:2.2cqw;margin:0;font-style:italic}
#world-screen .honors-album .soldier-stamps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.5cqw;min-height:29cqw}
#world-screen .honors-album .soldier-stamp-slot{padding:1cqw .2cqw;border:1px solid #9a714c77;gap:.9cqw;background:#f4dfb322}
#world-screen .honors-album .soldier-earned-seal,#world-screen .honors-album .soldier-empty-seal{width:18cqw;height:18cqw}
#world-screen .honors-album .soldier-empty-seal span{font-size:4cqw}
#world-screen .honors-album .soldier-mission-label{font-size:2.1cqw}
#world-screen .honors-album .soldier-pending-text,#world-screen .honors-album .soldier-stamp-slot time{font-size:1.75cqw}
#world-screen .honors-album .soldier-progress-count{margin:3% auto 1%;padding:1.4% 2%;background:#743b29;color:#f5ddb0;font-size:2.4cqw;font-weight:bold;letter-spacing:.05em}
#world-screen .honors-album .soldier-caption{color:#654a32;font-size:1.75cqw;opacity:1}
@media(max-width:600px){#world-screen .honors-album .soldier-stamps{grid-template-columns:repeat(2,minmax(0,1fr))}#world-screen .honors-album .soldier-earned-seal,#world-screen .honors-album .soldier-empty-seal{width:29cqw;height:29cqw}#world-screen .honors-album .soldier-mission-label,#world-screen .honors-album .soldier-pending-text,#world-screen .honors-album .soldier-stamp-slot time{font-size:3cqw}}
`;
let host;
let active=null;
let handlers={};
let objectURLs=[];
let artworkGeneration=0;
function releaseArtwork(){artworkGeneration++;for(const url of objectURLs)URL.revokeObjectURL(url);objectURLs=[];}
async function loadSplitImage(img,parts,missing){const generation=artworkGeneration;try{const buffers=await Promise.all(parts.map(async part=>{const response=await fetch(asset(part));if(!response.ok)throw Error('Asset '+part);return response.arrayBuffer()}));if(generation!==artworkGeneration||!img.isConnected)return;const url=URL.createObjectURL(new Blob(buffers,{type:'image/webp'}));objectURLs.push(url);img.src=url;}catch{if(generation===artworkGeneration)missing();}}
function install(){
 if(host)return host;
 const style=document.createElement("style");style.id="world-selector-style";style.textContent=STYLE;document.head.append(style);
 host=document.createElement("section");host.id="world-screen";host.hidden=true;host.lang="eu";host.setAttribute("aria-label","Munduen aukeraketa");document.body.append(host);
 return host;
}
const hit=(cls,label,action)=>'<button type="button" class="world-hotspot '+cls+'" data-world-action="'+action+'" aria-label="'+label+'"><span class="world-screen-sr">'+label+'</span></button>';
const entryHit=(cls,label,action)=>'<button type="button" class="world-hotspot world-entry '+cls+'" data-world-action="'+action+'" aria-label="'+label+'"><span class="world-screen-sr">'+label+'</span><svg class="world-entry-border" viewBox="0 0 297 86" preserveAspectRatio="none" aria-hidden="true"><path class="world-entry-glow" d="M 19 2 H 277 Q 282 13 295 19 V 66 Q 282 71 276 84 H 20 Q 14 72 2 66 V 19 Q 14 13 19 2 Z"/></svg></button>';
const WAR_ART = "lehen-mundu-gerra-interactivo.gif";
const WAR_HOTSPOTS = "<svg class=\"war-hotspots\" viewBox=\"0 0 1408 1056\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"Operazio gelako objektuak\"><g class=\"interactive helmet\" data-world-action=\"helmet\" id=\"helmet\" role=\"button\" tabindex=\"0\" aria-label=\"Kaskoa: klik egin\" aria-haspopup=\"dialog\">\n    <path class=\"hit\" d=\"M -10 452 C 1 415 29 389 66 377 C 82 372 98 370 104 371 C 107 367 115 369 119 373 C 155 375 186 389 204 411 C 222 432 223 452 242 467 C 252 475 269 482 272 491 C 273 496 260 502 246 506 C 197 522 138 534 79 541 C 48 544 18 547 -10 545 Z\"/>\n    <path class=\"glow\" d=\"M -10 452 C 1 415 29 389 66 377 C 82 372 98 370 104 371 C 107 367 115 369 119 373 C 155 375 186 389 204 411 C 222 432 223 452 242 467 C 252 475 269 482 272 491 C 273 496 260 502 246 506 C 197 522 138 534 79 541 C 48 544 18 547 -10 545\"/>\n  </g>\n  <defs><clipPath id=\"notebookClip\"><path d=\"M 1013 445 Q 1014 432 1029 430 L 1208 424 Q 1218 424 1221 437 L 1250 683 Q 1253 694 1242 696 L 1027 701 Q 1011 701 1011 687 Z\"/></clipPath></defs>\n  <g class=\"interactive notebook world-honors\" data-world-action=\"honors\" id=\"notebook\" role=\"button\" tabindex=\"0\" aria-label=\"Ohoreak koadernoa: klik egin\" aria-haspopup=\"dialog\">\n    <path class=\"hit\" d=\"M 1013 445 Q 1014 432 1029 430 L 1208 424 Q 1218 424 1221 437 L 1250 683 Q 1253 694 1242 696 L 1027 701 Q 1011 701 1011 687 Z\"/>\n    <g clip-path=\"url(#notebookClip)\" style=\"pointer-events:none\"><path class=\"glow notebookGlow\" d=\"M 1013 445 Q 1014 432 1029 430 L 1208 424 Q 1218 424 1221 437 L 1250 683 Q 1253 694 1242 696 L 1027 701 Q 1011 701 1011 687 Z\"/></g>\n  </g>\n  <g class=\"interactive cta\" data-world-action=\"honors\" id=\"cta\" role=\"button\" tabindex=\"0\" aria-label=\"Klik egin botoia\" aria-haspopup=\"dialog\">\n    <rect class=\"hit\" x=\"1068\" y=\"644\" rx=\"17\" ry=\"17\" width=\"134\" height=\"33\"/>\n    <rect class=\"glow buttonGlow\" x=\"1068\" y=\"644\" rx=\"17\" ry=\"17\" width=\"134\" height=\"33\"/>\n  </g></svg>";
function artwork(name){
 if(name==="selector-mundos")return '<iframe class="world-hd-frame" src="'+asset("selector-mundos-hd.html")+'" title="Aukeratu zure mundua" aria-hidden="true" tabindex="-1" sandbox="allow-same-origin"></iframe>';
 return '<picture><img src="'+asset(WAR_ART)+'" alt="Lehen Mundu Gerrako operazio gela, lau misio eta ohoreak" draggable="false"></picture>'+WAR_HOTSPOTS;
}
function openMission2(){
 if(handlers.warPreview){
  import("./ww1-m2-preview.mjs?v=cartelas1").then(({openPreview})=>{
   if(handlers.warPreview&&active==="war")openPreview(host,()=>{});
  });
  return;
 }
 if(host.querySelector(".ww1-m2-frame")||host.dataset.ww1M2Opening==="true")return;
 host.dataset.ww1M2Opening="true";
 const trigger=document.activeElement,older=[...host.children].map(node=>({node,inert:node.inert}));
 older.forEach(({node})=>{node.inert=true});
 const makeFrame=(path,title)=>{const frame=document.createElement("iframe");frame.className="ww1-m2-frame";frame.title=title;frame.src=new URL("../"+path,import.meta.url).href;Object.assign(frame.style,{position:"fixed",inset:"0",width:"100%",height:"100dvh",border:"0",zIndex:"10020",background:"#211913"});return frame};
 const routes=[
  ["fronterako-bidean.html?v=grade44","ww1-m2-e1"],
  ["bi-fronte-gerra-bakarra.html?v=grade44","ww1-m2-e2"],
  ["lubakien-infernua.html?v=recovery45","ww1-m2-book"]
 ];
 const frames=[],answers=[],scope=handlers.warDraftScope,preview=handlers.warPreview===true;
 let current=0,closed=false,switching=false,poll=null,refreshing=false,grading=false,official=[];
 const currentScope=()=>!closed&&active==="war"&&scope===handlers.warDraftScope&&!handlers.warPreview;
 const store=scope&&!preview?handlers.warDraftStore?.():null;
 const grade=scope&&!preview?handlers.warGradeStore?.():null;
 let durable=null,session=null;try{durable=window.localStorage}catch{}try{session=window.sessionStorage}catch{}
 const formativeStore=scope&&!preview?handlers.warFormativeStore?.():null;
 const formative=formativeStore?createFormativeQueue({store:formativeStore,scope,storage:durable,isCurrent:currentScope}):null;
 const sync=store?createWarMission2Sync({
  store,storage:session,persistent:durable,scope,valid:validWarMission2Draft,isCurrent:currentScope,
  merge:(section,base,local,remote)=>section===3?mergeWarMission2Notebook(base,local,remote,warNotebookPages):null,
  onStatus:(section,status,message)=>frames[section-1]?.contentWindow?.postMessage({type:"ww1-m2-sync-status",status,message},location.origin),
  onLocalConflict:(_section,count)=>window.confirm("Gailuan gordetako "+count+" kopia daude. Ados: azken kopia berreskuratu. Utzi: jatorrizko kopia (edo zaharrena) berreskuratu. Gainerako kopiak gordeta geratuko dira."),
  onConflict:()=>window.confirm("Taldearen beste bertsio bat dago. Zerbitzariko bertsioa kargatu? Tokiko bertsioaren kopia gordeko da. Utzi sakatuz gero, tokiko lana ez da gainidatziko.")
 }):null;
 async function open(i,resume=true){
  if(closed||switching)return;
  switching=true;
  const previous=current;
  let init={};
  if(sync){
   if(frames[previous]?.isConnected){frames[previous].inert=true;sync.capture([previous+1]);void sync.flush(previous+1);}
   init=await sync.enter(i+1);
   if(!currentScope()){cleanup();return}
   // Reload only on deliberate entry, so remote changes never interrupt drag/selection.
   frames[i]?.remove();frames[i]=null;
  }
  current=i;
  if(!frames[i]){
   const [path,type]=routes[i];
   const frame=frames[i]=makeFrame(path,"2. misioa · Lubakien infernua · "+(i+1));
   frame.addEventListener("load",()=>{if(!closed&&frames[i]===frame)frame.contentWindow?.postMessage({type:type+"-init",scope,preview,sync:!!sync,resume,grading:!!grade,official:[...official],...init,formative:!!formative},location.origin)});
   host.append(frame);
  }
  frames.forEach((f,j)=>{if(f)f.hidden=f.inert=i!==j});
  frames[i].focus();switching=false;delete host.dataset.ww1M2Opening;
 }
 function cleanup(){
  if(closed)return;closed=true;delete host.dataset.ww1M2Opening;
  window.removeEventListener("message",receive);window.removeEventListener("online",refresh);window.removeEventListener("focus",refresh);window.removeEventListener("pagehide",capture);
  document.removeEventListener("visibilitychange",visibility);
  clearInterval(poll);observer.disconnect();sync?.close();formative?.close();
 }
 async function refresh(){
  if(closed||switching||refreshing||document.visibilityState==="hidden"||!currentScope())return;
  void formative?.flush();if(!sync)return;
  refreshing=true;try{await sync.refresh(current+1);await sync.recover(current+1)}finally{refreshing=false}
 }
 function capture(){
  if(!sync||!currentScope()||!frames[current]?.isConnected)return;
  sync.capture([current+1]);
 }
 function visibility(){if(document.visibilityState==="hidden")capture();else void refresh()}
 const gradeMessage={pending:"Zerbitzariaren zain…",completed:"✓ Ariketa zerbitzarian baieztatuta.",rejected:"Berrikusi erantzun guztiak eta saiatu berriro.",locked:"Aurreko ariketak baieztatu behar dira.",error:"Ezin izan da ariketa baieztatu. Saiatu berriro."};
 async function limited(promise,ms=15000){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Timeout")),ms)})])}finally{clearTimeout(timer)}}
 async function submit(exercise,part){
  if(!grade||!currentScope()||grading)return false;
  const frame=frames[current];grading=true;frame.inert=true;
  const tell=(status)=>{if(currentScope()&&frame.isConnected)frame.contentWindow?.postMessage({type:"ww1-m2-grade-result",exercise,status,message:gradeMessage[status]},location.origin)};
  tell("pending");let status="error";
  try{
   status=await recoverWarMission2Grade(grade,exercise,part,limited,currentScope);
   if(status==="completed"&&!official.includes(exercise))official.push(exercise);
  }catch{status="error";if(formative&&currentScope()){try{formative.record({id:crypto.randomUUID(),exercise,phase:0,kind:"technical"});void formative.flush()}catch{}}}
  if(currentScope()&&frame.isConnected){frame.inert=false;tell(status)}
  grading=false;
  return status==="completed"&&currentScope()&&frame.isConnected;
 }
 async function receive(e){
  if(closed||e.origin!==location.origin)return;
  const sourceIndex=frames.findIndex(f=>f?.contentWindow===e.source);
  if(sourceIndex<0||e.data?.type!==routes[sourceIndex][1])return;
  const {action,answers:part,state}=e.data;
  if(action==="draft"){if(sync&&currentScope())sync.record(sourceIndex+1,state);return}
  if(action==="formative"){const event=e.data.event;if(formative&&currentScope()&&sourceIndex===current&&!switching&&!grading&&validFormativeEvent(event)&&event.kind!=="technical"&&(sourceIndex===0?event.exercise===1:sourceIndex===1?event.exercise===2:event.exercise>=3)){formative.record(event);void formative.flush()}return}
  if(sourceIndex!==current||switching||grading)return;
  if(action==="exit"){
   if(sync){capture();void sync.flush(current+1);}
   cleanup();frames.forEach(f=>f?.remove());
   older.forEach(({node,inert})=>{if(node.isConnected)node.inert=inert});
   if(trigger?.isConnected)trigger.focus({preventScroll:true});
  }else if(action==="back"&&current>0)void open(current-1,false);
  else if(action==="next"&&current<2){
   if(grade&&!await submit(current+1,part))return;
   answers[current]=part;void open(current+1,true)
  }else if(action==="grade"&&current===2&&grade){
   const exercise=e.data.exercise;
   if(Number.isInteger(exercise)&&exercise>=3&&exercise<=6)await submit(exercise,part);
  }else if(action==="finish"&&current===2&&!preview){
   let ok=false,reason="error";grading=true;
   const frame=frames[2];frame.inert=true;
   try{
    if(currentScope()&&grade){
     const result=await recoverWarMission2Seal(grade,limited,currentScope);
     ok=Boolean(result);reason=ok?"completed":"incomplete";
    }
   }catch{/* Keep the completed notebook available for retry. */}
   grading=false;
   if(currentScope()&&frame.isConnected){frame.inert=false;frame.contentWindow?.postMessage({type:"ww1-m2-result",ok,reason},location.origin)}
  }
 }
 const observer=new MutationObserver(()=>{if(!switching&&!frames.some(f=>f?.isConnected))cleanup()});
 window.addEventListener("message",receive);observer.observe(host,{childList:true});
 if(sync||formative){window.addEventListener("online",refresh);window.addEventListener("focus",refresh);window.addEventListener("pagehide",capture);document.addEventListener("visibilitychange",visibility);poll=setInterval(refresh,5000)}
 async function start(){
  if(grade){
   try{official=await limited(grade.load(),6000)}catch{official=[]}
   if(!currentScope()){cleanup();return}
  }
  // Resume from the first unconfirmed exercise; completed records are authoritative,
  // even when a new device has no local draft. Review remains possible via Back.
  const section=Math.min(2,gradePrefix(official));
  await open(section);
  if(sync&&currentScope())void sync.recover(section+1);
 }
 void start();void formative?.flush();
}
function showInfo(action){
 if(action==="mission1"){openWarAlbum(host,{scope:handlers.warDraftScope,preview:handlers.warPreview,onComplete:handlers.completeWarMission1});return;}
 if(action==="mission2"){openMission2();return;}
 const dialog=host.querySelector("dialog");
 const title=dialog.querySelector("h2"),body=dialog.querySelector(".world-dialog-body");
 dialog.classList.toggle("soldier-dialog",action==="helmet"||action==="honors");
 dialog.classList.toggle("honors-dialog",action==="honors");
 const personalArchive='<section class="jean-archive" aria-label="Jeanen oroitzapen pertsonalak"><h3>JEANEN OROITZAPENAK</h3><div class="jean-keepsakes"><article><span aria-hidden="true" class="keepsake-icon">✉</span><strong>Reimseko gutuna</strong><small>Etxekoen oroitzapena</small></article><article><span aria-hidden="true" class="keepsake-icon">⚙</span><strong>Tailerreko oroigarria</strong><small>Mekanika-ikaslearen bizitza</small></article><article><span aria-hidden="true" class="keepsake-icon">✎</span><strong>Kanpainako egunkaria</strong><small>Idatzitako bizipenak</small></article></div><blockquote>«Etxetik urrun nago, baina Reims beti daramat gogoan. Egunkari honetan bizitakoa idatziko dut.»<cite>Jean Moreau · 1914ko abuztua</cite></blockquote></section>';
 if(action==="honors"){
  title.textContent="OHOREAK · JEAN MOREAU";
  body.innerHTML='<section class="honors-album"><header><span>FRANTZIA · 1914–1918</span><h3>OHOREEN KOADERNOA</h3><p>Soldadu baten egunkaria</p></header><div class="soldier-stamps" aria-label="Misioen zigilu ofizialak"></div><div class="soldier-progress-count" role="status"></div><p class="soldier-caption"></p></section>';
  const album=body.querySelector(".honors-album");
  updateSoldierProgress(body,[],"loading");
  Promise.resolve().then(()=>handlers.readWarProgress?.()??[]).then(rows=>{if(album.isConnected)updateSoldierProgress(body,rows);}).catch(()=>{if(album.isConnected)updateSoldierProgress(body,[],"error");});
 }
 else if(action==="helmet"){
  title.textContent="KASKOA · SOLDADUAREN FITXA";
  body.innerHTML='<div class="soldier-sheet" hidden><img class="soldier-image" alt="Jean Moreauren soldaduaren fitxa: Frantzia, 21 urte, 1914."><div class="jean-archive-patch">'+personalArchive+'</div></div><section class="soldier-fallback"><h3>Jean Moreau · Soldaduaren fitxa</h3><p>Frantzia · 21 urte · 1914</p><dl><div><dt>Jaioterria</dt><dd>Reims</dd></div><div><dt>Lanbidea</dt><dd>Mekanika-ikaslea</dd></div><div><dt>Erregimentua</dt><dd>47. infanteria-erregimentua</dd></div><div><dt>Mobilizazio-data</dt><dd>1914ko abuztuaren 2a</dd></div><div><dt>Egoera</dt><dd>Mobilizatua</dd></div><div><dt>Altuera</dt><dd>1,74 m</dd></div></dl>'+personalArchive+'<p class="soldier-load-status" role="status">Fitxaren irudia kargatzen…</p></section><p class="soldier-caption">Fikziozko pertsonaia · Oroitzapen pertsonalak, narraziorako sortuak.</p>';
  const img=body.querySelector(".soldier-image"),sheet=body.querySelector(".soldier-sheet"),fallback=body.querySelector(".soldier-fallback"),status=body.querySelector(".soldier-load-status");
  img.addEventListener("load",()=>{sheet.hidden=false;fallback.hidden=true;},{once:true});
  img.addEventListener("error",()=>{sheet.hidden=true;fallback.hidden=false;status.textContent="Fitxaren irudia ezin izan da kargatu.";},{once:true});
  img.src=asset("soldaduaren_fitxa_militarra.png");
 }
 else{title.textContent=action.slice(-1)+". misioa";body.textContent="Misio hau prestatzen ari gara. Oraindik ez dago eskuragarri."}
 if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
}
export function showWorldScreen(mode,callbacks={}){
 install();handlers=callbacks;
 if(active===mode&&!host.hidden)return;
 releaseArtwork();active=mode;host.hidden=false;
 const war=mode==="war",name=war?"lehen-mundu-gerra":"selector-mundos";
 const title=war?"Lehen Mundu Gerra · Operazio gela":"Aukeratu zure mundua";
 const targets=war?[
  ...[1,2,3,4].map(n=>hit("world-m"+n,n===1?"1. misioa · Gerraren atarian":n===2?"2. misioa · Lubakien infernua":n+". misioa · Prestatzen","mission"+n)),
  hit("world-war-fallback","Ohoreak · Ikusi lortutakoak","honors"),hit("world-war-fallback","Kaskoa","helmet"),hit("world-return","Aukeratu beste mundu bat","back")
 ].join(""):entryHit("world-museum","Inperialismoaren garaia · Museo digitala · Sartu","museum")+entryHit("world-war","Lehen Mundu Gerra · Operazio gela · Sartu","war");
 host.innerHTML='<main class="world-stage" style="--ratio:'+(war?"1.333333":"1.7768331562167907")+'"><h1 class="world-screen-title" tabindex="-1">'+title+'</h1>'+artwork(name)+'<div class="world-fallback"><h1>'+title+'</h1><p>Irudiak ezin izan dira kargatu.</p></div><div class="world-targets">'+targets+'</div></main><div class="world-controls"><button type="button" class="world-small" data-world-action="pause" aria-pressed="false" aria-label="Animazioa gelditu">Ⅱ</button><button type="button" class="world-small" data-world-action="logout">'+(callbacks.logoutLabel==="← Irakaslearen panelera"?"← Irakaslearen panelera":"Irten ↗")+'</button></div><dialog class="world-dialog" aria-labelledby="world-dialog-title"><h2 id="world-dialog-title"></h2><div class="world-dialog-body"></div><form method="dialog"><button type="submit">Itxi</button></form></dialog>';

 const stage=host.querySelector(".world-stage");
 const missing=()=>stage.classList.add("asset-missing");
 const frame=host.querySelector("iframe");
 const image=host.querySelector("picture img");
 const pause=host.querySelector('[data-world-action="pause"]');
 let stillImage="";
 function pauseWar(paused){
  if(!image)return;
  if(!paused){if(image.src!==asset(WAR_ART))image.src=asset(WAR_ART);return;}
  if(!image.complete||!image.naturalWidth)return;
  if(paused){
   if(!stillImage){const canvas=document.createElement("canvas");canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext("2d");if(!ctx)return;ctx.drawImage(image,0,0);stillImage=canvas.toDataURL("image/png");}
   if(image.src!==stillImage)image.src=stillImage;
  }
 }
 if(frame){
  frame.addEventListener("load",()=>{
   try{
    const doc=frame.contentDocument;
    if(!doc?.querySelector("main .base")){missing();return;}
    const lamp=doc.querySelector('[data-split="lamp"]');if(lamp)void loadSplitImage(lamp,["world-hd/lamp-0.bin","world-hd/lamp-1.bin"],missing);
    if(pause.getAttribute("aria-pressed")==="true")doc.body.classList.add("paused");
   }catch{missing();}
  });
  frame.addEventListener("error",missing,{once:true});
 }else if(image){
  image.addEventListener("error",missing,{once:true});
  if(image.complete&&image.naturalWidth===0)missing();
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced){pause.setAttribute("aria-pressed","true");pause.setAttribute("aria-label","Animazioa aktibatu");pause.textContent="▶";}
  const syncMotion=()=>{if(pause.getAttribute("aria-pressed")==="true")pauseWar(true);};
  image.addEventListener("load",syncMotion);
  if(image.complete&&image.naturalWidth)syncMotion();
 }
 host.onclick=e=>{
  const action=e.target.closest("[data-world-action]")?.dataset.worldAction;
  if(!action)return;
  if(action==="pause"){
   const paused=pause.getAttribute("aria-pressed")!=="true";
   pause.setAttribute("aria-pressed",String(paused));
   pause.setAttribute("aria-label",paused?"Animazioa aktibatu":"Animazioa gelditu");
   pause.textContent=paused?"▶":"Ⅱ";
   if(frame){try{frame.contentDocument?.body?.classList.toggle("paused",paused)}catch{}}
   else if(war)pauseWar(paused);
   return;
  }
  if(action==="museum"||action==="war"||action==="back"||action==="logout"){handlers[action]?.();return;}
  showInfo(action);
 };
 host.onkeydown=e=>{const target=e.target.closest(".war-hotspots .interactive");if(target&&(e.key==="Enter"||e.key===" ")){e.preventDefault();showInfo(target.dataset.worldAction);}};
 host.querySelector("h1").focus({preventScroll:true});
}
export function hideWorldScreen(){if(host){host.querySelector("dialog[open]")?.close();host.hidden=true;host.replaceChildren();releaseArtwork();active=null;}}
export function mountWorldReturn(onClick){
 install();
 document.getElementById("world-back")?.remove();
 const target=document.querySelector(".c-museo-toolbar-actions")||document.querySelector("#view");
 if(!target)return;
 const b=document.createElement("button");b.id="world-back";b.type="button";b.textContent="← Aldatu mundua";b.addEventListener("click",onClick);target.prepend(b);
}
