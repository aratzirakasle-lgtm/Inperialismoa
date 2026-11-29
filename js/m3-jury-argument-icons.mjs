const ink='#543c30', gold='#d6a34c', blue='#47829a', teal='#55958b', red='#bb6759', paper='#f4d8a3', cream='#f8e8c7';
const svg = body => '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke="'+ink+'" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
const flag=(x,y,colors)=>'<path d="M'+x+' '+(y+1)+'v25" fill="none"/>'+colors.map((color,i)=>'<path d="M'+(x+1+i*7)+' '+y+'h7v15h-7z" fill="'+color+'" stroke="none"/>').join('')+'<path d="M'+(x+1)+' '+y+'h21v15h-21z" fill="none"/>';
const globe=(x=32,y=30,r=22)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+blue+'"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+r*.48+'" ry="'+r+'" fill="none" stroke="#d7ede5"/><path d="M'+(x-r)+' '+y+'h'+(r*2)+' M'+(x-r*.87)+' '+(y-r*.48)+'h'+(r*1.74)+' M'+(x-r*.87)+' '+(y+r*.48)+'h'+(r*1.74)+'" stroke="#d7ede5" fill="none"/>';
const calendar=(year)=>'<rect x="9" y="12" width="44" height="39" rx="5" fill="'+paper+'"/><path d="M9 23h44V17q0-5-5-5H14q-5 0-5 5z" fill="'+red+'"/><path d="M19 8v9m24-9v9" stroke="'+ink+'" stroke-width="3"/><text x="31" y="39" text-anchor="middle" fill="'+ink+'" stroke="none" font-size="13" font-family="Georgia,serif" font-weight="bold">'+year+'</text>';
const map=(fill=teal)=>'<path d="M9 16l15-7 16 8 15-7v39l-15 7-16-8-15 7z" fill="'+paper+'"/><path d="M24 9v39l16 8V17z" fill="'+fill+'"/><path d="M24 9v39m16-31v39" fill="none"/>';
const africa=(fill=gold)=>'<path d="M13 11l13-5 15 4 10 9-5 12-7 5-4 16-7 6-8-14 1-10-11-9z" fill="'+fill+'"/><path d="M47 43l4-5-1 13-5 5z" fill="'+teal+'"/>';
const ship=()=>'<path d="M8 42h48l-9 13H18z" fill="'+red+'"/><path d="M30 9v33M31 12l18 25H31z" fill="'+paper+'"/><path d="M27 19L13 37h14z" fill="'+cream+'"/><path d="M6 59q5-4 10 0t10 0t10 0t10 0t10 0" stroke="'+blue+'" fill="none" stroke-width="2.5"/>';
const treaty=()=>'<path d="M16 8h35v36H16z" fill="'+paper+'"/><path d="M16 8q-10 0-10 9h10m35 27q0 9-9 9H11q5-2 5-9" fill="'+cream+'"/><path d="M23 18h21m-21 7h19m-19 7h13" fill="none"/><circle cx="43" cy="43" r="8" fill="'+red+'"/><path d="m39 49-3 10 7-4 5 4-1-10" fill="'+gold+'"/>';
const compass=(cross=false)=>'<path d="M32 7v50M7 32h50" stroke="'+ink+'" fill="none" opacity=".5"/><path d="M32 7l-6 10h12zM57 32l-10-6v12zM32 57l6-10H26zM7 32l10 6V26z" fill="'+gold+'"/><path d="'+(cross?'M32 12v40M12 32h40':'M21 14v36m22-36v36')+'" stroke="'+blue+'" stroke-width="5" fill="none"/><circle cx="32" cy="32" r="5" fill="'+red+'"/>';
const pin=(x,y)=>'<path d="M'+x+' '+(y+13)+'q-9-12-9-16a9 9 0 0 1 18 0q0 4-9 16z" fill="'+red+'"/><circle cx="'+x+'" cy="'+(y-3)+'" r="3" fill="'+cream+'"/>';
const icons = {
  'j1-fachoda-lehen':svg(calendar('1884')),
  'j1-kolonizazioa':svg(globe(31,28,21)+'<path d="M13 50h37v6H13z" fill="'+gold+'"/>'),
  'j1-tirabirak':svg(treaty()+'<path d="M5 32h9m-4-4v8" stroke="'+blue+'" fill="none"/>'),
  'j2-berdinak':svg(compass(false)),
  'j2-sudan':svg(compass(true)),
  'j2-alemania-italia':svg(flag(8,14,['#48413e','#b65d51',gold])+flag(35,23,[teal,cream,red])+'<path d="M12 51h41" stroke="'+blue+'" stroke-width="3"/>'),
  'j3-hedapena':svg(africa(teal)+pin(30,29)),
  'j3-belgika':svg(africa(gold)+flag(36,9,['#49423c',gold,red])),
  'j3-indotxina':svg(map(blue)+pin(44,29)),
  'j4-portugal-espainia':svg(flag(7,13,[teal,red,red])+flag(35,22,[red,gold,red])+'<path d="M12 51h41" stroke="'+blue+'" stroke-width="3"/>'),
  'j4-italia':svg(africa(teal)+flag(36,9,[teal,cream,red])),
  'j4-kongo':svg(africa(gold)+pin(28,34)),
  'j5-europa':svg(globe(32,30,23)+'<path d="m27 17 7-2 6 6-3 7-8-2-5 4-5-6z" fill="'+gold+'"/>'),
  'j5-pazifikoa':svg(ship()),
  'j5-hedapenik-ez':svg(map(teal)+'<path d="M15 35h33" stroke="'+blue+'" stroke-width="3" fill="none"/>'),
  'j6-japonia':svg(flag(13,12,[cream,cream,cream])+'<circle cx="24" cy="19.5" r="4.5" fill="'+red+'" stroke="none"/><path d="M37 37q11-11 20-3l-7 7 5 6-11 6-13-5z" fill="'+teal+'"/>'),
  'j6-kontrola':svg(map(blue)+pin(18,29)+pin(46,35)),
  'j6-gerrarik-ez':svg(flag(7,13,[red,cream,red])+flag(35,22,[red,gold,red])+'<path d="M12 51h41" stroke="'+blue+'" stroke-width="3"/>'),
};
export function argumentIcon(id){return icons[id] || svg(treaty());}
export const ARGUMENT_ICON_IDS=Object.freeze(Object.keys(icons));
