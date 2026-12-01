// Optional, non-grading help. All availability and usage are checked by the server.
export const HINT_SECONDS=Object.freeze([[450,660,900],[240,360,540],[300,450,660],[360,540,750],[600,840,1140],[540,750,1050]].map(Object.freeze));
export function availableLevel(exercise,seconds){return HINT_SECONDS[exercise-1]?.filter(n=>Number.isFinite(seconds)&&seconds>=n).length??0;}
export const HINTS={
  1:{
    room:['Begiratu aretoko hiru objektuei. Bakoitzak informazio mota bat eskaintzen du.','Hasi testuarekin; gero aztertu mapa eta azkenik irudia.','Atal bakoitza amaitzean, egiaztatu egindakoa. Itzuli iturrira zalantzarik baduzu.'],
    act:['Bilatu aktan noiz, zer eta zergatik gertatu zen.','Bereizi gertakariak eta helburuak. Irakurri esaldi osoa, ez hitz bakarra.','Konparatu datak eta kontinenteak iturriarekin; kausa eta ondorioa ordena logikoan lotu.'],
    map:['Aztertu maparen izenburua, geziak eta legenda.','Begiratu gezi bakoitzaren hasierari eta amaierari; ez nahastu lurraldea eta norabidea.','Konparatu mapa iturriko maparekin, osagai bat aldi bakoitzean: azalera, geziak eta legenda.'],
    cartoon:['Begiratu pertsonaiak, objektuak eta haien keinuak.','Bereizi ikusten duzuna eta egileak esan nahi duena.','Irudiko elementu bakoitza lotu testuinguru historikoarekin. Galdetu nork erabakitzen duen eta nor geratzen den kanpoan.']
  },
  2:{
    axes:['Begiratu iparrorratzari eta banderei.','Pentsatu potentzia bakoitzak lotu nahi zituen bi muturretan.','Bilatu bi proiektuen norabideak iturrian; marraztu bakoitza bereizita eta ondoren esleitu bandera.'],
    region:['Bilatu bi proiektuen gurutzagunea mapan.','Bereizi gatazkaren kokalekua eta potentzien beste koloniak.','Konparatu mapako eskualdeak; bilatu gatazkaren urtea iturrian, ez nahastu Berlingo datarekin.'],
    result:['Irakurri galdera bakoitzaren aditz nagusia.','Bereizi gatazkaren arrazoia, gertatutakoa eta ondorioa.','Iturrian bilatu proiektuen arteko talka eta ondorengo erabakiak. Konparatu hiru aukerak banan-banan.']
  },
  3:{
    territories:['Erabili atlasaren mapa eta legenda lurralde bakoitza kokatzeko.','Bilatu lurraldearen izena iturrian eta konparatu potentzien mapekin.','Banatu lana: aztertu potentzia baten lurraldeak lehenik, eta berrikusi besteak ondoren.'],
    strategies:['Begiratu lurraldeek mapan osatzen duten ibilbideari.','Bereizi ipar-hego norabidea, ekialde-mendebalde norabidea eta hedapenaren unea.','Alderatu potentzia bakoitzaren lurraldeen kokapena eta hedapenaren garaia, eta lotu estrategia egokiarekin.'],
    rivalry:['Bilatu bi hedapen-proiektuek elkar oztopatzen duten eremua.','Ez aukeratu soilik kolonia gehien dituztenak: aztertu proiektuen arteko harremana.','Itzuli Fachodako mapara eta alderatu bi norabideak atlasarekin.']
  },
  4:{
    open:['Ireki espedienteak banan-banan.','Irakurri txartel bakoitzeko testua; bilatu izen propioak eta lekuak.','Egin zerrenda labur bat: pertsona, lurraldea eta garaia. Ez erabaki izena oraindik zalantzak badituzu.'],
    read:['Irakurri pista osoa galderari erantzun aurretik.','Bilatu galderako hitz gakoa espedientearen testuan.','Konparatu hiru aukerak esaldiarekin; baztertu testuak onartzen ez dituenak.'],
    identify:['Lotu espedienteak potentziei, bildu dituzun aztarnak erabiliz.','Erabili atlasaren informazioa: pertsonak eta lurraldeak ez nahastu.','Konparatu espediente guztiak batera. Potentzia bakoitzak bere espedientea izan behar du.'],
    territories:['Bilatu lurralde bakoitzaren izena eta kokapena.','Alderatu atlasaren legenda eta espedienteetan aurkitutako informazioa.','Berrikusi espediente bat aldi bakoitzean. Egiaztatu ez dagoela falta den edo soberan dagoen lurralderik.'],
    check:['Berrikusi espediente guztiak egiaztatu aurretik.','Konparatu lurraldeen kopurua eta identifikazioaren emaitza.','Emaitza zuzena ez bada, itzuli iturrira eta berrikusi okerreko atala, ez aldatu dena ausaz.']
  },
  5:{
    intro:['Ikusi filmaren sarrera eta irakurri izenburua.','Idatzi agertzen diren lekuak eta garraiobideak.','Errepikatu sarrera behar baduzu; bilatu hedapenaren norabideari buruzko informazioa.'],
    identity:['Konparatu sarrerako aztarnak hiru potentziekin.','Pentsatu zein eskualdetan ari den hedapena gertatzen.','Erabili atlasaren eta klaseko iturriaren informazioa potentzia identifikatzeko; ez aukeratu garraiobideagatik bakarrik.'],
    film:['Irakurri muntaiaren urrats bakoitzeko aditza eta galdera.','Bereizi okupatzea, kontrolatzea, zabaltzea eta gatazka baten testuingurua.','Konparatu aukerak filmaren iturriarekin, erabaki bat aldi bakoitzean. Begiratu lekuari, ekintzari eta garaiari.']
  },
  6:{
    archive:['Ireki espediente bat eta irakurri planteatzen duen auzia.','Bereizi epaia, froga eta arrazoia: ez dira gauza bera.','Bilatu aurreko aretoetan ikusitako iturri egokia eta aztertu espedientea osorik.'],
    case:['Irakurri auziaren galdera eta iturriak epaia aukeratu aurretik.','Frogak gertatutakoa erakutsi behar du; argudioak zergatik den garrantzitsua azaldu.','Konparatu aukerak: epaia, froga eta argudioa elkarren artean bateragarriak izan behar dira eta iturriak babestu behar ditu.']
  }
};
export function mountMission3Hints({db,context,interval=15000}){
  let key='',available=0,busy=false,disposed=false,request=0,previous=null;
  const button=document.createElement('button');button.type='button';button.className='m3-hint-button';button.hidden=true;button.setAttribute('aria-haspopup','dialog');
  const dialog=document.createElement('dialog');dialog.className='m3-hint-dialog';dialog.setAttribute('aria-label','Aukerako laguntza');
  const heading=document.createElement('h2');heading.textContent='Laguntza · Pistak';
  const desc=document.createElement('p');desc.textContent='Aukerakoa da. Ez du zigiluetan edo notan eraginik.';
  const levels=document.createElement('div');levels.className='m3-hint-levels';
  const answer=document.createElement('p');answer.setAttribute('aria-live','polite');answer.className='m3-hint-answer';
  const close=document.createElement('button');close.type='button';close.textContent='Itxi';close.addEventListener('click',()=>dialog.close());
  dialog.append(heading,desc,levels,answer,close);
  const get=()=>{const c=context();return c&&c.host&&!c.completed&&HINTS[c.exercise]?.[c.stage]?c:null;};
  const identity=c=>c?c.exercise+':'+c.stage:'';
  const reset=()=>{available=0;button.hidden=true;answer.textContent='';if(dialog.open)dialog.close();levels.replaceChildren();};
  function render(){
    button.hidden=available===0;button.textContent='Laguntza ('+available+'/3)';button.setAttribute('aria-label','Laguntza: '+available+' pista eskuragarri');
    if(!dialog.open)return;
    const c=get();if(!c||identity(c)!==key||!available){dialog.close();return;}
    if(levels.childElementCount===available)return;
    levels.replaceChildren();
    for(let n=1;n<=available;n++){
      const b=document.createElement('button');b.type='button';b.textContent=n+'. pista';b.addEventListener('click',()=>void claim(n));levels.append(b);
    }
  }
  async function claim(n){
    const c=get(),stamp=request;if(!c||identity(c)!==key||n>available||busy||disposed)return;
    busy=true;for(const b of levels.children)b.disabled=true;
    try{
      const r=await db.rpc('mission3_hint_access',{p_exercise:c.exercise,p_level:n,p_stage:c.stage});
      if(disposed||request!==stamp||identity(get())!==key||!dialog.open)return;
      if(r.error||r.data?.granted!==true){answer.textContent='Pista ezin izan da eskuratu. Saiatu berriro.';return;}
      answer.textContent=HINTS[c.exercise][c.stage][n-1];
    }catch{if(!disposed&&request===stamp)answer.textContent='Konexioa egiaztatu eta saiatu berriro.';}
    finally{busy=false;for(const b of levels.children)b.disabled=false;}
  }
  button.addEventListener('click',()=>{if(!available||!get()||dialog.open)return;answer.textContent='';levels.replaceChildren();dialog.showModal();render();});
  dialog.addEventListener('close',()=>{levels.replaceChildren();answer.textContent='';if(!button.hidden&&button.isConnected)button.focus({preventScroll:true});});
  let pending=false,lastPoll=0;
  async function refresh(force=false){
    if(disposed)return;const c=get(),next=identity(c);
    if(next!==key||c?.host!==previous){request++;key=next;previous=c?.host;reset();lastPoll=0;if(c){c.host.append(button,dialog);}}
    if(!c||document.hidden||pending||(!force&&Date.now()-lastPoll<interval))return;
    const stamp=request;pending=true;lastPoll=Date.now();
    try{
      const r=await db.rpc('mission3_hint_access',{p_exercise:c.exercise,p_level:0,p_stage:c.stage});
      if(disposed||stamp!==request||identity(get())!==key)return;
      const n=r.error?0:Number(r.data?.available);
      available=Number.isInteger(n)&&n>=0&&n<=3?n:0;
      if(!available&&dialog.open)dialog.close();
      render();
    }catch{if(stamp===request){reset();}}finally{pending=false;}
  }
  // The cheap local tick observes room/phase changes, but only polls the server every 15s.
  const ticker=setInterval(()=>void refresh(),1000);
  const wake=()=>void refresh(true);window.addEventListener('online',wake);window.addEventListener('focus',wake);
  document.addEventListener('visibilitychange',wake);void refresh(true);
  return ()=>{disposed=true;request++;clearInterval(ticker);window.removeEventListener('online',wake);window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake);if(dialog.open)dialog.close();button.remove();dialog.remove();};
}
