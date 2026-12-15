const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titles=['Gerraren atarian','Lubakien infernua','Urte erabakigarria'];
const phases=[
 ['Alemaniaren gorakada','Diplomazia','Aliantzak','Itunen kronologia','Maroko','Bosnia','Balkanak','Gogoeta','Sarajevo','Kronologia','Mobilizazioa'],
 ['2.1 · Plana','2.1 · Ondorioak eta frogak','2.1 · Dokumentuak','2.1 · Egunkaria','2.2 · Mapa','2.2 · Ordena eta loturak','2.2 · Txostena',...Array.from({length:12},(_,i)=>'2.'+(3+Math.floor(i/3))+' · '+(i%3+1)+'. atala')],
 Array.from({length:18},(_,i)=>'3.'+(Math.floor(i/3)+1)+' · '+(i%3+1)+'. atala')];
const date=v=>v&&!Number.isNaN(new Date(v).getTime())?new Intl.DateTimeFormat('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(v)):'—';
const rows=r=>Array.isArray(r?.data)&&!r.error?r.data:null;
export function renderWarTeacherBoard(teams,stamps,partial,third,open=new Set()){
 const seals=rows(stamps),p12=rows(partial),p3=rows(third);
 const by=(list,id,m)=>list?.find(r=>String(r.team_id)===String(id)&&(m==null||Number(r.mission_id)===m));
 const state=(team,m)=>{
  const seal=by(seals,team.id,m),source=m===3?p3:p12,r=by(source,team.id,m===3?null:m),total=phases[m-1].length;
  const n=seal?total:r?Math.max(0,Math.min(total,Number(r.passed)||0)):null;
  return {seal,r,total,n,unknown:source===null&&!seal,sealError:seals===null,next:n===null?'Sin registro':n===total?(seal?'Completada':'Todas las fases verificadas; sello pendiente'):phases[m-1][n]};
 };
 const cell=s=>{
  const pct=s.n===null?null:Math.round(s.n*100/s.total);
  return '<div class="war-progress-cell"><strong>'+(s.seal?'✓ ': '')+(pct===null?(s.unknown?'No disponible':'Sin registro'):pct+'% · '+s.n+'/'+s.total)+'</strong>'+(pct===null?'':'<progress max="'+s.total+'" value="'+s.n+'" aria-label="'+s.n+' de '+s.total+' fases verificadas"></progress>')+'<small>'+esc(s.seal?'Sello oficial':s.sealError?'Sello sin verificar':s.next)+'</small></div>';
 };
 const delay=s=>!s.seal&&s.r&&Object.hasOwn(s.r,'advanced_at')&&s.n<s.total&&new Date(s.r.updated_at)-new Date(s.r.advanced_at||s.r.started_at)>=300000?' · Revisar: más de 5 min entre registros sin un nuevo avance.':'';
 const detail=(s,m)=>'<div><strong>'+m+'. '+esc(titles[m-1])+'</strong><p>Fases verificadas: '+(s.n===null?'—':s.n+'/'+s.total)+' · '+esc(s.next)+esc(delay(s))+'</p><p>Envíos de seguimiento: '+esc(s.r?.submissions??s.r?.attempts??'—')+' · Primera actividad: '+esc(date(s.r?.started_at))+' · Última actividad: '+esc(date(s.r?.updated_at))+'</p><p>Último avance: '+esc(date(s.r?.advanced_at))+' · Sello: '+esc(s.seal?date(s.seal.completed_at):s.sealError?'No disponible':'Pendiente')+'</p></div>';
 return '<p class="card-sub">'+(seals===null||p12===null||p3===null?'Algunos registros no están disponibles; no se interpretan como cero. ':'')+'Los porcentajes reflejan fases verificadas por el servidor, no tiempo de juego. Los envíos no equivalen a errores. Sin registro significa que todavía no se ha recibido actividad verificable.</p><div class="table-scroll"><table class="war-progress-table"><thead><tr><th>Equipo</th>'+titles.map((t,i)=>'<th>'+(i+1)+'. '+esc(t)+'</th>').join('')+'<th>Detalle</th></tr></thead><tbody>'+teams.map(team=>{
  const s=[1,2,3].map(m=>state(team,m));
  return '<tr><th scope="row">'+esc(team.name)+'</th>'+s.map(v=>'<td>'+cell(v)+'</td>').join('')+'<td><details data-war-team="'+esc(team.id)+'" '+(open.has(String(team.id))?'open':'')+'><summary>Ver detalle</summary>'+s.map((v,i)=>detail(v,i+1)).join('')+'</details></td></tr>';
 }).join('')+'</tbody></table></div>'+(teams.length?'':'<p>No hay equipos en la clase seleccionada.</p>');
}
