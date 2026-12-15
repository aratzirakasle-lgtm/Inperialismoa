# Urte erabakigarria · 1917–1918

[Volver a la misión](../../urte-erabakigarria.html) · [Pruebas de la PR](https://github.com/aratzirakasle-lgtm/Inperialismoa/pull/56/checks)

La sala de operaciones abre el diario en un marco del mismo origen. La misión 2 conserva la vuelta a la sala y añade el enlace tras la confirmación. La página directa sirve para practicar sin escribir en Supabase. La misión 4 queda anunciada, sin desarrollar.

## Guion y currículo de DBH 4

| Episodio | Páginas físicas del PDF | Evidencias y tres operaciones |
|---|---|---|
| 3.1 | 74, 79 | Ordenar las noticias de Petrogrado, atribuir efectos a cada revolución y redactar un parte limitado a 1917. |
| 3.2 | 73–74 | Situar países y noticias, separar cargas y personas y contrastar la ayuda con la crisis del este. |
| 3.3 | 78–79, enlace con 99 | Archivar fotos y ley, interpretar la voz de Élise y responderle sobre trabajo y derechos. |
| 3.4 | 74–75 | Recuperar el telegrama, comparar regiones y distinguir el fin político de la consecuencia militar. |
| 3.5 | 68–71, 76 | Ordenar partes sobre el mapa, comparar 1916 con 1918 y argumentar con el parte de Amiens. |
| 3.6 | 76–77, transición a 83 | Ordenar firmas, separar armisticio y paz e interpretar la incertidumbre del regreso. |

## Criterios de edición y fuentes

- Jean y Élise son ficticios. Las viñetas y los textos son recreaciones, sin valor de testimonio original. La apertura se sitúa en el tercer invierno. Jean recibe los documentos sobre Rusia y el Atlántico en diciembre, de modo que puede mirar retrospectivamente a la primavera. El quepis y la guerrera mantienen el diseño de la serie, una licencia visual frente a la evolución del uniforme francés.
- Se emplea un único calendario para ordenar. Se explican las denominaciones Otsaila y Urria y los trece días de diferencia. [Gobierno provisional](https://www.encspb.ru/object/2855700547?dv=2853931022&lc=en). La [declaración estadounidense del 6 de abril](https://www.archives.gov/press/press-releases/2017/nr17-44) se distingue del aumento gradual de los recursos.
- La [ley francesa de julio de 1915](https://www.travail.gouv.fr/fichiers/numerisations3/bull.insp.trav_1915.pdf#page=25) se contextualiza en la confección a domicilio. Incorporación laboral y plena igualdad son procesos distintos.
- El [tratado del 3 de marzo](https://avalon.law.yale.edu/20th_century/brest.asp), especialmente sus artículos I y III, distingue paz y pérdida de soberanía. Se evita afirmar que tres estados completos fueran anexionados a Alemania. Se diferencian el armisticio de diciembre y el tratado de marzo. Los traslados ya podían empezar tras la suspensión de los combates.
- Amiens se atribuye al conjunto aliado. La imagen de prisioneros por sí sola no acredita la paz. Se ordenan [fechas de firma](https://encyclopedia.1914-1918-online.net/article/the-paris-peace-conference-and-its-consequences-1-1-1-2/) y se separa su vigencia. Se corrige el dato de la página 77 según el [Imperial War Museums](https://www.iwm.org.uk/sites/default/files/files/2018-05/Press%20Release_I%20Was%20There%20Room%20of%20Voices.pdf#page=1). La hora de entrada en vigor fue las 11, sin evaluación de la hora.
- Revisión en euskera batua de consignas, mensajes, fechas, alternativas y cartas. Se utiliza Jeanen, forma ya presente en la segunda misión, y se distinguen su-etena, armistizioa y bake ituna. Registro narrativo en primera persona, documentación en tercera e instrucciones en imperativo. Falta revisión externa de un docente euskaldun.

## Archivos y despliegue

- Cambian index.html, js/app.js y js/world-selector.mjs para entrada, sesión, RPC y seguimiento. El enlace de transición modifica lubakien-infernua.html y js/ww1-m2-book.mjs.
- Se añaden urte-erabakigarria.html, assets/ww1-m3.css, assets/ww1-m3/, js/ww1-m3-data.mjs y js/ww1-m3.mjs. Los datos se separan de la vista. La comprobación local sirve para trabajar sin conexión tras la carga de recursos. La clave del cliente es inspeccionable y carece de autoridad oficial.
- Revisar y aplicar en un entorno de prueba supabase/migrations/20261215140000_ww1_m3.sql tras ww1_mission_completions.sql y las funciones de aula. Validar las políticas con cuentas reales de prueba antes del despliegue. La función usa el equipo de la sesión, comprueba el prefijo completo y conserva la primera fecha del sello con la clave única existente. El seguimiento refleja el máximo validado del equipo y los envíos, incluidos reintentos. Las fechas indican actividad, no tiempo efectivo. Sin diagnóstico automático de bloqueo.
- Los borradores locales se separan por usuario y equipo. El texto personal queda en el navegador, accesible para quien controle ese perfil local. No hay sincronización de borradores entre dispositivos ni edición colaborativa. El modo docente no escribe. El resumen de equipo no permite recuperar textos. Se puede acceder directamente desde el selector, como en la misión 2.
- Pruebas en tests/ww1-m3.py, tests/ww1-m3-frame.html y tests/ww1-m3.sql, ejecutadas por .github/workflows/ww1-m3-audit.yml. Usar una base PostgreSQL vacía para la prueba SQL, que crea roles simulados dentro de una transacción y revierte los cambios. No ejecutar el archivo de pruebas en producción.

## Inventario visual

Todos los WebP de esta tabla son recreaciones generadas para esta misión. Las referencias de continuidad son jean-last.webp, jean-news.webp y jean-sketch.webp de la misión 2, contrastadas con la ficha y las escenas anteriores. Las miniaturas t1–t6 proceden de s1–s6. La portada panorámica s0 sirve también como escena de apertura. Los documentos se componen con HTML y CSS. El sello reutiliza soldaduaren_fitxa_militarra.png.

| Recurso en assets/ww1-m3 | Uso | Texto alternativo |
|---|---|---|
| s0.webp | Apertura | Jean aterpean, lanpararen ondoan. Gutun-azal itxi bat du aurrean. |
| s1.webp y t1.webp | 3.1 y diario | Jean telegrama bat irakurtzen. Mahai gainean karpeta, koadernoa eta egunkariak daude. |
| s2.webp y t2.webp | 3.2 y diario | Jean mapari eusten. Atzean, portua eta hornigaiak. |
| s3.webp y t3.webp | 3.3 y diario | Jean gutun bat irakurtzen, jostunen argazkien ondoan. |
| s4.webp y t4.webp | 3.4 y diario | Jean bi mapa alderatzen, konpasa eskuan. |
| s5.webp y t5.webp | 3.5 y diario | Jean behatokian. Ekaitza dator zelaietara. |
| s6.webp y t6.webp | 3.6 y diario | Operadoreak azken telegrama eman dio Jeani. |
| s7.webp | Final | Jean aterpetik kanpo, egunkaria itxi eta gutuna gorde ondoren. |
| p0.webp | 3.1 y 3.3 · documento ampliable | Emakumeak Petrogradoko kale elurtuetan, bandera baten atzean |
| p1.webp | 3.2 · documento ampliable | Ontzi bat Frantziako portuan, langileak zamak lehorreratzen ari direla |
| p2.webp | 3.3 · documento ampliable | Élise jostuna, uniforme urdin bat josten |
| p3.webp | 3.3 · documento ampliable | Emakumeak lantegiko makinetan lanean |
| p4.webp | 3.4 · documento ampliable | Bidaiariak Ekialdeko Europako geltoki batean |
| p5.webp | 3.5 · documento ampliable | Alemaniar presoak Amiens inguruan, ilaran |
| p6.webp | 3.6 · documento ampliable | Compiègneko treneko mahai luzea eta aulki hutsak |
| p7.webp | 3.5 · documento ampliable | Lubaki huts bat, lokatzez betea |
| p8.webp | 3.6 · documento ampliable | Reimsko bizilagunak hondatutako etxeen artean |

Los SVG ocean, east y west son proyecciones lineales de costas de [Natural Earth 1:110m](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson), dominio público. Recortes en grados de oeste a este y de sur a norte, respectivamente (−100, 18, 26, 65), (14, 34, 48, 59) y (−5, 14, 45, 54). Las referencias de Washington, Londres, París, Varsovia, Vilnius, Minsk y Amiens son aproximadas. El cambio de capa ilustra una situación regional esquemática. Las leyendas y botones dan alternativas textuales. No se puntúan trazados ni se usan los mapas generados de las mesas para localizar lugares.

## Comprobaciones y límites

- Chrome con Playwright a 1366 × 768. Se recorren las 18 fases con respuestas vacías, incorrectas y válidas. Hay comprobaciones de desbloqueo, borrador parcial, recarga, diario, conservación literal del texto libre y cierre sin sello en práctica. La prueba vuelve a abrir las fases a 390 y 768 píxeles y verifica el ancho y la carga de las imágenes.
- El segundo recorrido usa el selector real con una función de servidor simulada. Cambia de usuario y de equipo, abre la vista docente, interrumpe la confirmación y reintenta el sello. Es una prueba de integración de la interfaz, no una conexión real a Supabase.
- Prueba SQL en PostgreSQL desechable con 30 equipos secuenciales. Comprueba respuestas incompletas e incorrectas, sello repetido, aislamiento y denegación con la clase cerrada. No mide carga simultánea. No se han probado dispositivos físicos, lector de pantalla, pérdida de red durante la descarga inicial ni políticas del proyecto de producción.
- Se corrigió una regresión al terminar la segunda misión. Se conserva el botón de vuelta anterior y se ofrece el salto a la tercera por separado. [Auditoría de la segunda misión](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/49550319209). Los trabajos generales cinema-visual y browser-smoke también fallaban en la [base de la rama](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/49527859056). No se modificaron sus aserciones.

[Auditoría superada de la misión 3 y capturas adicionales](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/49550774140). Las capturas son de Chrome con movimiento reducido y datos ficticios. El final de práctica no concede el sello.

| [Apertura](start.jpg) | [Cierre](end.jpg) |
|---|---|
| ![Apertura](start.jpg) | ![Cierre](end.jpg) |
| ![Petrogrado](scene1.jpg) | ![Atlántico](scene2.jpg) |
| ![Cartas de Reims](scene3.jpg) | ![Brest-Litovsk](scene4.jpg) |
| ![Amiens](scene5.jpg) | ![Armisticio](scene6.jpg) |
