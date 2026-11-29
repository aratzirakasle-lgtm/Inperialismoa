# Misión 3 · Integración de los seis ejercicios

## Alcance

La rama `integracion-mision3` parte de `main` en `864c15f`. Los dos commits aparecidos durante la revisión, `ac45422` y su reversión, dejaron el mismo árbol Git que `a1f3d85`, usado en la comparación de regresiones. Se incorporó la sala 6 aprobada desde `mision3-ejercicio6` en `4e3208d`. Para resolver el conflicto del HTML se conservó la cabecera de `main`, incluidos los recursos y las versiones del cine, y se añadieron las hojas del jurado y del pasaporte.

Los recursos, contenidos y módulos de los ejercicios 1–5 se conservaron. El cambio compartido se limita al acceso docente y al itinerario. Las vistas directas siguen disponibles para preparar una clase. El tablero de aula, el vestíbulo de alumnado y Supabase conservan su configuración anterior. [Plan de integración del jurado](m3-jury-integration.md)

## Probar el recorrido

En el panel docente, abre **3. misioa · Ibilbide osoa**. La ruta directa es `berlingo-areto-sekretua.html?preview=1&tour=1` y exige una sesión con rol docente. Los medallones se abren en orden. El sexto se completa cuando el verificador devuelve un comprobante de vista previa y las cinco salas anteriores siguen selladas.

La vista previa conserva respuestas y sellos al cambiar de sala dentro de la misma página. La recarga inicia un recorrido nuevo. La ceremonia marca los seis medallones de la visita de prueba. El pasaporte sigue identificado como simulación y la cuarta misión permanece en espera de autorización docente. El verificador local requiere la clave privada autorizada en un archivo fuera del repositorio. [Arranque del verificador local](m3-jury.md#abrir-la-sala)

## Pruebas y capturas

| Comprobación | Resultado |
| --- | --- |
| Recorrido guiado en Chromium | Seis salas en la misma sesión. Se verificaron la secuencia de desbloqueo, los medallones, la conservación de respuestas, el rechazo al intentar entrar como alumno y la ceremonia con los seis sellos de prueba. |
| Regresiones específicas en Chromium | Pasaron el atlas, el enigma, el cine y el jurado, incluidas las vistas directas. Los seis archivos V67 opcionales que solicita el atlas tampoco existen en `main`. V74 usa sus recursos públicos, muestra las diez cartelas y completa el ejercicio. |
| Sintaxis y archivos esenciales | Pasaron las comprobaciones del flujo de CI. |
| Suite Node completa | 193 aprobadas y 3 fallidas, frente a 186 aprobadas y los mismos 3 fallos en el árbol de `main`. Los fallos afectan a dos aserciones del vestíbulo C y a otra del atlas fotográfico del museo. |
| Navegador general | 41 aprobadas y 3 fallidas. Las pruebas de marcador de la galería, vestíbulo C y atlas fotográfico reproducen los fallos del árbol de `main`. |
| Regresión de aula de misión 1 | 9 aprobadas. |
| Navegador de misión 2 | La suite se detiene en el cronógrafo de transportes, que espera láminas SVG independientes. El árbol de `main` falla en la misma aserción al cargar una imagen WebP. |
| Utilidad de captura de misión 1 | Tanto la integración como el árbol de `main` agotan el tiempo de espera del control `.m1-class-toggle`. |

Las pruebas de navegador usaron sesiones y respuestas de ensayo. La clave del jurado de la prueba de integración es sintética. [Galería del recorrido completo](capturas/m3-recorrido/README.md)

Para repetir el recorrido con Playwright y Chromium instalados, sirve el repositorio por loopback y ejecuta la prueba:

```sh
python -m http.server 8773 --bind 127.0.0.1
M3_ORIGIN=http://127.0.0.1:8773 M3_OUTPUT=/ruta/capturas node tests/m3-tour-browser.mjs
```

## Pendiente para conectar Supabase

1. **Acceso y orden en servidor.** Añadir una autorización específica por clase y comprobar sesión, pertenencia al equipo, misión 2 completada y sellos de las salas precedentes. El itinerario actual solo aplica esas dependencias durante el ensayo docente.
2. **Corrección y borradores por equipo.** Implementar los contratos de las seis salas en una instancia de pruebas. Para el jurado, comprobar las 18 unidades en servidor con una clave privada y devolver un resultado global. Guardar borradores con revisiones, resolver conflictos entre compañeros y preservar elecciones en reintentos.
3. **Finalización atómica.** Registrar la sala 6 y el logro de misión 3 en una transacción idempotente. Verificar que la misma confirmación se devuelve tras reintentos y que el RPC genérico no permite saltar el nuevo recorrido.
4. **Pasaporte y marcador.** Usar el comprobante real, el progreso individual del equipo con sus fechas y las insignias de clase. Probar la actualización en el museo tras volver a abrirlo y en otra sesión del mismo equipo.
5. **Misión 4.** Mantener el candado en el vestíbulo y verificar el bloqueo del lado servidor, incluida la vía del RPC genérico, antes de permitir que la misión 3 se acredite. La apertura del alumnado requiere autorización posterior.

No se ejecutaron migraciones ni se modificó la base de datos o los permisos de producción. [Contratos, permisos y pruebas de servidor](m3-jury-integration.md#contrato-de-aula-pendiente)
