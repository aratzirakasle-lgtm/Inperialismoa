# Bakearen antolaketa · 4. misioa

[Abrir en modo práctica](../../bakearen-antolaketa.html)

El prólogo retoma el último plano de la misión 3. La casa, el recorrido de Jean, su trabajo y los parlamentos de los personajes son ficción didáctica. Las escenas son recreaciones. La conferencia se conoce desde el cine de Reims. La sección de prensa identifica la perspectiva retrospectiva y la reconstrucción urbana muestra un salto temporal.

## Material y cobertura

El botón Ikasmateriala abre la página de referencia de cada actividad. Se puede ajustar el zoom, desplegar el texto extraído, cambiar entre las referencias de esa fase o recorrer las 29 páginas disponibles. La numeración es la posición física en el PDF del curso. Los mapas en el taller usan recortes del material de aula. La pintura del fondo está ambientada en la época y carece de valor cartográfico. No se piden datos de bajas exactos, horas del armisticio ni fechas ajenas al material.

| Episodio | Páginas | Trabajo y evidencia |
|---|---|---|
| 4.1 | 80–82 | Cámara en la ciudad, intervenciones, pérdidas humanas y materiales, crédito y deuda. El cuidado de las personas heridas se presenta sin puntuar el daño. |
| 4.2 | 84, 86–89 | Retratos de la página 88, participantes y decisores, catorce principios y contraste con los objetivos de los vencedores. Los fotogramas son interpretaciones visuales. |
| 4.3 | 83, 89–94 | Tratados, comparación de los dos mapas del libro y administraciones. Sèvres se asocia a Turquía según el esquema del curso. La evolución posterior se distingue del momento de la firma. |
| 4.4 | 86, 91 | Servicios, tres llamadas simuladas, ausencias iniciales y límites de la negociación. Las llamadas llevan texto y admiten síntesis de voz si el dispositivo ofrece una voz local en euskera. |
| 4.5 | 95–97 | Corrección de imprenta, dos portadas y análisis de hechos, opiniones, pronósticos y usos políticos. Las cabeceras son ficticias. |
| 4.6 | 78–79, 83, 85, 91–92, 95, 98–100 | Igualdad racial, conferencia de mujeres, Du Bois y el Congreso Panafricano. Galería, exposición, síntesis y reflexión libre. Las páginas 58, 61, 68, 71, 76 y 77 documentan los recuerdos anteriores. |

## Uso y comprobación

La rama incorpora acceso desde la sala de operaciones y al final de la misión 3 con sello confirmado o vista docente. El archivo personal permite releer los seis recuerdos, la carta de Élise y el desenlace. La ficha de la sala agrupa los cuatro sellos oficiales.

Desde la raíz, ejecutar `python scripts/ww1-m4-practice.py`. En `test-output/ww1-m4` quedan dos páginas autónomas. Irakaslea permite saltar libremente entre las 28 pantallas sin escrituras. Praktika conserva respuestas y carta en el navegador cuando el almacenamiento está disponible. Este puede variar al mover el archivo o cambiar de navegador. La carta es opcional, local y queda fuera de la evaluación.

La validación local desbloquea el recorrido. Con sesión de aula, el servidor valida el prefijo completo, guarda el máximo por equipo y cuenta envíos incluidos reintentos. Solo una respuesta del servidor con fecha de finalización activa el sello. El borrador local pertenece al perfil y equipo en ese navegador. No se envían textos libres ni se recuperan borradores en otros dispositivos.

Antes de publicar, revisar la migración `supabase/migrations/20261215220000_ww1_m4.sql` y los permisos del aula. Requiere las funciones de aula y la tabla de sellos de la guerra. El flujo de la PR ejecuta `tests/ww1-m4.sql` en PostgreSQL desechable y `tests/ww1-m4.py` en Chrome. El archivo de prueba SQL solo corresponde a una base vacía. La comprobación de integración usa sesiones simuladas.
