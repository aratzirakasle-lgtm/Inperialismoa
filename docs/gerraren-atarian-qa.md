# Gerraren atarian · Control de calidad

Rama `qa/gerraren-atarian-ikasleak` con base en `9bba87d`. El cambio se limita a la primera misión, su entrada desde el selector y su salida al inicio ya existente de la segunda. Sin cambios en los originales, el guion ni los evaluadores de otras misiones.

## Despliegue pendiente

1. Revisar la migración `supabase/migrations/202612160001_ww1_m1_qa.sql` y aplicarla primero en pruebas sobre la versión que ya dispone de `ww1_mission_completions.sql`, `ww1_mission1_validated_completion.sql` y `ww1_team_progress.sql`. No ejecutar `tests/m1/setup.sql` en la base escolar.
2. Verificar permisos de aula, cuenta de alumno, cambio de dispositivo y sincronización. Revisar la política del centro sobre conservación de borradores. La clave es estudiante y equipo. El borrado de la cuenta o del equipo elimina sus copias por cascada.
3. Publicar el cliente después de SQL, invalidar la caché de módulos y comprobar el acceso a la segunda misión. No volver a aplicar después los antiguos scripts de validación porque sobrescribirían las funciones. Para revertir, restaurar la versión anterior del cliente y sus funciones SQL, sin borrar los registros de finalización.

## Fe de erratas para el material docente

En la diapositiva 45, sustituir **1887** por **1882** en la secuencia de creación. Texto propuesto para la nota de clase: «Alemaniak, Austria-Hungariak eta Italiak 1882ko maiatzaren 20an sinatu zuten Aliantza Hirukoitza Vienan. 1887an berritu zuten». La ficha conserva su posición y su identificador, por lo que un ejercicio ya superado sigue siendo válido. Se superpone el año correcto sobre la impresión antigua. El PDF fuente y la ilustración permanecen intactos.

Fuentes de contraste: [Treccani, Triplice alleanza](https://www.treccani.it/enciclopedia/triplice-alleanza/) y [Dizionario di Storia](https://www.treccani.it/enciclopedia/triplice-alleanza_(Dizionario-di-Storia)/). Al revisar la diapositiva 61 conviene distinguir el ultimátum a Serbia del 23 de julio de la declaración de guerra del 28 de julio. Revisar también la entrada repetida de agosto. La actividad pide la movilización general rusa.

## Controles de aceptación

| Unidad | Alcance |
|---|---|
| 1 | Secuencia de documentos y consecuencias, siete posiciones |
| 2 | Dos políticas sin orden interno y dos fechas ordenadas |
| 3 | Dos grupos de países sin orden interno |
| 4 | Seis acuerdos ordenados, fundación de 1882 |
| 5 y 6 | Colocación de la cartela, asociación y dos respuestas sobre los protectorados |
| 7 | Bosnia, selección cartográfica y dos conceptos. Margen de 7 unidades en la ilustración y 4 en el mapa antiguo |
| 8 | Dos respuestas, comparación de los mapas y punto en 1911. Margen de 5 unidades en coordenadas de la lámina. El botón 1913 equivale a llevar el deslizador al final |
| 9 | Reconstrucción de la reflexión |
| 10 | Cuatro decisiones sobre la noticia |
| 11 | Seis fechas y seis ordinales. Se admite año primero o día primero, con barra, punto, guion o espacio. Año corto al final en el siglo XX |
| 12 y 13 | Telegramas y grupos de participación, admitiendo permutaciones internas sin repetir países |

No hay indicaciones de qué respuesta es correcta. El servidor comprueba las respuestas sin confiar en marcadores de superación. El panel docente conserva sus once bloques y el sello se registra por equipo. La aplicación espera el sello temporal del RPC antes de cargar la lámina final. Las copias locales son individuales y se sincronizan con revisión para detectar escrituras concurrentes. Si se corta la red, esperar a recuperar la conexión antes de cambiar de equipo.

## Prueba reproducible

Ejecutar el flujo **Gerraren atarian** en Actions. Usa Chrome y Playwright sobre el repositorio completo. La autenticación es real en un Supabase efímero. El formulario auxiliar usa Auth y llama a los módulos de producción del selector, la sesión de misión, el álbum y sus marcos. La pertenencia a equipos y el permiso de clase se proporcionan mediante funciones de prueba. No prueba la emisión de credenciales del centro, la web publicada ni los dispositivos físicos.

La prueba de paridad usa datos exclusivamente en memoria y SQL. El navegador recibe sus respuestas mediante controles. Las capturas del flujo se guardan en el artefacto `gerraren-atarian`. Para revisar la salida oficial, comparar la captura sin red, la lámina sellada y la comprobación de la fila en PostgreSQL. Un fallo detiene la integración con el selector o paso afectado. El ensayo concurrente reproduce una clase en un único ejecutor, no constituye una medida de capacidad de producción.
