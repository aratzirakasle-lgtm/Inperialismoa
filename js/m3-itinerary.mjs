export const ROOMS=[
{title:'Berlingo areto sekretua',objective:'Berlingo Konferentziaren akta, mapa eta karikatura aztertzea.'},
{title:'Fachodako bidegurutzea',objective:'Britainia Handiaren eta Frantziaren hedapen-proiektuak ulertzea eta Fachodako gatazka azaltzea.'},
{title:'Inperioen atlas ezkutua',objective:'Hiru inperioen lurraldeak eta hedapen-estrategiak alderatzea.'},
{title:'Lau inperioen enigma',objective:'Lau espedienteak identifikatzea eta lurralde-inbentarioa osatzea.'},
{title:'Inperialismoa mugimenduan',objective:'Hedapen inperialistaren hiru filmak berreraikitzea.'},
{title:'Historiaren epaimahaia',objective:'Sei baieztapen historiko aztertzea, frogekin eta argudioekin.'}];
export function itineraryState(current,berlinDone,fachodaDone,teacherSecond=false,options={}){
const completed=[
  !!berlinDone,!!fachodaDone,!!options.atlasDone,!!options.enigmaDone,
  !!options.cinemaPreview&&!!options.cinemaDone,false,
];
const prerequisites = index => completed.slice(0,index).every(Boolean);
completed[5]=!!options.guided&&prerequisites(5)&&!!options.juryDone;
const previews=[
  true,berlinDone||teacherSecond||current===2,
  options.atlasAvailable&&(teacherSecond||(berlinDone&&fachodaDone)||current===3),
  options.enigmaPreview&&teacherSecond,options.cinemaPreview&&teacherSecond,options.juryAvailable,
];
return {count:completed.filter(Boolean).length,rooms:ROOMS.map((room,i)=>({
  ...room,id:i+1,current:current===i+1,complete:completed[i],
  available:options.guided?prerequisites(i):!!previews[i],
}))};
}
export function itineraryMarkup(current,berlinDone,fachodaDone,teacherSecond=false){
const {count,rooms}=itineraryState(current,berlinDone,fachodaDone,teacherSecond);
return '<div class="m3-itinerary-top"><div class="m3-itinerary-title"><span>❧ &nbsp; 3. MISIOA &nbsp; ❧</span><strong>Inperioen banaketa</strong></div><div class="m3-itinerary-progress" aria-live="polite"><span>Misioko aurrerapena</span><span class="m3-itinerary-dots" aria-hidden="true">'+rooms.map(r=>'<i class="'+(r.complete?'done ': '')+(r.current?'active':'')+'"></i>').join('')+'</span><b>'+count+' / 6</b></div></div><nav class="m3-itinerary-path" aria-label="3. misioaren ariketen ibilbidea">'+rooms.map(r=>'<button type="button" class="m3-itinerary-step'+(r.current?' is-current':'')+(r.complete?' is-complete':'')+(!r.available?' is-locked':'')+'" data-m3-room="'+r.id+'" '+(r.current?'aria-current="step" ':'')+(!r.available?'disabled ':'')+'aria-label="'+r.id+'. '+r.title+' · '+(r.complete?'Osatuta':r.current?'Oraingo ariketa':r.available?'Eskuragarri':'Blokeatuta')+'"><span class="m3-itinerary-medal" style="--medal-pos:'+((r.id-1)*20)+'%"><span class="m3-itinerary-num">'+r.id+'</span>'+(r.complete?'<span class="m3-itinerary-check" aria-hidden="true">✓</span>':!r.available?'<span class="m3-itinerary-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>':'')+'</span><span class="m3-itinerary-label">'+r.title+'</span></button>').join('')+'</nav><div class="m3-itinerary-objective"><b>Oraingo ariketa: '+rooms[current-1].title+'</b><span><b>Helburua:</b> '+rooms[current-1].objective+'</span></div>';
}

export function itineraryMiniMarkup(current,berlinDone,fachodaDone,teacherSecond=false){const {count,rooms}=itineraryState(current,berlinDone,fachodaDone,teacherSecond);return '<span class="m3-mini-title">3. misioa</span><span class="m3-mini-medals" aria-hidden="true">'+rooms.map(r=>'<i class="'+(r.complete?'is-complete ':'')+(r.current?'is-current':'')+'">'+r.id+'</i>').join('')+'</span><span class="m3-mini-count">'+count+'/6</span><span class="m3-mini-arrow" aria-hidden="true">▴</span><span class="m3-mini-sr">'+rooms[current-1].title+' · Misioko ibilbidea</span>';}

export function itineraryHeaderMarkup(current,berlinDone,fachodaDone,teacherSecond=false,options={}){const {count,rooms}=itineraryState(current,berlinDone,fachodaDone,teacherSecond,options);return '<div class="m3-brand43"><img src="./assets/m3-header-brand49.webp" alt="Inperialismoa · Museo digital de historia" draggable="false"></div><div class="m3-title43"><b>3. MISIOA</b><strong>Inperioen banaketa</strong></div><nav class="m3-medals43" aria-label="3. misioaren ariketak">'+rooms.map(r=>'<button type="button" class="m3-medal43'+(r.current?' is-current':'')+(r.complete?' is-complete':'')+'" data-m3-room="'+r.id+'" '+(!r.available?'disabled ':'')+(r.current?'aria-current="step" ':'')+' title="'+r.title+'" aria-label="'+r.id+'. '+r.title+' · '+(r.current?'Oraingo ariketa':r.complete?'Osatuta':r.available?'Eskuragarri':'Blokeatuta')+'"><span class="m3-medal-disc49">'+r.id+'</span>'+(r.complete?'<i aria-hidden="true">✓</i>':'')+'</button>').join('')+'</nav><span class="m3-progress43" aria-live="polite" aria-label="Misioko aurrerapena">'+count+' / 6</span>';}
