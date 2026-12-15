# WW1 M2 · G3.4 y G4 · Reconstrucción por capas

## Cartografía de 1914
Base seleccionada: Jack Kavanagh, University College Dublin, *Map of Europe, c. 1914*, Zenodo, DOI 10.5281/zenodo.21341486, CC BY 4.0. Archivo europe_1914_low_res.geojson, MD5 7b560ae07390a4396b73bc7fca48a1b4. El procedimiento genera una propuesta independiente, no modifica aún la actividad. Se recorta y simplifica la geometría, sin reemplazarla por fronteras modernas. Mantener atribución en el SVG.
Referencias históricas: https://www.historial.fr/en/resources-2/collections-and-the-documentation/resources/cartography-of-the-front-lines/ ; https://www.geonames.org/758217 (referencia del topónimo Tannenberg/Stębark, no centro exacto del combate); https://olsztynek.olsztyn.lasy.gov.pl/cmentarz-wojenny-w-swaderkach (contexto de la batalla al este de Stębark).
Dos niveles: Europa y detalle de Prusia Oriental para separar Tannenberg y los lagos Masurianos. Los dos frentes se indican como zonas orientativas, no líneas militares de una fecha concreta. El centro de los lagos es aproximado y falta contrastar su representación. No rotular las cuatro respuestas sobre el mapa activo. Mantener la ayuda y el orden west, east, tannenberg, masurian. El nuevo mapa requiere reubicar las áreas de pulsación y verificar tamaño mínimo y separación. No reutilizar directamente las posiciones de la plancha antigua. Comparar con PDF docente p.64 y fuentes históricas antes de integración.

## Diagnóstico G4 (seis originales inspeccionados)
| Plancha | Dimensión actual | Intervención |
|---|---|---|
| 1 Sarrera | 767 × 342 | Conservar identidad de Jean y composición estación, telegrama y papel; fondo sin texto, título y botón HTML. |
| 2 Bi fronteak kokatu | 765 × 342 | Sustituir solo cartografía por base histórica; detalle de Prusia Oriental; tarjetas de respuesta HTML, conservar papel y atmósfera. |
| 3 Gertaerak eta ondorioak | 767 × 329 | Escritorio y cuatro tarjetas movibles independientes; texto real, imágenes de contexto separadas, conexiones SVG. Conservar orden y correspondencias del módulo lógico. |
| 4 Jeanen txostena | 765 × 329 | Papel y pluma separados; manuscrito y tres opciones HTML, conservar claves. |
| 5 Ariketa osatuta | 767 × 347 | Mantener retrato de Jean y composición; sello vectorial y texto de éxito HTML. |
| 6 Egunkaria | 765 × 347 | Cuaderno, documentos y fotografías por capas; texto íntegro del DIARY actual, sin reintroducir el texto incorrecto impreso en el original. |

La capa actual js/ww1-m2-e2-reference.mjs usa renderizado de canvas de 3344 px y reescalado 3x con máscara de enfoque. No constituye resolución nativa del fondo. La geometría de controles está en unidades originales y se adapta mediante place(); preservar esa referencia o migrar conjuntamente. Los recortes de tarjetas de eventos dependen de la plancha 3, y la cabecera usa recortes de 2.1. No eliminar estos mecanismos hasta tener equivalencia visual y funcional. Objetivo de imágenes nuevas: al menos 2500 px de ancho cuando el origen lo permita, o SVG/HTML para elementos reproducibles. No simular HD mediante ampliación.

Antes de reconstruir fondos artísticos, comprobar si existen originales de mayor tamaño en Git y sus variantes; registrar sus dimensiones y procedencia. No cambiar el rostro de Jean ni incorporar imágenes generadas como documento histórico. Conservar las seis originales, versiones anteriores y opción de reversión. Criterios de aceptación: 78 vistas de la misión, navegación táctil, teclado, arrastrar/soltar, foco, persistencia, 84 claves, contraste y capturas comparables. La inspección humana de las capturas sigue pendiente. G2.4 y G7/G8 no se consideran cerradas.
