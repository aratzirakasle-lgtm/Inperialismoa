// Teacher-only didactic proposal, not an official curricular grade or a validator.
import {phaseNames} from './ww1-m2-formative.mjs';
export const levels=Object.freeze([{id:'unobserved',label:'Sin evidencia observada'},{id:'initial',label:'Inicial'},{id:'developing',label:'En desarrollo'},{id:'achieved',label:'Logrado'},{id:'advanced',label:'Avanzado'}]);
export const rubric=Object.freeze([
 {exercise:1,pdf:'63–66',competence:'Explicación causal e interpretación de fuentes',indicators:[
  'Identifica la secuencia y el objetivo temporal del plan Schlieffen.',
  'Relaciona la resistencia en Bélgica y el freno en el Marne con el incumplimiento del plan.',
  'Selecciona conclusiones y las relaciona con las pruebas del expediente.',
  'Distingue representación de los taxis, localización y contenido de los documentos.',
  'Reconstruye el relato de Jean con los datos trabajados.'
 ],descriptors:{initial:'Identifica algunos datos, pero confunde el plan y lo ocurrido.',developing:'Distingue plan y resultado, con ayuda para conectar causas o pruebas.',achieved:'Relaciona plan, retraso y Marne; justifica la conclusión mediante las fuentes ofrecidas.',advanced:'Explica la relación causal en sus propias palabras y distingue qué permite afirmar cada documento.'},prompt:'¿Por qué era importante el plazo del plan y qué pruebas permiten explicar que no se cumplió?'},
 {exercise:2,pdf:'64, 67',competence:'Orientación espacial y relaciones entre frentes',indicators:[
  'Localiza los frentes y los lugares trabajados en el mapa con la referencia disponible.',
  'Ordena acontecimientos y relaciona cada uno con su consecuencia.',
  'Selecciona un informe coherente con la ofensiva rusa, los resultados y el traslado de tropas.'
 ],descriptors:{initial:'Reconoce lugares o acontecimientos aislados sin relacionarlos.',developing:'Localiza los frentes y reconstruye parte de la secuencia con apoyo.',achieved:'Localiza y ordena los hechos; vincula la ofensiva rusa con el efecto sobre el frente occidental.',advanced:'Explica con el mapa y la referencia cómo un resultado militar adverso puede coexistir con un efecto favorable en otro frente.'},prompt:'¿Cómo pudo la ofensiva rusa influir en el frente occidental pese a sus derrotas?'},
 {exercise:3,pdf:'63, 65, 68–69',competence:'Interpretación de esquemas y cambio histórico',indicators:[
  'Identifica los elementos de la sección de la trinchera.',
  'Relaciona los elementos con su función y la superioridad defensiva con la estabilización.',
  'Distingue los testimonios didácticos de 1914 y 1915 e identifica el cambio de fase.'
 ],descriptors:{initial:'Reconoce algún elemento sin explicar su función o la fase de la guerra.',developing:'Identifica elementos y fases con apoyo; la explicación de la estabilización es parcial.',achieved:'Relaciona el esquema, las funciones defensivas y el paso de movimiento a posiciones.',advanced:'Utiliza el esquema y los dos informes para explicar con sus palabras por qué el frente se estabilizó.'},prompt:'¿Qué relación hay entre la defensa que muestra el esquema y el cambio entre 1914 y 1915?'},
 {exercise:4,pdf:'68–70',competence:'Interpretación de experiencias humanas y naturaleza de las fuentes',indicators:[
  'Relaciona las notas ficticias de Jean con experiencias de la vida en las trincheras.',
  'Relaciona experiencias con consecuencias físicas y emocionales sin generalizar a todos los soldados.',
  'Completa el relato de Jean e identifica la naturaleza literaria de la obra de Remarque.'
 ],descriptors:{initial:'Reconoce experiencias aisladas o confunde relato ficticio y testimonio.',developing:'Relaciona experiencias y efectos con apoyo; distingue parcialmente las fuentes.',achieved:'Interpreta las notas y el relato, distingue ficción y obra literaria de posguerra y evita generalizaciones.',advanced:'Explica qué ilustran las notas y qué no permiten concluir sobre todos los soldados, utilizando la teoría y los materiales dados.'},prompt:'¿Qué podemos aprender de las notas ficticias de Jean y qué no podemos afirmar a partir de ellas?'},
 {exercise:5,pdf:'71',competence:'Comparación histórica y explicación del desgaste',indicators:[
  'Sitúa los dos combates en el mapa, el año y las iniciativas estudiadas.',
  'Compara los titulares, los resultados limitados y el coste humano.',
  'Distingue objetivo, resultado y coste humano para interpretar el desgaste.'
 ],descriptors:{initial:'Reconoce los combates pero confunde resultados, protagonistas o coste humano.',developing:'Compara algunos rasgos y distingue parcialmente objetivo y resultado.',achieved:'Compara Verdun y Somme y relaciona los resultados limitados con las graves pérdidas.',advanced:'Explica el desgaste mediante los titulares y el mapa, distinguiendo objetivos, resultados y consecuencias sin atribuir pruebas a imágenes de procedencia incierta.'},prompt:'¿Por qué se habla de desgaste si el objetivo de los dos combates era romper el frente?'},
 {exercise:6,pdf:'68, 71–73',competence:'Interpretación geográfica y síntesis del conflicto',indicators:[
  'Relaciona las regiones del atlas con los acontecimientos estudiados y el resultado de Gallipoli.',
  'Identifica la ubicación de Jutlandia, la flota del bloqueo y sus objetivos y efectos.',
  'Integra estabilización, expansión del conflicto, desgaste y bloqueo en la síntesis de 1916.'
 ],descriptors:{initial:'Reconoce noticias aisladas sin situarlas o relacionarlas.',developing:'Sitúa parte de los acontecimientos y reconoce efectos del bloqueo con apoyo.',achieved:'Relaciona estabilización, extensión del conflicto, desgaste y bloqueo en una síntesis coherente.',advanced:'Justifica la síntesis con el mapa y las referencias del PDF, explicando cómo el conflicto se extendió pese a la estabilización de los frentes principales.'},prompt:'¿Cómo explicarías que la guerra se extendiera aunque los frentes principales apenas se movieran?'}
]);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validRubricLevel(exercise,level){return Number.isInteger(exercise)&&exercise>=1&&exercise<=6&&levels.some(l=>l.id===level)}
// A separate manual assessment; no derivation from attempts, time, seals or progress.
export function setRubricLevel(drafts,teamId,exercise,level,visibleIds){
 if(!visibleIds.includes(teamId)||!validRubricLevel(exercise,level))return false;
 let entry=drafts.get(teamId);if(!entry){entry=new Map();drafts.set(teamId,entry)}
 if(level==='unobserved')entry.delete(exercise);else entry.set(exercise,level);
 return true;
}
export function renderRubric(team,assessments=new Map()){
 if(!team)return '';
 const manual=assessments.get(team.id)||new Map();
 return '<section class="ww1-rubric" aria-labelledby="rubric-title"><h3 id="rubric-title">Rúbrica competencial · '+esc(team.name)+'</h3><p>Propuesta didáctica basada en el PDF, pp. 63–73. Valoración docente manual de prueba, sin persistencia ni nota automática. Los sellos y los intentos no determinan el nivel. Sin evidencia no equivale a inicial.</p>'+rubric.map(r=>{
 const exercise=team.exercises.find(e=>e.n===r.exercise);
 const chosen=manual.get(r.exercise)||'unobserved';
 const status=exercise?.state==='done'?'Resolución de las tareas confirmada; no acredita explicación autónoma.':exercise?.state==='active'?'Actividad registrada; no acredita el logro.':exercise?.state==='pending'?'Sin actividad registrada; no equivale a falta de competencia.':'Sin datos confirmados.';
 return '<details class="ww1-rubric-item"><summary><strong>2.'+r.exercise+' · '+esc(r.competence)+'</strong> <span>· '+esc(levels.find(l=>l.id===chosen)?.label||levels[0].label)+'</span></summary><p>PDF: '+esc(r.pdf)+' · '+esc(status)+'</p><p><strong>Indicadores de la actividad existente</strong></p><ol>'+r.indicators.map((v,i)=>'<li><strong>'+esc(phaseNames[r.exercise-1][i])+'</strong>: '+esc(v)+'</li>').join('')+'</ol><dl>'+levels.filter(l=>l.id!=='unobserved').map(l=>'<dt>'+esc(l.label)+'</dt><dd>'+esc(r.descriptors[l.id])+'</dd>').join('')+'</dl><p><strong>Pregunta oral opcional, no requisito del juego:</strong> '+esc(r.prompt)+'</p><label for="rubric-level-'+r.exercise+'">Valoración manual del equipo</label><select data-rubric-exercise="'+r.exercise+'" id="rubric-level-'+r.exercise+'">'+levels.map(l=>'<option value="'+l.id+'"'+(chosen===l.id?' selected':'')+'>'+esc(l.label)+'</option>').join('')+'</select></details>';
 }).join('')+'<button type="button" class="btn outline" id="rubric-reset">Restablecer valoraciones de prueba del equipo</button><p class="teacher-live-note">Las preguntas opcionales permiten observar razonamiento y transferencia dentro de los materiales disponibles. No se piden datos externos, no se modifica el juego y no se atribuye el desempeño del equipo a cada integrante. Las valoraciones se pierden al recargar la página.</p></section>';
}
