/* Inperialismoa · C kontzeptua · autentifikatutako ikaslearen ataria.
 * Egoeran jadanik dauden datuak erabiltzen ditu. Ez du idazketarik egiten.
 */
const esc = input => String(input??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const display = {
  1:{title:"Aurrekarriak eta oinarriak"},
  2:{title:"Inperialismoaren faktoreak"},
  3:{title:"Inperioen banaketa"},
  4:{title:"Inperioen itzalak"}
};
const hotspot=(css,label,attrs="") =>
 '<button type="button" class="c-museo-hotspot '+css+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+attrs+'><span class="c-museo-sr">'+esc(label)+'</span></button>';
export function renderVestibuloC({teamName,completedIds=[],preview=false,mission2Open=true,mission3Open=false,mission4Open=false}={}){
 const done=new Set(completedIds.filter(id=>id===1||id===2||id===3||id===4));
 const complete1=done.has(1),complete2=done.has(2),complete3=done.has(3),complete4=done.has(4);
 const count=done.size,pct=count*25;
 const canEnter2=preview||mission2Open&&complete1;
 const canEnter3=preview||mission3Open&&complete1&&complete2;
 // mission4Open is the authoritative access RPC, including the class exception.
 const canEnter4=preview||mission4Open;
 const nextId=preview?([1,2,3,4].find(id=>!done.has(id))||0):canEnter4&&!complete4?4:complete1?(complete2?(complete3?(complete4?0:4):3):2):1;
 const activeId=nextId===1?1:nextId===2&&canEnter2?2:nextId===3&&canEnter3?3:nextId===4&&canEnter4?4:0;
 const nextLabel=nextId?nextId+'. Misioa:\n'+display[nextId].title+((nextId===2&&!canEnter2)||(nextId===3&&!canEnter3)||(nextId===4&&!canEnter4)?'\n(Blokeatuta)':''):"Lau misioak osatuta";
 const rawName=String(teamName||"Taldea").trim().slice(0,80)||"Taldea";
 const safeName=esc(rawName);
 const nameSize=rawName.length>18?"smaller":rawName.length>12?"small":"";
 // Jatorrizko irudian "Atlas · 1 / 4 · 25 %" ageri da.
 // Egoera berdina denean, ez dugu papera alferrik estaltzen.
 // Inpimatutako izen, aurrerapen eta hurrengo misioaren gaineko letrak beti kentzen dira.
 // Pergaminoa gardentasuneko geruza txiki batekin leheneratzen da.
 const zones=[
  hotspot("c-museo-portal c-museo-m1 "+(complete1?"is-complete":"is-available is-next"),
   "1. misioa: "+display[1].title+". "+(complete1?"Osatuta":"Eskuragarri"),'data-state="'+(complete1?"complete":"available")+'" data-mission="1"'),
  hotspot("c-museo-portal c-museo-m2 "+(complete2?"is-complete":canEnter2?"is-available is-next":"is-locked"),
   "2. misioa: "+display[2].title+". "+(complete2?"Osatuta":canEnter2?"Eskuragarri":"Blokeatuta"),
   'data-state="'+(complete2?"complete":canEnter2?"available":"locked")+'" '+(canEnter2?'data-mission="2"':'disabled')),
  hotspot("c-museo-portal c-museo-m3 "+(complete3?"is-complete":canEnter3?"is-available is-next":"is-upcoming"),"3. misioa: "+display[3].title+". "+(complete3?"Osatuta":canEnter3?"Eskuragarri":"Blokeatuta"),
   'data-state="'+(complete3?'complete':canEnter3?'available':'upcoming')+'" '+(canEnter3?'data-mission="3"':'disabled')),
  hotspot("c-museo-portal c-museo-m4 "+(complete4?"is-complete":canEnter4?"is-available is-next":"is-upcoming"),"4. misioa: "+display[4].title+". "+(complete4?"Osatuta":canEnter4?"Irekita · Sartu":"Itxita"),
   'data-state="'+(complete4?"complete":canEnter4?"available":"upcoming")+'" '+(canEnter4?'data-mission="4"':'disabled')),
  hotspot("c-museo-globe","Ikertzailearen atlasa: pasaportea, dominak eta aurrerapena",'data-c-globe="1" aria-haspopup="dialog"'),
  hotspot("c-museo-power","Irten museotik",'data-c-logout="1"'),
  hotspot("c-museo-book1","Taldearen espedientea: "+rawName+", "+count+"/4 misio",'data-c-ledger="1"'),
  hotspot("c-museo-book2",nextId?"Hurrengo erronka: "+display[nextId].title:"Hurrengo bi misioak prestatzen ari gara",
   nextId&&(nextId===1||nextId===2&&canEnter2||nextId===3&&canEnter3||nextId===4&&canEnter4)?'data-mission="'+nextId+'"':'disabled')
 ].join("");
 // Margolanaren jatorrizko zigilua (OSATUTA) benetakoa denean mantendu.
 // Bestela inprimatutako tinta bakarrik kendu, jatorrizko pergamino/metalaren
 // fotogramak berreskuratuz. Ez da gaineko beste zigilu edo txartelik gehitzen.
 const restoration1=complete1?'':'<img class="c-museo-banner-repair" src="./assets/museo-c-restauracion-mision1.svg?v=1" alt="" aria-hidden="true" draggable="false">';
 const restoration2=complete2
  ?'<img class="c-museo-banner-repair" src="./assets/museo-c-osatuta-mision2.svg?v=2" alt="" aria-hidden="true" draggable="false">'
  :'<img class="c-museo-banner-repair" src="./assets/museo-c-restauracion-mision2.svg?v=1" alt="" aria-hidden="true" draggable="false">';
 // Tinta sobre el material original. Los candados de M3/M4 ya están en la pintura.
 const lock='<svg viewBox="0 0 24 26" fill="none" aria-hidden="true" focusable="false"><path d="M6 11V7a6 6 0 0 1 12 0v4" stroke="currentColor" stroke-width="2.5"/><rect x="3" y="10" width="18" height="14" rx="2.5" fill="currentColor"/><path d="M12 15v4" stroke="#d4b170" stroke-width="2" stroke-linecap="round"/></svg>';
 const inscription=(id,label,active)=>'<span class="c-museo-inscription c-museo-inscription-'+id+(active?' is-next':' is-locked')+'" aria-hidden="true">'+label+'</span>';
 const compass='<svg class="c-museo-engraved-compass" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" stroke-width=".8" opacity=".8"/><path d="M32 6L37 27 58 32 37 37 32 58 27 37 6 32 27 27Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M32 6L37 27 32 32 27 27ZM58 32L37 37 32 32 37 27ZM32 58L27 37 32 32 37 37ZM6 32L27 27 32 32 27 37Z" fill="currentColor" opacity=".72"/><circle cx="32" cy="32" r="3" fill="#d5b16a"/></svg>';
 const inscriptions=(complete1?'':compass+inscription(1,activeId===1?'HASI':'IREKITA',true))+(complete2?'':inscription(2,canEnter2?(activeId===2?'HASI':'IREKITA'):lock+'<span>BLOKEATUTA</span>',canEnter2));
 const medal=(id,complete,open)=>'<span class="c-museo-m'+id+'-live c-museo-engraved-medal '+(complete?'is-complete':open?'is-open':'is-locked')+'" aria-hidden="true">'+(complete?'<i>✓</i><b>OSATUTA</b>':open?'<b>IREKITA</b><i>'+(activeId===id?'HASI':'✦')+'</i>':lock+'<b>BLOKEATUTA</b>')+'</span>';
 const lettering=[1,2,3,4].map(id=>{
  const titles={1:'Aurrekarriak\neta oinarriak',2:'Inperialismoaren\nfaktoreak',3:'Inperioen\nbanaketa',4:'Inperioen\nItzalak'};
  return '<div class="c-museo-mission-lettering c-museo-mission-lettering-'+id+'" aria-hidden="true"><span class="c-museo-mission-heading">'+id+'. MISIOA</span><span class="c-museo-mission-title">'+esc(titles[id])+'</span></div>';
 }).join('');
 const mobileMissions=[1,2,3,4].map(id=>{
  const doneMission=done.has(id);
  const published=id<=3||canEnter4||complete4;
  const unlocked=id===1||id===2&&canEnter2||id===3&&canEnter3||id===4&&canEnter4;
  const state=doneMission?'Osatuta':unlocked?(id===activeId?'IREKITA · HASI':'IREKITA'):'BLOKEATUTA';
  return '<button type="button" class="c-museo-mobile-mission'+(id===activeId?' is-next':'')+(id===3&&mission3Open&&!doneMission?' m3-released':id===4&&canEnter4&&!doneMission?' m4-released':'')+'" '+(published&&unlocked?'data-mission="'+id+'"':'disabled')+'><span class="c-museo-mobile-index">'+String(id).padStart(2,'0')+'</span><span class="c-museo-mobile-info"><strong>'+esc(display[id].title)+'</strong><small>'+state+'</small></span><span class="c-museo-mobile-mark" aria-hidden="true">'+(doneMission?'✓':!published||!unlocked?'🔒':'→')+'</span></button>';
 }).join('');
 const toolbar='<div class="c-museo-toolbar"><span class="c-museo-toolbar-brand">✦ MUSEO DIGITALA <span>· 4 MISIO</span></span>'+
 '<span class="c-museo-toolbar-team" title="'+safeName+'">Taldea: <strong>'+safeName+'</strong></span>'+
 '<div class="c-museo-toolbar-actions">'+
 (!preview&&mission3Open&&!complete3?'<span class="c-museo-m3-release-notice" role="status">🔓 3. MISIOA IREKITA'+(canEnter3?' · HASI':' · Amaitu 2. misioa lehenik')+'</span>':'')+
 (!preview&&canEnter4&&!complete4?'<span class="c-museo-m4-release-notice" role="status">🔓 4. MISIOA IREKITA · INPERIOEN ITZALAK</span>':'')+
 (preview?'<span class="c-museo-preview-tag">IRAKASLEAREN AURREBISTA · EZ DA GORDETZEN</span>':'')+
 (!preview&&activeId?'<button type="button" data-mission="'+activeId+'" class="c-museo-alternative" aria-label="Jarraitu gordetako aurrerapenetik">Jarraitu gordetako lekutik →</button>':'')+
 '<button type="button" data-c-toggle="1" class="c-museo-alternative">Aurreko ikuspegia</button>'+
 (preview?'<button type="button" data-view="teacher" class="c-museo-return">← Irakaslearen panela</button>':'')+
 '<button type="button" data-c-logout="1" class="c-museo-exit">Irten ↗</button>'+
 '</div></div>';
 return '<div class="c-museo-home" lang="eu">'+
 '<div class="c-museo-stage" aria-label="Ongi etorri, ikertzaileak. Inperialismoaren garaia. Lau misioko museoa">'+
 '<img class="c-museo-picture" src="./assets/museo-c-vestibulo-original.png" width="1672" height="941" alt="" aria-hidden="true" draggable="false" loading="eager" fetchpriority="high">'+
 restoration1+restoration2+inscriptions+lettering+medal(3,complete3,canEnter3)+medal(4,complete4,canEnter4)+
 '<div class="c-museo-real-data">'+
 '<span class="c-museo-top-team '+nameSize+'" title="'+safeName+'">Taldea: '+safeName+'</span>'+
 '<span class="c-museo-book-name '+nameSize+'" title="'+safeName+'">'+safeName+'</span>'+ 
 '<span class="c-museo-book-progress">'+count+' / 4</span>'+ 
 '<span class="c-museo-book-percent">'+pct+' %</span>'+ 
 '<span class="c-museo-book-bar"><i style="width:'+pct+'%"></i></span>'+ 
 '<span class="c-museo-book-next">'+esc(nextLabel)+'</span>'+ 
 // Zigilu organikoak berak estaltzen ditu erreferentziako markak.

 '</div>'+
 '<div class="c-museo-hotspots">'+zones+'</div></div>'+toolbar+
 '<section class="c-museo-mobile-guide" aria-label="Misioen nabigazioa"><h1 class="c-museo-mobile-welcome">Ongi etorri, ikertzaileak</h1><div class="c-museo-mobile-summary"><button type="button" class="c-museo-mobile-atlas" data-c-globe="1" aria-haspopup="dialog">✧ Ikertzailearen atlasa · Pasaportea</button><h2>Taldearen espedientea</h2><strong>'+safeName+'</strong><p>'+count+' / 4 misio osatuta · '+pct+' %</p><div class="c-museo-mobile-progress" role="img" aria-label="'+pct+' % aurrerapena"><span style="width:'+pct+'%"></span></div><p><b>Hurrengo erronka:</b> '+esc(nextLabel).replace(/\n/g,' ')+'</p></div><h2>Misioen aretoak</h2><div class="c-museo-mobile-missions">'+mobileMissions+'</div></section>'+ 
 '<p class="c-museo-footer">'+(preview?'Irakaslearen aurrebista · Lau misioak ikus daitezke. Ez da ikasleen aurrerapenik gordetzen.':'Zuen taldearen benetako aurrerapena azaltzen da. '+(canEnter4?'4. misioa irekita dago.':'4. misioa itxita dago.'))+'</p>'+
 '</div>';
}
export const C_MUSEO_TITULUAK=Object.freeze(Object.fromEntries(Object.entries(display).map(([id,v])=>[id,v.title])));
