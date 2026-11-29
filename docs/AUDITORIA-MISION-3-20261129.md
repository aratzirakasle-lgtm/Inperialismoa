# Auditoría de la tercera misión — 29 de noviembre de 2026

Base auditada: 16ada175e582686339806957568ba95bfacb508b. No se han leído datos personales ni modificado Supabase.
Estado de lanzamiento: **NO APTO para alumnado**. Las seis salas existen en vista previa docente.

## Evidencia ejecutada antes de las correcciones
- [Comprobación general](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/46294351680): sintaxis correcta; 195/198 pruebas unitarias y 41/44 pruebas generales de navegador. Atlas independiente y Enigma: éxito. Cine: fallo geométrico en las etiquetas de Cuba y Mantxuria (campo t_c_manchuria). Tres fallos unitarios en vestíbulo/atlas del museo y tres escenarios generales en galería, vestíbulo y firmas del pasaporte.
- [Tribunal](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/46294351741): doce capturas de escritorio; el recorrido se interrumpe al navegar de cine a tribunal. La guía modal del cine se abre al entrar por primera vez; la prueba debe cerrarla antes de accionar la cabecera. No se alcanzó la comprobación de tablet/móvil ni ceremonia en esa ejecución.

## Bloqueos confirmados
1. Las entradas berlingo-areto-sekretua.html e historiaren-epaimahaia.html exigen preview=1 y perfil teacher. El alumno no puede recorrer la misión.
2. Las salas 1–5 usan modelos locales en memoria; cambiar de página, recargar o cambiar de dispositivo no conserva su progreso. La sala 6 dispone de una interfaz de transporte, pero no se suministra verificador ni persistencia en el host publicado.
3. No hay migración de misión 3 en el repositorio auditado. No se ha verificado el esquema real de producción; no debe confundirse esta ausencia con prueba de inexistencia en la base de datos.
4. El contador de la cabecera de la sexta sala desconoce la confirmación de las cinco anteriores. El marcador de clase M3 es una vista previa sin consulta real.
5. El vestíbulo y el resumen de expedición filtran explícitamente las misiones 1 y 2. La ceremonia del tercero es una demostración y no crea un sello real en el globo del menú. El servidor debe entregar un único sello con hora UTC al aprobar los seis ejercicios, visible con zona Europe/Madrid.
6. No existe prueba completa de dos alumnos del mismo equipo, aislamiento entre clases, cierre de clase, recuperación offline ni finalización idempotente de la misión 3.

## Cambios de esta auditoría
- Ajuste tipográfico del campo de protectorado del cine (sin modificar contenido o clave).
- Prueba de navegación que cierra la guía inicial y conserva las comprobaciones de URL, además de comprobar el aria-label del sello SVG.
- Estado explícito de verificación no disponible en el tribunal docente; no se ofrece una acción que siempre falla.
- Pruebas unitarias de recepción, rechazo y ausencia de premio del tribunal.

## Criterios de aceptación antes de liberar
- Acceso de estudiante autenticado sujeto a autorización de clase y misión 2 completada; profesor solo simula.
- Seis ejercicios: respuestas correctas/incorrectas, navegación y reintentos, recarga y reconexión. Validación autorizada, datos mínimos y borradores compartidos con control de revisión y conflictos.
- Dos dispositivos del mismo equipo y equipos de clases distintas. Ningún acceso indebido a respuestas, borradores o sellos.
- Último ejercicio correcto: transacción única, fecha de servidor inmutable e idempotente, sello III y medalla en el pasaporte global y ceremonia; sin sello por completar campos, simular o fallar.
- Marcador real de seis ejercicios y misión, clase autorizada; actualizar sin mostrar respuestas.
- Pruebas de navegador en 1920, 1440, 1280, 1024, 820 y móvil; teclado y táctil; imágenes, fuentes y animaciones con movimiento reducido.
- Todas las pruebas de regresión en verde, incluida misión 1/2 y menú. Después, prueba con cuentas ficticias en entorno aislado y piloto supervisado antes de liberar.
