# WW1 M2 · G3 · Propuestas cartográficas (no activas)

Base física Natural Earth 1:10m de dominio público. No se utilizan fronteras políticas actuales como si fueran las de 1916. El área de cada batalla se representa de forma orientativa, no como perímetro exacto. Los SVG incluyen textos en euskera y geometría reproducible; las coordenadas de los pines se calculan sobre el viewBox completo y no son aún cambios en las actividades.

- [Francia: Verdun y Somme](frantzia-g3.svg). Referencias: [Library of Congress, teatro occidental](https://www.loc.gov/resource/gdcwdl.wdl_18970/), [Australian War Memorial, mapa de octubre de 1916](https://www.awm.gov.au/collection/LIB100001043). Falta cotejar la línea de frente histórica antes de sustituir frantzia.jpg; no inventarla.
- [Mar del Norte: Jutlandia](itsasoa-g3.svg). Referencias: [UK Parliament, Battle of Jutland](https://lordslibrary.parliament.uk/research-briefings/LIF-2016-0029/), [Library of Congress, mapa de 1916](https://www.loc.gov/item/2014592003/). No se reproducen maniobras navales. Revisar legibilidad y equivalencia con PDF p. 73.
- [Coordenadas propuestas](geometria.json). Orden Somme, Verdun, como las zonas actuales. Las claves, JS, mapas activos, atlas compartido y producción no cambian.
- Pendientes: atlas específico de misión (Africa y Asia no constituyen una única ubicación puntual), mapas de las planchas 2.2 con fronteras de 1914, cotejo de las 26 pantallas y validación de pines en tres tamaños.
- G2.4: las planchas/documentos de 2.1 siguen pendientes de inspección individual. Jutlandia.jpg es una pintura de procedencia no acreditada en la aplicación; no atribuir un autor por similitud ni sustituirla sin verificar fuente y licencia. No se cierra G2.4.

Fuente física: https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/

SHA-256 del ZIP utilizado: e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc

## Integración de los dos mapas de localización

Los dos SVG se incorporan a la rama de desarrollo. Los originales JPG quedan accesibles en el visor documental como referencias complementarias: no se pierde la línea de frente del mapa de Francia ni el mapa naval de detalle. Se prueban 26 pantallas en tres tamaños (78 vistas; el tamaño reducido es un proxy de zoom, no certificación del zoom real), navegación táctil, coordenadas y acceso a los originales. Las claves, preguntas y textos de respuesta permanecen iguales. Pendientes: revisión humana de capturas, atlas independiente, cartografía de 1914 de 2.2 y aprobación G7/G8.

## Atlas propio de WW1 M2

Atlas físico mundial vectorial de Natural Earth 1:50m, sin fronteras contemporáneas ni reconstrucciones coloniales no verificadas. Etiquetas geográficas neutrales en euskera. Conserva el orden de los tres pines y las claves de respuesta. El segundo pin es una referencia africana para la categoría conjunta África y Asia; no representa la ubicación de todas las colonias. El atlas compartido del museo permanece idéntico. La revisión visual humana y la valoración de esta representación conjunta quedan pendientes de G7. Fuentes: https://www.naturalearthdata.com/about/terms-of-use/ y https://www.nam.ac.uk/explore/first-world-war.

SHA-256 del ZIP del atlas: 0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162
