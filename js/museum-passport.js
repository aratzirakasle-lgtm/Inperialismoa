// Recompensa visual derivada del progreso confirmado, sin escrituras ni nuevos permisos.
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roman=['I','II','III','IV'];
export function confirmedStamp(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(value)||!/(Z|[+-]\d{2}:?\d{2})$/i.test(value)||!Number.isFinite(Date.parse(value)))return null;
 return new Date(value).toISOString();
}
export function stampLabel(value,locale='eu-ES'){
 const stamp=confirmedStamp(value);if(!stamp)return null;
 const d=new Date(stamp);
 return {iso:stamp,date:new Intl.DateTimeFormat(locale,{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric'}).format(d),time:new Intl.DateTimeFormat(locale,{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(d)};
}
function stampDate(value){const stamp=stampLabel(value);return stamp?'<time class="mp-stamp-date" datetime="'+escapeHtml(stamp.iso)+'"><span>'+escapeHtml(stamp.date)+'</span><span>'+escapeHtml(stamp.time)+' h</span></time>':'<span class="mp-stamp-date mp-date-unknown">Data egiaztatu gabe</span>';}

function medal(mission=1){
 return `<svg class="mp-medal" viewBox="0 0 132 172" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><path d="M32 4H100L88 66 66 78 44 66Z" fill="${mission===2?'#254b6a':'#762e29'}" stroke="#bc9148" stroke-width="2"/><path d="M48 5H55L60 70 53 67ZM77 5H84L79 67 72 70Z" fill="#e8ce8b"/><path d="M62 68h8v13h-8z" fill="#94703a"/><path d="M66 77l9 6 11-1 6 10 11 4 1 11 8 8-4 11 4 10-8 8-1 11-11 4-6 10-11-1-9 6-9-6-11 1-6-10-11-4-1-11-8-8 4-10-4-11 8-8 1-11 11-4 6-10 11 1z" fill="#b68b42" stroke="#64451f" stroke-width="2"/><circle cx="66" cy="126" r="37" fill="#e7c77b" stroke="#795522" stroke-width="2"/><circle cx="66" cy="126" r="31" fill="#d4a75b" stroke="#f9e0a5" stroke-width="2"/><path d="${mission===2?'M66 113l3 10 12 3-12 3-3 13-3-13-12-3 12-3zM48 126a18 18 0 1 0 36 0a18 18 0 1 0-36 0':'M43 125l23-13 23 13zM46 128h40M48 146h36M43 150h46M51 131v13m10-13v13m10-13v13m10-13v13'}" fill="none" stroke="#64451f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 110l5-6m49 6-5-6" stroke="#fff1c5" stroke-width="2"/><text x="66" y="106" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="#62421d">${mission===2?'II':'I'}</text></svg>`;
}
// Engraved atlas seals: only the confirmed state determines ink and legend.

// Extract only the engraved ink from the original photographic reference.
// Neither the printed date below the seal nor other UI areas are in the crop.
function atlasOriginalSeal(id){
 const [x,y,w,h]=id===1?[434,280,130,125]:[569,275,129,125];
 const uid='atlas-original-ink-'+id;
 return '<svg class="atlas-engraved-seal atlas-original-seal" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+id+'. MISIOA · OSATUTA" xmlns="http://www.w3.org/2000/svg"><defs><filter id="'+uid+'" filterUnits="userSpaceOnUse" x="0" y="0" width="'+w+'" height="'+h+'" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -3.1 0 0 2.05" result="density"/><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  5 -5 0 0 -.7" result="redInk"/><feComposite in="density" in2="redInk" operator="in" result="inkMask"/><feFlood flood-color="#862821" result="pigment"/><feComposite in="pigment" in2="inkMask" operator="in"/></filter></defs><image href="./assets/atlas-original-hd.webp" x="'+(-x)+'" y="'+(-y)+'" width="1672" height="941" filter="url(#'+uid+')"/></svg>';
}

function atlasSeal(id,won,available,mark){
 if(won&&(id===1||id===2))return atlasOriginalSeal(id);
 const ink=won?['#862821','#a13928','#733c2c','#854522'][id-1]:available?'#976427':['#877052','#8e7251','#77644b','#8b724d'][id-1];
 const uid='atlas-seal-'+id;
 const harbor='<g fill="currentColor"><path d="M29 99l13-10 9 2 11-7 10 6 10-4 12 9 15-5 16 10v6H29z"/><path d="M87 91V65h8V54h5v11h7v26zm21-1V77h8v-8h6v21zm-49 0V74h5v-7h5v7h5v17z"/><path d="M35 91l10 4 14-3-3 7H39z"/></g><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M43 92V54m11 38V61M43 55l-15 28h15zm1 5l15 23H44zm10 4l12 19H54M31 108q10-3 20 0t20 0 20 0 20 0 20 0M33 113q10-3 20 0t20 0 20 0 20 0 20 0"/><path d="M90 70h4m5 0h4m-13 7h4m5 0h4m-13 7h4m5 0h4"/></g>';
 const tropical='<g fill="currentColor"><path d="M26 105l16-9 15 1 17-6 18 7 17-4 23 11v5H26zM77 105q7-25 4-47l5-2q6 23 1 49zM110 104q3-14 1-31l3-2q5 16 2 33z"/><path d="M83 58Q67 39 50 51q16-2 30 10Q59 48 47 65q18-7 32-3Q62 61 58 79q11-13 24-15Q89 48 110 49q-15 5-22 14 20-13 34 0-19-4-33 4 17 0 23 13-15-10-27-11zM112 74q-14-13-22-3l19 5-13 9 16-6q11-14 19-6l-15 5 13 7-14-4z"/></g><g stroke="currentColor" fill="none" stroke-width="1.3"><path d="M29 91l18-14 12 7 11-10 13 9m-54 30q13-3 25 0t25 0 25 0 25 0"/><path d="M43 102v-9m5 9v-7m49 5v-6m4 6v-4"/></g>';
 const lock='<g fill="none" stroke="currentColor" stroke-width="4"><path d="M67 79V69a13 13 0 0 1 26 0v10"/></g><rect x="61" y="78" width="38" height="29" rx="4" fill="currentColor"/><path d="M80 85a4 4 0 0 0-2 7v7h4v-7a4 4 0 0 0-2-7" fill="#e9c99a"/>';
 const palace='<g fill="currentColor"><path d="M28 108h104v5H28zM48 104V82h64v22zM61 81V70q-1-13 19-26 20 13 19 26v11zM77 45l3-8 3 8zM34 104V66h6v38zm86 0V66h6v38zM32 65q5-13 10 0zm86 0q5-13 10 0z"/><path d="M46 84h68v3H46z"/></g><g fill="none" stroke="#e9c99a" stroke-width="1.5"><path d="M76 104V91q4-8 8 0v13M57 98v-8m7 8v-8m32 8v-8m7 8v-8M65 71q15-8 30 0"/></g><g stroke="currentColor" stroke-width="1" fill="none"><path d="M25 114h110m-105 3h100M29 94l-7-7m114 7 7-7"/></g>';
 const savanna='<g fill="currentColor"><path d="M25 106l19-4 18 2 15-4 20 3 19-4 20 7v5H25zM102 105l2-34 4-9 2 43zM106 76l-14-14-4 1 17 17m3-8 18-13 4 1-21 17"/><path d="M82 62q4-7 15-7 10-10 20-3 15-2 22 9l-6 4-44 1zM39 89q3-9 15-9h9q13 0 13 12l-4 5v9h-5l-2-10H52l-1 10h-5l-2-10-5-2-4 6-5-1 3-5 1-8 5-2z"/></g><g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M28 114q14-3 26 0t26 0 26 0 26 0M30 104l-2-6m5 6 3-4m49 6-2-5m6 5 2-6"/></g>';
 const motifs=[harbor,tropical,palace,savanna];
 const frames=[
 '<circle cx="80" cy="80" r="72" stroke-width="2.2" stroke-dasharray="57 2 31 1.4 74 1.3"/><circle cx="80" cy="80" r="67.5" stroke-width="1.2"/><circle cx="80" cy="80" r="63" stroke-width="1" stroke-dasharray="1 3.4"/>',
 '<circle cx="80" cy="80" r="71" stroke-width="3" stroke-dasharray="2 2.8"/><circle cx="80" cy="80" r="67" stroke-width="1.7"/><circle cx="80" cy="80" r="63" stroke-width=".8"/>',
 '<ellipse cx="80" cy="80" rx="71" ry="73" stroke-width="2.2"/><ellipse cx="80" cy="80" rx="66" ry="69" stroke-width=".9"/><ellipse cx="80" cy="80" rx="62" ry="65" stroke-width="1" stroke-dasharray="4 2"/>',
 '<path d="M80 6Q96 10 106 16L130 26 144 50 151 80 143 110 130 134 106 146 80 154 54 146 30 134 17 110 9 80 16 50 30 26 54 16Z" stroke-width="2.3"/><circle cx="80" cy="80" r="66" stroke-width="1.2"/><circle cx="80" cy="80" r="62" stroke-width="1.1" stroke-dasharray="2 3"/>'];
 // Use the existing historical miniatures as intaglio-style ink impressions.
 // Their luminance becomes transparent ink density; the paper beneath stays visible.
 const plate=['atlas-mission-hd-1.webp','atlas-mission-hd-2.webp','atlas-mission-hd-3.webp','atlas-mission-hd-4.webp'][id-1];
 const scene='<g clip-path="url(#'+uid+'-vignette)" opacity="'+(won||available?'1':'.76')+'"><g opacity=".22">'+motifs[id-1]+'</g><image href="./assets/'+plate+'" x="28" y="46" width="104" height="70" preserveAspectRatio="xMidYMid slice" filter="url(#'+uid+'-engrave)"/><g stroke="currentColor" stroke-width=".32" opacity=".24">'+Array.from({length:32},(_,k)=>'<path d="M'+(18+k*4)+' 111l27 -65"/>').join('')+'</g></g>'+(!won&&!available?'<g transform="translate(93 71) scale(.26)"><circle cx="80" cy="82" r="35" fill="#e9c99a" stroke="currentColor" stroke-width="3"/>'+lock+'</g>':'');
 const leaf=(side)=>'<g transform="'+(side===1?'':'translate(160 0) scale(-1 1)')+'"><path d="M41 100Q23 82 35 57" fill="none" stroke="currentColor" stroke-width="1.3"/>'+[0,1,2,3,4].map(k=>'<path d="M'+(33+Math.max(0,k-2)*2)+' '+(64+k*7)+'q-10-8-9-16 10 3 9 16m0 0q8-10 12-10-1 10-12 10" fill="currentColor"/>').join('')+'</g>';
 return '<svg class="atlas-engraved-seal" viewBox="0 0 160 164" role="img" aria-label="'+id+'. MISIOA · '+mark+'" xmlns="http://www.w3.org/2000/svg" style="color:'+ink+'"><defs><clipPath id="'+uid+'-vignette"><path d="M28 113V84Q28 45 80 45T132 84V113Z"/></clipPath><filter id="'+uid+'-engrave" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.78 -1.42 -.30 0 1.68" result="density"/><feFlood flood-color="'+ink+'" result="ink"/><feComposite in="ink" in2="density" operator="in"/></filter><path id="'+uid+'-arc" d="M25 83A55 55 0 0 1 135 83"/><mask id="'+uid+'-wear"><rect width="160" height="164" fill="white"/>'+Array.from({length:185},(_,k)=>'<path d="M'+((k*47+13)%158)+' '+((k*71+9)%161)+'l'+(.6+k%3)+' '+(k%2?1:-1)+'" stroke="black" stroke-width="'+(.25+(k%3)*.17)+'" opacity="'+(.18+k%5*.12)+'"/>').join('')+'</mask></defs><g mask="url(#'+uid+'-wear)" fill="none" stroke="currentColor">'+frames[id-1]+'<path d="M25 56Q80 1 135 56M23 111Q80 157 137 111" stroke-width=".8" opacity=".65"/><g fill="currentColor" stroke="none"><text font-family="Georgia,serif" font-size="17" font-weight="bold" letter-spacing=".5"><textPath href="#'+uid+'-arc" startOffset="50%" text-anchor="middle">'+id+'. MISIOA</textPath></text></g>'+leaf(1)+leaf(2)+scene+'<path d="M13 117Q80 128 147 117l-9 12 5 13Q80 150 17 142l5-13Z" fill="#ecd0a0" fill-opacity=".72" stroke-width="2.2"/><path d="M21 120Q80 131 139 120m-115 19Q80 147 136 139" stroke-width=".8"/><text x="80" y="138" text-anchor="middle" fill="currentColor" stroke="none" font-family="Georgia,serif" font-weight="bold" font-size="'+(mark.length>13?9:mark.length>10?11:15)+'">'+mark+'</text></g></svg>';
}

// Atlas-only medal illustration; awards are still derived from earned IDs.
function atlasMedal(id){
 if(id===1||id===2)return '<img class="mp-medal atlas-photo-medal" src="./assets/atlas-medalla-referencia-'+id+'-hd.webp" width="76" height="131" alt="" aria-hidden="true">';
 const u='atlas-medal-'+id;
 const palette=[['#244b40','#102b21'],['#862e28','#41130e'],['#244c72','#12283f'],['#785130','#382418']][id-1];
 const icons=[
 '<path d="M66 96l6 23 22 7-22 6-6 24-6-24-23-6 23-7Z" fill="url(#'+u+'-metal)" stroke="#654018" stroke-width="1.1"/><path d="M66 96v30l28 0-28 6v24l-6-24-23-6 23-7Z" fill="#79511c" opacity=".65"/><path d="M50 110l32 32m0-32-32 32" stroke="#f5d48a" stroke-width="1.1"/>',
 '<circle cx="66" cy="126" r="21" fill="none" stroke="#68451c" stroke-width="2"/><ellipse cx="66" cy="126" rx="10" ry="21" fill="none" stroke="#68451c" stroke-width="1.5"/><path d="M45 126h42m-39-11h36m-36 22h36" stroke="#68451c" stroke-width="1.5"/>',
 '<path d="M44 143h44m-39-5h34v-24H49zm7-24q10-20 20 0m-14-11 4-8 4 8m-12 35v-17m16 17v-17" fill="none" stroke="#68451c" stroke-width="2.5"/>',
 '<path d="M40 143h52M64 142l3-30m0 7-15-13m15 13 17-16M42 108q9-11 21-6 11-9 24-1 5 4 7 7Z" fill="none" stroke="#68451c" stroke-width="2.6" stroke-linejoin="round"/>'
 ];
 const stitches=Array.from({length:20},(_,i)=>'<path d="M'+(35+i*3.2)+' 8l-1 44" stroke="#fff0c4" opacity=".13" stroke-width=".55"/>').join('');
 const wreath=[-1,1].map(side=>'<g transform="'+(side===1?'':'translate(132 0) scale(-1 1)')+'"><path d="M57 151Q33 142 38 116" fill="none" stroke="#68451c" stroke-width="1.3"/>'+[0,1,2,3].map(i=>'<path d="M'+(38+i*i)+' '+(119+i*8)+'q-8-7-7-13 8 2 7 13m0 0q6-9 11-9-2 8-11 9" fill="#9a6c28" stroke="#f6d48b" stroke-width=".45"/>').join('')+'</g>').join('');
 return '<svg class="mp-medal atlas-relief-medal" viewBox="0 0 132 172" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+u+'-ribbon" x1="0" y1="0" x2="1" y2=".15"><stop stop-color="'+palette[1]+'"/><stop offset=".2" stop-color="'+palette[0]+'"/><stop offset=".52" stop-color="'+palette[1]+'"/><stop offset=".75" stop-color="'+palette[0]+'"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient><linearGradient id="'+u+'-metal" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="#ffe9ab"/><stop offset=".23" stop-color="#f3cb70"/><stop offset=".38" stop-color="#9f6726"/><stop offset=".56" stop-color="#f8d580"/><stop offset=".8" stop-color="#805019"/><stop offset="1" stop-color="#d5a54e"/></linearGradient><radialGradient id="'+u+'-face" cx=".31" cy=".26" r=".76"><stop stop-color="#f5d48b"/><stop offset=".55" stop-color="#c99a4c"/><stop offset="1" stop-color="#88602a"/></radialGradient></defs><path d="M32 5H100L91 56 66 73 41 56Z" fill="url(#'+u+'-ribbon)" stroke="#4f301d" stroke-width="2"/><path d="M46 6h7l6 59-7-4ZM79 6h7l-7 55-7 4Z" fill="#d6aa54" stroke="#f2d795" stroke-width=".8"/>'+stitches+'<path d="M35 7h62M43 55l23 16 23-16" stroke="#f4d493" stroke-width="1" opacity=".65" fill="none"/><ellipse cx="66" cy="75" rx="12" ry="10" fill="none" stroke="#754819" stroke-width="5"/><ellipse cx="66" cy="74" rx="12" ry="9" fill="none" stroke="url(#'+u+'-metal)" stroke-width="3.5"/><circle cx="66" cy="126" r="42" fill="#6f4519" stroke="#39230e" stroke-width="1.8"/><circle cx="66" cy="124" r="40" fill="url(#'+u+'-metal)" stroke="#fbe0a0" stroke-width="1.25"/><circle cx="66" cy="124" r="34" fill="url(#'+u+'-face)" stroke="#6a461d" stroke-width="2"/><circle cx="66" cy="124" r="31.5" fill="none" stroke="#f4d28b" stroke-width="1" stroke-dasharray="1.2 2.2"/>'+wreath+icons[id-1]+'<path d="M37 102Q56 80 82 88" stroke="#fff0b4" stroke-width="1.8" fill="none" opacity=".9"/><path d="M47 157Q71 169 93 144" stroke="#4d2e12" stroke-width="1.6" fill="none" opacity=".6"/></svg>';
}

// Decorative calligraphic names, never an authentication or handwritten signature.
export function atlasSignatureNames(names=[]){
 return names.filter(n=>typeof n==='string'&&n.trim()).map(n=>{const words=n.trim().split(/\s+/);return words[0]+(words.length>1?' '+words.slice(1).map(w=>w[0]+'.').join(' '):'')});
}
// Fixed, padded SVG signature area: every name has its own baseline and fits the page.
export function renderAtlasSignatures(names=[]){
 const list=atlasSignatureNames(names);
 if(!list.length)return '';
 const count=list.length,step=Math.min(24,64/count),font=Math.min(24,step*.94);
 const rows=list.map((name,i)=>{
  const y=36+(i-(count-1)/2)*step+font*.29;
  const length=Math.min(132,Math.max(font*.8,[...name].length*font*.52));
  return '<text class="atlas-signature-name" x="78" y="'+y.toFixed(2)+'" font-size="'+font.toFixed(2)+'" textLength="'+length.toFixed(2)+'" lengthAdjust="spacingAndGlyphs" transform="rotate('+(-3+i%3)+' 78 '+y.toFixed(2)+')">'+escapeHtml(name)+'</text>';
 }).join('');
 return '<svg class="atlas-signature-ink" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 156 72" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+escapeHtml('Izen kaligrafiko apaingarriak: '+list.join(', '))+'">'+rows+'</svg>';
}
export function renderMuseumPassport({teamName='Taldea',memberNames=[],completedIds=[],preview=false,animate=false,animateMission=1,otherUnknown=false,completedAt={},variant='default',nextMission=0}={}){
 const earned=new Set(completedIds.filter(id=>[1,2,3,4].includes(id)));
 if(variant==='atlas'){
  const seals=roman.map((n,i)=>{
   const id=i+1,won=earned.has(id),available=nextMission===id;
   const mark=won?'OSATUTA':available?'MARTXAN':id>2?'PRESTATZEN':otherUnknown?'EGIAZTATU GABE':'ZAIN';
   return '<li class="mp-slot atlas-seal'+(won?' mp-earned':'')+(available?' is-current':'')+'"><span class="mp-stamp atlas-ink-stamp">'+atlasSeal(id,won,available,mark)+'</span>'+(won&&!preview?stampDate(completedAt[id]):'<span class="atlas-seal-caption">'+(won?'OSATUTA':available?'Hurrengo zigilua':id>2?'Prestatzen':'Zain')+'</span>')+'</li>';
  }).join('');
  const medals=[1,2,3,4].filter(id=>earned.has(id));
  return '<section class="mp-passport atlas-book" aria-label="Ikerketa-pasaportea"><div class="atlas-book-spread"><div class="atlas-book-page atlas-identity"><div class="atlas-paper-frame"><span class="atlas-page-emblem" aria-hidden="true">✧</span><h3>IKERTZAILEAREN<br>PASAPORTEA</h3><div class="atlas-identity-photo" aria-hidden="true"><img src="./assets/atlas-identity-photo.png" alt="" width="232" height="190"></div><span class="atlas-team-label">TALDEA</span><strong class="atlas-team-name">'+escapeHtml(teamName)+'</strong><div class="atlas-signatures" aria-label="Izen kaligrafiko apaingarriak">'+renderAtlasSignatures(memberNames)+'</div><span class="atlas-page-caption">MUSEOKO ARTXIBOA · XIX. MENDEA</span></div></div><div class="atlas-book-page atlas-stamp-page"><div class="atlas-paper-frame"><h3>ESPEDIZIOAREN<br>ZIGILUAK ETA DOMINAK</h3><ol class="mp-stamps atlas-seals">'+seals+'</ol><div class="mp-medals atlas-medals">'+(medals.length?medals.map(id=>'<div>'+atlasMedal(id)+'<span class="mp-award">'+roman[id-1]+'. MISIOA</span></div>').join(''):'<span class="atlas-medals-empty">Dominak misioak amaitzean lortuko dituzue.</span>')+'</div><span class="atlas-page-caption">'+earned.size+' / 4 · MISIO OSATUTA</span></div></div></div></section>';
 }
 const ceremony=variant==='ceremony';
 const slots=roman.map((n,i)=>{
   const won=earned.has(i+1);
   return `<li class="mp-slot${won?' mp-earned':''}${won&&i===animateMission-1&&animate?' mp-imprint':''}"><span class="mp-stamp${ceremony&&won?' mp-ceremony-ink':''}">${ceremony&&won?atlasSeal(i+1,true,false,'OSATUTA'):'<span class="mp-stamp-ring"><span>'+(won?'MUSEOA':'MISIOA')+'</span><b>'+n+'</b><span>'+(won?'ZIGILATUA':'· · ·')+'</span></span>'}</span><span class="mp-slot-label">${won?'Lortuta':otherUnknown&&i>0?'Museoan ikusi':'Zain'}</span>${won&&!preview?stampDate(completedAt[i+1]):''}</li>`;
 }).join('');
 return `<section class="mp-passport" aria-label="Ikerketa-pasaportea"><div class="mp-heading"><span>✦ &nbsp; MUSEOKO ARTXIBOA &nbsp; ✦</span><strong>IKERKETA-PASAPORTEA</strong><small>INPERIALISMOAREN GARAIA</small></div><div class="mp-spread"><div class="mp-identity"><span class="mp-label">TALDEA</span><strong class="mp-name">${escapeHtml(teamName)}</strong>${(ceremony?[1,2,3,4]:[1,2]).some(n=>earned.has(n))?'<div class="mp-medals">'+(ceremony?[1,2,3,4]:[1,2]).filter(n=>earned.has(n)).map(n=>'<div>'+ (ceremony?atlasMedal(n):medal(n))+'<span class="mp-award">'+roman[n-1]+'. MISIOAREN DOMINA</span></div>').join('')+'</div>':'<span class="mp-unearned-emblem" aria-hidden="true">✧</span><span class="mp-award">IKERKETA HISTORIKOA</span>'}</div><div class="mp-page"><span class="mp-label">MISIOEN ZIGILUAK</span><ol class="mp-stamps">${slots}</ol><span class="mp-count">${otherUnknown?'Gainerako zigiluak museoan':earned.size+' / 4 misio osatuta'}</span>${earned.size===4&&!preview&&roman.every((_,i)=>confirmedStamp(completedAt[i+1]))?'<div class="mp-final-date">ESPEDIZIOA AMAITUTA · '+stampDate(roman.map((_,i)=>confirmedStamp(completedAt[i+1])).sort().at(-1))+'</div>':''}</div></div>${preview?'<p class="mp-preview">IRAKASLEAREN AURREBISTA · SIMULAZIOA</p>':''}</section>`;
}
