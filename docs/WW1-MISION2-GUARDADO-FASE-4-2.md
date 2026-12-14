# WW1 · Misión 2 · Preparación del guardado persistente (4.2)

Estado: propuesta en rama independiente, **no desplegada**. No ejecutar el SQL en producción hasta revisión y autorización. No cambia HTML, CSS, actividades, claves de respuestas, notas personales, otras misiones ni sellos.

## Modelo

`ww1_mission2_team_drafts`: una fila por equipo y módulo físico (1 = 2.1, 2 = 2.2, 3 = cuaderno 2.3–2.6). No reduce los seis ejercicios pedagógicos; las finalizaciones oficiales tendrán su propio registro en la fase de validación. Cada fila tiene formato 1, revisión creciente, snapshot estructurado y metadatos de actualización. Las marcas locales passed/done solo permiten reconstruir la interfaz; no acreditan resultados.

La política de lectura replica el patrón del museo (equipo y docente responsable). Los alumnos no pueden escribir directamente: la RPC comprueba identidad, rol, equipo esperado y acceso a la clase, limita el tamaño y acepta solo valores estructurados de las actividades existentes. No guarda el textarea privado. No se toca la tabla ww1_mission_completions ni se instala el evaluador de la misión en este subpaso.

## Contrato de integración

El módulo `js/ww1-m2-draft-store.mjs` está deliberadamente sin conectar a las pantallas. Activarlo únicamente en el controlador autenticado del alumno; la vista previa y el acceso directo no deben activar el adaptador. Primero cargar; iniciar una sección sin borrador con revisión 0; al guardar enviar la revisión recuperada. Si el servidor devuelve conflicto, conservar el trabajo local y resolverlo sin sobrescribir automáticamente. No migrar automáticamente borradores de sesión que puedan ser anteriores a la revisión compartida.

En 4.3 conectar los tres módulos al controlador, conservar la experiencia existente, comprobar recuperación del cuaderno completo (incluidas las respuestas pendientes de la página en curso), y definir sincronización y conflictos por campo cuando sea necesario. En 4.4 verificar cada ejercicio en servidor y coordinar el sello con el mismo cerrojo transaccional de equipo. En 4.5 añadir la cola local durable y reintentos, sin tratar un error como guardado confirmado. No publicar hasta finalizar pruebas.

## Verificación

`node --test tests/ww1-m2-draft-store.test.mjs` comprueba formato, exclusión de texto privado, aislamiento de la vista previa, contrato de RPC simulado, restauración, revisiones y errores. Falta ejecutar el SQL en una base aislada con roles reales de prueba, verificar RLS y concurrencia y preparar una migración definitiva mediante el procedimiento de Supabase CLI. El archivo SQL es una propuesta, siguiendo la convención de los archivos *_proposal.sql del repositorio, no una migración aplicada.
