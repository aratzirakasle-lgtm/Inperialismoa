// Original, independent, transparent vector illustrations, sharing a warm historical palette.
const defs=`<defs>
 <linearGradient id="gold" x2=".2" y2="1"><stop stop-color="#ffe2a0"/><stop offset=".48" stop-color="#d5a04d"/><stop offset="1" stop-color="#93612d"/></linearGradient>
 <linearGradient id="skin" x1="0" x2=".9" y2=".6"><stop stop-color="#f6d2a4"/><stop offset=".65" stop-color="#dca47b"/><stop offset="1" stop-color="#ab7054"/></linearGradient>
 <linearGradient id="blue" x2=".4" y2="1"><stop stop-color="#526c82"/><stop offset="1" stop-color="#273b4d"/></linearGradient>
 <linearGradient id="red" x2=".3" y2="1"><stop stop-color="#d25b45"/><stop offset="1" stop-color="#8f302a"/></linearGradient>
 <linearGradient id="paper" x2=".3" y2="1"><stop stop-color="#fff0cd"/><stop offset="1" stop-color="#d6b17b"/></linearGradient>
 <linearGradient id="stone" x2=".5" y2="1"><stop stop-color="#f4d8ac"/><stop offset="1" stop-color="#b58a62"/></linearGradient>
 <linearGradient id="green" x2=".4" y2="1"><stop stop-color="#a8b576"/><stop offset="1" stop-color="#4e704e"/></linearGradient>
 <linearGradient id="water" x2=".2" y2="1"><stop stop-color="#87bdcd"/><stop offset="1" stop-color="#4c8299"/></linearGradient>
 </defs>`;
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="384" height="336" viewBox="0 0 128 112">${defs}<g stroke="#583e2c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const medal=(x,y)=>`<path d="M${x-3} ${y-8}h6v7l-3 3-3-3z" fill="#b94336"/><circle cx="${x}" cy="${y+3}" r="3.5" fill="url(#gold)" stroke-width=".8"/>`;
function face(kind){
 const woman=kind==="sophie",civil=kind==="princip",old=kind==="emperor",hair=old?"#e6d5bd":woman?"#583c30":"#3f2d25";
 return `<path d="M10 105Q11 86 31 80L48 73H80L98 80Q117 87 118 105Q64 114 10 105Z" fill="${woman?'#f3d9b8':civil?'#4c4540':'url(#blue)'}"/>
 <path d="M51 63L49 80 64 90 79 80 77 63Z" fill="url(#skin)"/>
 ${woman?`<path d="M33 78L48 76 64 90 79 76 96 81 87 105H42Z" fill="url(#paper)"/><path d="M43 83L52 98 64 89 76 98 85 83" fill="none" stroke="#ae8456"/><path d="M45 80Q64 90 83 80" fill="none" stroke="#b88d4b" stroke-width="3"/><circle cx="64" cy="87" r="3" fill="url(#gold)"/>`:
 civil?`<path d="M35 81L49 76 64 91 78 76 94 81 83 106H46Z" fill="#3c3530"/><path d="M54 78L64 88 74 78 70 106H58Z" fill="#e1cfb1"/><path d="M64 87L59 94 64 105 69 94Z" fill="#554235"/>`:
 `<path d="M33 79L48 74 64 84 80 74 95 79 87 106H41Z" fill="url(#blue)"/><path d="M49 73L64 82 79 73 79 85 64 91 49 85Z" fill="url(#red)"/><path d="M49 73L64 82 79 73M64 91V107" fill="none" stroke="#e1b665" stroke-width="2"/><path d="M18 88L41 80 44 86 20 94Z M84 86L87 80 110 88 108 94Z" fill="url(#gold)"/>
 ${old?'<path d="M40 80L50 81 88 107H72Z" fill="#b74739" stroke="#e9c88b"/>':''}${medal(82,96)}${medal(91,94)}<circle cx="64" cy="101" r="2" fill="#e4b45c"/>`}
 <ellipse cx="39" cy="47" rx="5" ry="8" fill="url(#skin)"/><ellipse cx="89" cy="47" rx="5" ry="8" fill="url(#skin)"/>
 <path d="M39 32Q39 13 64 13Q89 13 89 32L87 56Q84 71 64 76Q44 71 41 56Z" fill="url(#skin)"/>
 <path d="M41 37Q37 24 42 17Q48 9 63 10Q79 7 87 19Q91 26 88 37L82 26Q71 29 60 22Q51 31 44 31Z" fill="${hair}"/>
 ${old?'<path d="M43 34Q38 22 47 17L45 38M85 34Q90 22 82 17L83 38" fill="#d9c4a8"/>':''}
 <path d="M48 40Q54 37 59 40M69 40Q75 37 81 40" fill="none" stroke="${hair}" stroke-width="2"/>
 <path d="M49 45Q54 42 59 45M69 45Q75 42 80 45" fill="none" stroke="#78513e" stroke-width="1.2"/>
 <circle cx="54" cy="45" r="1.5" fill="#364b50"/><circle cx="75" cy="45" r="1.5" fill="#364b50"/>
 <path d="M64 44L61 55Q64 58 68 55" fill="none" stroke="#a56d50" stroke-width="1.2"/>
 ${woman?'<path d="M57 63Q64 60 71 63Q64 68 57 63Z" fill="#b76a5b" stroke-width=".7"/>':`<path d="M48 58Q54 53 64 58Q74 53 80 58L${old?86:82} 63Q73 67 64 61Q54 67 ${old?42:46} 63Z" fill="${hair}" stroke-width=".8"/><path d="M60 67L68 67" stroke="#a36d50" stroke-width="1"/>`}
 ${woman?`<path d="M32 29Q24 22 38 14Q46 1 74 5Q91 5 99 19Q110 23 104 31Q68 42 32 29Z" fill="url(#paper)"/><path d="M34 28Q63 34 99 25" fill="none" stroke="#9e7547" stroke-width="2"/><path d="M76 11Q82 3 88 10L92 17 81 19Z" fill="#a74b43"/><path d="M85 13L99 6 95 17" fill="url(#green)"/>`:
 old?'<path d="M42 20Q64 11 86 20" fill="none" stroke="#c9b396" stroke-width="2"/>':
 '<path d="M45 20Q55 13 65 17M53 15Q71 10 82 20" fill="none" stroke="#8c6950" stroke-width="1.6"/>'}
 `;
}
const base=()=>`<path d="M7 95Q37 87 65 93Q99 87 121 95L117 104Q65 114 11 104Z" fill="url(#water)"/><path d="M17 101L40 100M78 104L108 100" fill="none" stroke="#d1dce0" stroke-width="1.5"/>`;
function building(x,y,w,h,roof=true){let windows="";for(let col=0;col<Math.floor(w/11);col++)for(let row=0;row<Math.max(1,Math.floor(h/13));row++)windows+=`<rect x="${x+4+col*11}" y="${y+5+row*13}" width="5" height="7" rx="1" fill="#617580" stroke-width=".7"/>`;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#stone)"/>${roof?`<path d="M${x-3} ${y}L${x+w/2} ${y-10} ${x+w+3} ${y}Z" fill="url(#red)"/>`:''}${windows}`;}
const minaret=(x,y,h)=>`<path d="M${x-3} ${y+h}V${y+8}H${x+3}V${y+h}Z" fill="#e9cda6"/><path d="M${x-5} ${y+9}L${x} ${y} ${x+5} ${y+9}Z" fill="#526c74"/><path d="M${x-5} ${y+22}H${x+5}" stroke-width="3"/>`;
const flag=(x,y,country,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0V55" stroke="#805728" stroke-width="3"/><circle cx="0" cy="-2" r="3" fill="url(#gold)"/>${country==="serbia"?'<path d="M2 1Q19 -4 43 2V31Q20 25 2 31Z" fill="#f3e5ce"/><path d="M2 1Q19 -4 43 2V12Q19 6 2 11Z" fill="#b83d35" stroke-width=".6"/><path d="M2 11Q19 6 43 12V22Q19 16 2 21Z" fill="#496d9d" stroke-width=".6"/><path d="M15 8H23V22L19 25 15 22Z" fill="#c34a39" stroke="#e6c068" stroke-width=".9"/><path d="M17 11L21 11 19 14 21 17 19 20 17 17 19 14Z" fill="#f6e5ce" stroke-width=".5"/>':'<path d="M2 1Q20 -4 43 2V31Q20 25 2 31Z" fill="url(#gold)"/><path d="M22 8L17 4 15 9 9 7 10 15 17 20 14 24 22 21 30 24 27 20 34 15 35 7 29 9 27 4Z" fill="#372f2b" stroke-width=".6"/><path d="M19 11H25V19H19Z" fill="#ac3d32" stroke="#f2d6a0" stroke-width=".7"/>'}</g>`;
const flags=()=>flag(28,48,"austria",-15)+flag(80,48,"serbia",19);
const body={
 archduke:face("archduke"),sophie:face("sophie"),emperor:face("emperor"),princip:face("princip"),
 sarajevo:`<path d="M3 73L29 37 53 58 77 28 125 73Z" fill="url(#green)"/><path d="M6 80L36 54 62 70 93 48 123 80Z" fill="#8d9d68"/>${building(8,70,30,24)}${building(37,66,33,28)}${building(83,68,31,26)}${minaret(102,25,48)}${base()}<path d="M10 94Q35 74 64 77Q93 78 118 94V103H102Q88 83 64 83Q40 83 26 103H10Z" fill="url(#stone)"/><path d="M11 92Q64 68 117 92M31 88L32 95M47 81L48 86M80 82L78 87M95 88L93 96" fill="none" stroke="#8b694b"/>`,
 paris:`<path d="M6 93Q27 75 49 93M82 93Q101 76 123 93" fill="url(#green)"/>${building(7,79,31,17,false)}${building(91,78,29,18,false)}<path d="M58 14H69L71 38 78 65 100 99H77Q74 82 64 80Q53 82 51 99H28L50 65 56 38Z" fill="url(#gold)"/><path d="M64 7V14M56 39H72M49 64H79M37 87H91M56 40L74 64M72 40L53 64M50 65L86 88M78 65L42 88" fill="none" stroke="#735236" stroke-width="2.1"/>${base()}`,
 vienna:`<path d="M43 47Q43 30 64 13Q85 30 85 47Z" fill="url(#green)"/><path d="M64 5V17M60 10H68" stroke="#c49a46" stroke-width="2"/><path d="M49 45H79V58H49Z" fill="url(#gold)"/>${building(7,54,114,42,false)}<path d="M43 57H85V101H43Z" fill="url(#stone)"/><path d="M37 58L64 42 91 58Z" fill="url(#gold)"/><path d="M55 100V83Q64 69 73 83V100Z" fill="#506975"/><path d="M47 63V98M81 63V98M9 99H119M4 104H124" stroke="#a37b52" stroke-width="3"/><path d="M64 21V43M55 26L51 44M73 26L77 44" fill="none" stroke="#d7bb74" stroke-width="1.4"/>`,
 istanbul:`${minaret(15,13,82)}${minaret(113,11,84)}<path d="M28 66Q30 49 43 45Q43 24 64 18Q85 24 85 45Q99 49 100 66Z" fill="url(#red)"/><path d="M64 11V19M60 12Q65 7 69 12" fill="none" stroke="#b98a39"/><path d="M26 61H102V99H26Z" fill="url(#stone)"/><path d="M32 61Q36 50 44 50Q52 50 56 61M72 61Q76 50 84 50Q92 50 96 61" fill="url(#gold)"/><path d="M34 92V79Q39 70 44 79V92ZM51 92V79Q56 70 61 79V92ZM68 92V79Q73 70 78 79V92ZM85 92V79Q90 70 95 79V92Z" fill="#657982"/>${base()}`,
 army:`${flag(63,5,"serbia",8)}<g transform="translate(0 26) scale(.62)">${face("archduke")}<path d="M38 31Q42 11 64 11Q86 11 91 31Z" fill="#879077"/><path d="M38 31H91L82 38H46Z" fill="#4a5548"/></g><g transform="translate(45 32) scale(.65)">${face("archduke")}<path d="M38 31Q42 11 64 11Q86 11 91 31Z" fill="#879077"/><path d="M38 31H91L82 38H46Z" fill="#4a5548"/></g><g transform="translate(22 26) scale(.75)">${face("princip")}<path d="M10 105Q15 81 47 77L64 90 81 77Q113 81 118 105Z" fill="#77866a"/><path d="M37 82L47 77 88 105H74Z" fill="#a57b4b"/><path d="M38 31Q42 11 64 11Q86 11 91 31Z" fill="#879077"/><path d="M38 31H91L82 38H46Z" fill="#4a5548"/></g>`,
 agent:`<path d="M16 106Q18 76 44 72L84 72Q110 78 112 106Z" fill="#584c40"/><path d="M43 74L64 102 82 74 94 87 79 105H48L33 87Z" fill="#75624b"/><path d="M39 34Q40 15 64 16Q89 16 89 35L85 59Q81 73 64 76Q46 70 43 58Z" fill="url(#skin)"/><path d="M26 37L36 29 43 10 80 7 90 28 104 37Q65 49 26 37Z" fill="#534638"/><path d="M38 27L88 26 92 33 35 34Z" fill="#8f7758"/><path d="M43 43H84L76 49H50Z" fill="#443b34"/><path d="M63 45L61 55 67 56M57 65H71" fill="none" stroke="#8f6048"/><path d="M42 79L62 99 43 106 29 88M84 79L65 99 85 106 99 88" fill="#4a4036"/><path d="M90 95h15v9H90z" fill="url(#gold)"/><path d="M96 96v7m-4-4h8" stroke="#8a4932"/>`,
 hand:`<path d="M24 99Q5 79 12 48M104 99Q123 79 116 48" fill="none" stroke="#a58343" stroke-width="3"/>${Array.from({length:5},(_,i)=>`<path d="M${15+i*2} ${53+i*9}q-15 -13 -9 6q9 7 12 5M${113-i*2} ${53+i*9}q15 -13 9 6q-9 7 -12 5" fill="url(#gold)"/>`).join("")}<path d="M45 101L44 77 27 58Q21 50 27 45Q31 42 38 50L45 56 43 23Q44 15 50 19L55 45 56 11Q57 3 64 8L65 43 71 13Q74 6 79 11L78 46 86 23Q90 16 95 21L88 56 87 77 80 101Z" fill="#4c4640"/><path d="M48 67Q63 56 81 65M57 80L68 83" fill="none" stroke="#9f8a6e"/><path d="M45 100H81V106H45Z" fill="url(#red)"/>`,
 tension:`<path d="M64 4L73 29 97 14 91 39 119 35 101 56 120 71 91 75 93 101 71 85 64 109 52 85 30 101 35 76 8 71 27 53 8 35 36 39 30 15 54 30Z" fill="#e5b35e" stroke="#b96b35"/><path d="M30 48L52 27 65 41 95 13 85 13 106 6 103 29 96 21 65 55 51 41 35 58Z" fill="url(#red)"/>${flags()}`,
 decrease:`<path d="M18 15L46 27 63 16 89 40 95 29 108 56 78 53 86 44 62 30 47 41 18 27Z" fill="url(#green)"/>${flags()}`,
 treaty:`<path d="M25 14Q18 7 28 5H101Q108 8 103 17L96 26V99H27V20Z" fill="url(#paper)"/><path d="M28 16H100M36 29H87M36 37H82M36 45H92M36 53H83" stroke="#b08b60" stroke-width="1.3"/><path d="M8 67L31 49 49 57 39 76 22 85Z" fill="url(#blue)"/><path d="M120 67L98 49 78 57 90 76 105 85Z" fill="url(#red)"/><path d="M39 57L57 50 74 54 90 68 76 85 63 88 37 73Z" fill="url(#skin)"/><path d="M57 56L67 66 76 65 84 73M50 71L68 86M58 67L77 82" fill="none" stroke="#9e6748"/><circle cx="89" cy="99" r="10" fill="url(#red)"/><path d="M84 98L88 103 94 94" fill="none" stroke="#e9ab83" stroke-width="2"/>`,
 peace:`<path d="M16 99Q55 86 86 49" stroke="#6b7851" fill="none" stroke-width="3"/>${Array.from({length:5},(_,i)=>`<path d="M${23+i*10} ${94-i*8}q-14 -14 -17 -4q5 11 17 4q11 11 17 -4q-9 -5 -17 4Z" fill="url(#green)"/>`).join("")}<path d="M28 68Q22 52 30 43Q38 34 49 46L57 54Q61 30 91 12L84 38 113 20Q110 45 91 61L116 51Q104 76 77 80L84 91 61 85 43 94 47 79Q31 81 21 70Z" fill="#f8e9d1"/><path d="M29 52L15 57 29 62" fill="url(#gold)"/><circle cx="36" cy="49" r="2" fill="#4e392d"/><path d="M59 60Q79 54 90 38M66 70Q88 65 102 51" fill="none" stroke="#c7a77b" stroke-width="1.3"/>`
};
export const ILLUSTRATIONS=Object.freeze(Object.fromEntries(Object.entries(body).map(([id,b])=>[id,svg(b)])));
export function illustrationUrl(id){const s=ILLUSTRATIONS[id];if(!s)throw Error("Unknown Sarajevo illustration: "+id);return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)}


// Original generated color artwork, normalized into sixteen 300 × 300 RGBA cells.
// Each cell corresponds to an entire option (including paired portraits).
export const ORIGINAL_OPTIONS=Object.freeze([
 "bikotea","enperadorea-sofia","princip-fernando","fernando-jose",
 "sarajevo","paris","viena","konstantinopla",
 "princip","eskubeltza","armada","zerbitzua",
 "tentsioa","ituna","gutxitu","bakea"
]);
export const ORIGINAL_TILE=300;
export const ORIGINAL_ARTWORK=new URL("../assets/sarajevo-ilustrazioak.png",import.meta.url).href;
let atlasPromise=null;
 export function loadOriginalIllustrations(){
  if(!atlasPromise)atlasPromise=readAtlas().then(result=>{if(!result.size)atlasPromise=null;return result},error=>{atlasPromise=null;throw error});
  return atlasPromise;
 }
 async function readAtlas(){
 const response=await fetch(ORIGINAL_ARTWORK,{cache:"default",signal:AbortSignal.timeout(6000)});
 if(!response.ok)return new Map();
 const image=new Image(),url=URL.createObjectURL(await response.blob());
 try{
  image.src=url;await image.decode();
  if(image.naturalWidth!==1200||image.naturalHeight!==1200)throw Error("Sarajevo artwork must be a 1200 x 1200 RGBA atlas");
  const canvas=document.createElement("canvas");canvas.width=canvas.height=ORIGINAL_TILE;
  const ctx=canvas.getContext("2d"),options=new Map();
  ORIGINAL_OPTIONS.forEach((id,index)=>{
   ctx.clearRect(0,0,ORIGINAL_TILE,ORIGINAL_TILE);
   ctx.drawImage(image,(index%4)*ORIGINAL_TILE,Math.floor(index/4)*ORIGINAL_TILE,ORIGINAL_TILE,ORIGINAL_TILE,0,0,ORIGINAL_TILE,ORIGINAL_TILE);
   options.set(id,canvas.toDataURL("image/png"));
  });return options;
 }finally{URL.revokeObjectURL(url)}
}
