# Historiaren epaimahaia

La sala 6 de la misión 3 reúne seis expedientes abiertos, con tres unidades evaluables por expediente. Las 18 unidades se comprueban en un solo envío. El registro de respuestas distingue las unidades completadas del resultado de la comprobación.

## Abrir la sala

Desde el panel docente, abre **6. ariketa · Historiaren epaimahaia** en la tarjeta de la misión 3. La ruta directa es `berlingo-areto-sekretua.html?preview=1&station=jury`. El museo comprueba la sesión y el rol docente antes de abrirla. La vista previa conserva las elecciones mientras la página sigue abierta. El pasaporte de la ceremonia de prueba se muestra como simulación.

Para revisar la corrección con una sesión docente y la clave privada autorizada, sirve la rama por loopback:

```sh
ROOM6_KEY_FILE=/ruta/privada/room6-key.json node scripts/m3-jury-preview.mjs
```

Abre `http://127.0.0.1:8766/index.html?teacherpanel=1` para iniciar sesión y seguir el acceso del museo. El script revalida la sesión y el rol con las lecturas de Auth y del perfil. La ruta de verificación sólo admite solicitudes desde el mismo origen. Conserva la clave JSON fuera del repositorio y del árbol servido. Usa los 18 identificadores de `js/m3-jury.mjs`, con un veredicto, una lista de IDs de prueba y un ID de argumento por expediente. El servidor responde con un rechazo global o una confirmación de ámbito `preview`. La comprobación y el sello reales de la misión quedan pendientes de la conexión con el servidor del aula.

## Archivos y fuentes

- `js/m3-jury.mjs` contiene los seis casos y las funciones de selección, cardinalidad y progreso. `js/m3-jury-sources.mjs` contiene las transcripciones visibles.
- `js/m3-jury-ui.mjs`, `assets/m3-jury.css` y `assets/m3-jury/` implementan la sala, la navegación, el visor, los hilos y la ceremonia a partir de los nueve WebP suministrados.
- `assets/m3-jury/iturriak/` incluye las cinco páginas físicas 18–22 y los doce documentos evaluables. E18 y E19 muestran la diapositiva completa. Los diez expedientes restantes son recortes fieles de las diapositivas 20–22. Las seis miniaturas de carpeta son detalles ilustrativos de las mismas páginas.
- `js/m3-jury-session.mjs` gestiona la revisión, los borradores, los reintentos y los conflictos. `scripts/m3-jury-grade.mjs` compara una entrega con una clave privada aportada por el servidor. La clave del maestro queda fuera del repositorio.
- Los puntos compartidos con el ejercicio 5 son el HTML de la misión y `js/m3-berlin.js`, donde se cargan los módulos y se elige la sala. El medallón de la sexta sala se añade en `js/m3-itinerary.mjs`. El acceso del panel docente se añade en `js/app.js`.

Las afirmaciones, alternativas y los conjuntos de pruebas de los seis expedientes se cotejaron con las diapositivas 18–22 del PDF de aula facilitado.

## Contrato para el aula

Mantener el estado de misión 3 en **Prestatzen** hasta que el backend del museo autorice su apertura. El cliente de aula entregará a `createJurySession` un adaptador autenticado `load()`, `save({revision,draft})` y `verify({revision,draft})`. Puede proporcionar `pending.read/write/clear` para conservar cambios durante una desconexión. Ese almacenamiento debe estar delimitado por sesión, clase, equipo y sala y limpiarse al cerrar sesión.

El servidor deriva la identidad, la clase y el equipo de la sesión con las reglas vigentes del museo. Comprueba las cinco salas anteriores y el permiso de clase antes de permitir acceso o escritura. `load` devuelve `revision`, `draft` y, si corresponde, el comprobante existente. `save` devuelve `saved` o `conflict`, con el borrador y la revisión confirmados. La revisión enviada se compara atómicamente con la revisión actual. Las ediciones en campos distintos se combinan. Cuando se edita el mismo campo, el equipo elige qué versión conservar. El conjunto de pruebas de un expediente se trata como un único campo.

Para `verify`, el servidor comprueba la revisión vigente y las 18 unidades con la clave privada. En una transacción concede una sola vez el logro de misión, guarda el comprobante con fecha de servidor y devuelve `status: 'approved'` y `receipt: {scope: 'mission', rooms: [1,2,3,4,5,6], completedAt, teamName}`. La clave de unicidad debe identificar al equipo y la misión conforme al modelo real. Un reintento devuelve el mismo comprobante. Si las respuestas no coinciden, devuelve `status: 'rejected'`. Puede añadir al comprobante los hitos previos confirmados para el pasaporte. La misión 4 sigue bajo autorización docente.

## Comprobaciones

```sh
node --test tests/m3-jury.test.mjs
python -m http.server 8766 --bind 127.0.0.1
ROOM6_OUTPUT=/ruta/para/capturas node tests/m3-jury-browser.mjs
```

La prueba de Chromium usa Playwright e intercepta la autorización docente y el servidor de prueba. De forma predeterminada usa una clave de prueba sintética. Para usar la clave docente, indica en `ROOM6_KEY_FILE` el archivo privado. El recorrido comprueba accesos rechazados, navegación de los seis expedientes, separación de consulta y elección, ampliación, restauración de foco, límites de pruebas, hilos, deshacer, reinicio, error global, conservación de respuestas, ceremonia y pasaporte. Genera capturas a 1440×900, 1024×768 y 390×844.

La rama `mision3-ejercicio6` parte de `72093aa`. Para retirar el cambio de una integración futura, revierte el commit de la sala 6, que incluye los puntos compartidos y sus recursos. Si el ejercicio 5 se integra primero, conserva el código de su ruta y añade las llamadas de la sexta sala a los mismos puntos de navegación.
