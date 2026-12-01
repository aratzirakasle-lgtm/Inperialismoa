import {connectMission4Room} from './m4-room-session.mjs';
let session=null,host=null;
const gate=document.getElementById('m4-gate'),room=document.getElementById('viewport'),footer=document.querySelector('footer.toolbar');
function closeRoom(){session?.dispose();session=null;window.m4MakinaGame?.detach();host?.remove();room.hidden=true;room.inert=true;footer.hidden=true;footer.inert=true;gate.hidden=false;gate.textContent='Ezin izan da ariketa ireki. Egiaztatu saioa. ';const a=document.createElement('a');a.href='./index.html';a.textContent='Museora itzuli';gate.append(a)}
async function init(){try{const game=window.m4MakinaGame;if(!game)throw Error('Missing game');host=document.createElement('div');room.before(host);session=await connectMission4Room(1,{project:game.project,restore:game.restore,onDeny:closeRoom,host,room:document.body});room.hidden=false;room.inert=false;footer.hidden=false;footer.inert=false;gate.hidden=true;game.attach(session);const back=footer.querySelector('a');if(back)back.href=session.home}catch(error){console.error('Makina:',error);closeRoom()}}
if(document.readyState==='complete')void init();else window.addEventListener('load',init,{once:true});
