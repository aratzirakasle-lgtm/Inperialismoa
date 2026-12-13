// The original raster mock-ups are an optional teacher reference, not a
// second route through the exercise. They never alter or award progress.
const $=id=>document.getElementById(id);
const view=$('reference-view'),stage=$('stage'),img=$('reference-image');
const titles=['Sarrera','Bi fronteak kokatu','Gertaerak eta ondorioak','Jeanen partea','Ariketa osatuta','Egunkaria'];
let page=0;
function render(){img.src=new URL('../assets/ww1-m2-e2-0'+(page+1)+'.png',import.meta.url).href;img.alt=titles[page];$('reference-count').textContent=(page+1)+' / 6';$('reference-back').disabled=page===0;$('reference-next').disabled=page===5}
function setMode(open){view.hidden=!open;stage.hidden=open;if(open){render();$('reference-play').focus()}else $('reference-open').focus()}
$('reference-back').addEventListener('click',()=>{if(page>0){page--;render()}});
$('reference-next').addEventListener('click',()=>{if(page<5){page++;render()}});
$('reference-play').addEventListener('click',()=>setMode(false));
$('reference-open').addEventListener('click',()=>setMode(true));
window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='ww1-m2-e2-init'&&e.data.preview===true)$('reference-open').hidden=false});
if(parent===window&&new URLSearchParams(location.search).get('reference')==='1')$('reference-open').hidden=false;
