# Misión 3 · Inperialismoa mugimenduan

El quinto ejercicio añade una sala de proyección en euskera. El alumnado monta tres películas sobre la expansión imperialista de Rusia, Estados Unidos y Japón. Cada película tiene cuatro decisiones. Una película completa abre la siguiente y la tercera habilita el montaje final. El sexto ejercicio sigue pendiente en el recorrido.

## Revisar la vista previa

1. Abrir el sitio servido desde la rama de desarrollo e iniciar sesión en el museo con una cuenta que tenga el rol `teacher`.
2. Ir a `berlingo-areto-sekretua.html?preview=1&station=cinema`. También se puede entrar con el quinto medallón desde la vista previa de la misión 3.
3. Si se dispone del PDF curricular, pulsar **22. diapositiba ikusi**, elegir el PDF y abrir la página 22. El visor del navegador permite ampliar la diapositiva.
4. Montar y comprobar cada película. Los aciertos, errores y decisiones pendientes se indican con texto y símbolos además de color. Se pueden pausar y saltar las proyecciones.

La comprobación docente reutiliza el flujo de Supabase del museo, que exige una sesión válida y consulta el rol en `profiles`. El progreso de ensayo vive en memoria durante la visita. Se conserva al cambiar de sala, película o consultar los apuntes. Una recarga inicia otro ensayo. Las pruebas de navegador simulan las respuestas de Supabase.

## Fuente y arte

La comprobación curricular con el PDF original queda pendiente porque el paquete no incluye la diapositiva 22. Las doce respuestas y los resúmenes siguen el encargo recibido. En particular, el montaje ruso usa flechas para la expansión hacia el Himalaya y la India, y el estadounidense presenta el control de Cuba con un perímetro de influencia. Filipinas y Puerto Rico aparecen por separado, igual que Formosa y Corea.

El PDF elegido se abre como archivo local en la página 22. Cuando esté disponible una copia autorizada de la diapositiva, se puede guardar en `assets/m3-cinema/diapositiba-22.webp` y configurar `data-cinema-source="./assets/m3-cinema/diapositiba-22.webp"` en `#station-body` del HTML para activar el visor ampliable integrado. El visor usa la imagen original completa.

### Integración Cinema Premium

El instalador del paquete comprobó los anclajes de `d1c52ef` y los hashes de los diez WebP de ejecución. Se aplicó el parche de partida y se ajustaron las coordenadas del decorado, los ejes del proyector, el apoyo de la locomotora, la línea de flotación y la mesa de control. La composición de escritorio mantiene la proporción nativa de la sala de 1672 × 941. En las pantallas pequeñas, el filmario, la proyección y la consola se reorganizan en el flujo de la página.

La sala usa el proyector pintado en el decorado y dos bobinas independientes. En la composición intermedia se usa el proyector aislado. La locomotora gira una rueda delantera independiente. El resto de ruedas y bielas forman parte del cuerpo original. El barco usa la capa genérica sin bandera, con estela y reflejo. El GIF con bandera, las dos capas de referencia y las capturas adjuntas se reservaron para comparar el resultado. El HTML autónomo se menciona como entrega separada en la documentación del ZIP.

Los paisajes completos se conservaron. Son recreaciones escénicas y se identifican en pantalla como **Paisaia birsortua**. Las vistas previas usan la escena del lugar elegido cuando existe, como Formosa, Cuba o Puerto Rico. Las otras alternativas usan un mapa esquemático con puntos geográficos. La cartografía procede del contorno Natural Earth ya distribuido con el museo. El mapa indica lugares y relaciones, sin definir fronteras históricas. Elegir anexionar Cuba genera una hipótesis sin mostrar la anexión como hecho.

### Segunda pasada visual

La abertura de la proyección ocupa más superficie del decorado. El tratamiento de color y la luz de proyección separan mejor el paisaje, las capas en movimiento y los rótulos. Las miniaturas completan más superficie de cada tira y el borde iluminado señala la película activa.

La mesa utiliza nogal oscuro, placas de latón, ruedas más grandes y pulsadores con relieve. Sigue respondiendo a los mismos controles de ratón, teclado y tacto. La locomotora tiene una sombra de contacto que la acompaña sobre la vía. El barco conserva el recorrido y se integra en el agua mediante un balanceo más corto, reflejo y espuma a la altura del casco.

La ocupación se muestra con una ruta marítima y un ancla. El control usa un visor de vigilancia. La anexión usa un sello cobrizo con un estandarte esquemático y el protectorado un escudo verde de doble borde. Las rivalidades se representan con trazos y focos en el mapa. Se conservan los destinos, los textos y las doce decisiones del ejercicio.

Las escenas siguen siendo recreaciones. La comprobación curricular con la diapositiva 22 y una sesión docente real quedan pendientes. La prueba simulada de la vista previa cubre el recorrido completo y vuelve a comprobar los mandos, el encaje de la proyección y el tamaño de la rueda a 1280 × 720. El trabajo sigue en revisión en la PR #7.

### Introducción e identificación de la potencia

Cada película abre automáticamente con una pista narrativa en euskera y una animación de **6,6 segundos**. En el primer acceso, la proyección comienza al cerrar la guía inicial. El botón **SARRERA BERRIRO IKUSI** permite repetirla. La pista queda en pantalla mientras la potencia esté pendiente.

**EGIAZTATU POTENTZIA** comprueba la primera decisión. Si falla, la consola muestra cómo reintentar y mantiene los otros tres mandos bloqueados. Si acierta, el nombre aparece en la cabecera y en el filmario, se registra ese acierto y se activan las demás decisiones. **EGIAZTATU FILMA** comprueba únicamente esas tres decisiones. El cómputo final conserva cuatro aciertos por película y doce en total.

La introducción vista, la identificación y los resultados de cada película se conservan al volver a ella durante el ensayo. Un reinicio confirmado inicia el flujo desde la primera introducción. Las pruebas de Chromium incluyen las tres pistas, el cambio de mar a mar en la película B, el reintento de la potencia, la persistencia y la vista a 1280 × 720 y en móvil.

## Archivos

| Archivos | Función |
| --- | --- |
| `berlingo-areto-sekretua.html`, `js/m3-berlin.js`, `js/m3-itinerary.mjs` | Montaje, desmontaje, control de entrada y quinto medallón. |
| `js/m3-cinema.mjs` | Doce decisiones, comprobación de vista previa y progresión. |
| `js/m3-cinema-ui.mjs` | Consola, película activa, estados, transporte y apuntes. |
| `js/m3-cinema-animation.mjs` | Objetos en capas, animación, planos verificados y montaje final. |
| `assets/m3-cinema.css`, `assets/m3-cinema/premium/` | Decorado, vehículos, bobinas, rueda y mandos. Los paisajes completos siguen en `assets/m3-cinema/`. |
| `tests/m3-cinema.test.mjs`, `tests/m3-cinema-browser.mjs` | Pruebas de lógica, permisos simulados, interacción, animación y vistas adaptables. |
| `.github/workflows/check.yml` | Prueba de Chromium y publicación de capturas y vídeo como artefacto de Actions. |

## Pruebas locales y reversión

```sh
node --test tests/m3-cinema.test.mjs tests/m3-itinerary.test.mjs
npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.1
npx playwright install chromium
python3 -m http.server 8765 --bind 127.0.0.1
```

En otra terminal, `CINEMA_VIDEO=1 node tests/m3-cinema-browser.mjs` produce las capturas y la grabación en `test-output/`. Con un Chromium instalado se puede indicar `CINEMA_CHROMIUM=/ruta/al/binario`.

La prueba específica comprueba también la decodificación de los diez WebP, el desplazamiento de ambos vehículos, el giro de la rueda y las bobinas, la visibilidad del foco, el modo de movimiento reducido y la distribución de los mandos en escritorio, tableta y móvil.

En la base `e5aefdd` y en esta rama se reproducen los mismos tres fallos de pruebas unitarias del vestíbulo C y del atlas fotográfico. La suite general de Chromium también reproduce los fallos de base en el marcador de aula, el vestíbulo C y el atlas fotográfico. La prueba del cronógrafo de la misión 2 reproduce en ambas versiones la discrepancia entre la lámina WebP cargada y el SVG que espera la prueba. Las pruebas de aula de la misión 1, del atlas de la misión 3 y de `Lau inperioen enigma` pasaron con Chromium.

Descartar la PR conserva la versión actual. Si el cambio se incorpora en el futuro, se puede revertir su commit. La rama no requiere migraciones.

Para un futuro lanzamiento, el solucionario de ensayo debe retirarse del cliente. El servidor autorizado deberá validar los doce IDs, aplicar los permisos de cada equipo y devolver únicamente los resultados. El guardado del borrador se podrá conectar entonces al mecanismo de equipos que se autorice para la misión 3.

## Tercera pasada — consola de dirección

Las doce alternativas de cada película se muestran en placas de texto completas, no detrás de números. Las ruedas siguen siendo controles de teclado y ratón; las palancas y pulsadores conservan la reproducción original. La selección se reconoce por la placa de latón y su luz, sin mostrar aciertos antes de comprobar. Se reorganiza el espacio interior de la consola y se utiliza una columna de mandos en móviles estrechos. El solucionario, las animaciones, los permisos y los cuatro ejercicios anteriores no se modifican. Las nuevas comprobaciones verifican los textos visibles de todas las alternativas en las tres películas, las dimensiones de las placas y las pruebas de interacción previas.

## Revisión didáctica — Premium 5

Se han comparado los doce IDs y alternativas con la página 7 del prompt maestro de la misión 3. Las preguntas tienen títulos interrogativos y la primera entrada presenta cuatro instrucciones en euskera, consultables en todo momento. Se distingue selección dorada, previsualización sin verificar y comprobación verde/roja. Accionar la palanca es opcional: la respuesta se registra al elegir la placa. Las películas verificadas explicitan que la expansión hacia India no equivale a su conquista, el control de Cuba no es una anexión y el protectorado no es una anexión directa. No se modifica el solucionario ni el acceso docente. La diapositiva original 22 no está en el repositorio: el botón de apuntes informa de ello y permite elegir el PDF local. Queda pendiente incorporar el original y contrastar la comprensión con alumnado real.

## Guía inicial ilustrada

Los cuatro pasos de la guía de entrada llevan ilustraciones WebP transparentes optimizadas a partir de los recursos originales: proyector, globo y lupa, consola, sello de verificación. Se conserva la numeración, el texto en euskera y los botones originales. Se comprueba la decodificación, el canal alfa y el ajuste a 1280 × 720, 390 × 844 y 1440 × 960. No se altera la evaluación ni el acceso docente.

## Cartelas ilustradas de respuesta

Las 36 alternativas de las tres películas llevan miniaturas decorativas de los recursos originales del museo y símbolos SVG con fondo transparente. Los paisajes se recortan visualmente con máscara alfa, los pares usan dos miniaturas y los iconos vectoriales no tienen límite de resolución. No cambian los mecanismos, la apertura de pantalla, la evaluación ni el acceso docente. Las cartelas claras conservan los estados dorado, verde y rojo. Los PNG nuevos generados no se han transferido al repositorio; se reutilizan las ilustraciones HD disponibles y se añaden símbolos vectoriales.

## Ajuste de las vistas previas HARTU

Formosa, Puerto Rico y Siberia muestran su paisaje recreado sin iconos de documento, marcas territoriales ni símbolos de acierto superpuestos. Conservan el texto de la opción, HARTU y ZIRRIBORROA. Siberia conserva la locomotora. El efecto territorial de la proyección ya verificada se mantiene. Se añaden pruebas unitarias de igualdad de tratamiento y capturas de las dos alternativas incorrectas sin superposición.

## Cartelas de mayor tamaño visual

Se elimina el piloto de cada alternativa y se amplían las ilustraciones hasta el espacio disponible: 24 px de ancho en escritorio compacto, 34 px en escritorio normal y 38 px en móvil. Los recursos vectoriales de banderas aprovechan mejor su caja gráfica y se usa el paisaje HD del Himalaya en vez de la miniatura pequeña de India. Se comprueba que los textos y las ilustraciones permanezcan dentro de las cartelas. No se amplía artificialmente la resolución de origen y no se altera la evaluación.

## Visualización obligatoria de escenas

El modelo exige que termine la reproducción de la alternativa actual antes de verificar la potencia o el film. Cambiar una respuesta invalida su visualización; el botón de saltar está deshabilitado durante borradores, no durante la intro ni las películas verificadas. Las 36 alternativas tienen escenas sin mapas: se reutilizan paisajes del museo (Cabo Verde, Sahara, Libia, Eritrea, Angola y Mozambique), imágenes del contexto de Berlín y Fachoda y montajes costeros. Los países europeos sin paisajes propios se muestran mediante banderas vectoriales identificadas como iconos simbólicos; no son nuevas ilustraciones fotográficas HD. Se corrige el desbordamiento de las tres respuestas largas de contexto histórico y se amplían las pruebas del recorrido obligatorio.
