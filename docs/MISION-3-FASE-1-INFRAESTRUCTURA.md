# Misión 3 · Fase 1: infraestructura cerrada

Aplicada en Supabase Inperialismoa la migración 20261129185452_mission3_foundation_closed. La misión permanece cerrada globalmente y por clase. Sin claves reales, sin datos de pruebas persistidos y sin cambios visuales.

## Contrato de integración (fase 2)
- `mission3_access_status()`: estudiante del equipo, clase abierta, autorización M3, M2 confirmada (cinco ejercicios y misión), disponibilidad global y seis claves privadas. Profesor: acceso a la vista previa, nunca escritura de alumno.
- `teacher_set_mission3_access(p_class_id,p_open)`: dueño de clase, apertura solo con disponibilidad global. La autorización global queda deliberadamente en false.
- `mission3_load_draft(p_exercise)`, `mission3_save_draft(p_exercise,p_revision,p_draft)`, `mission3_submit_exercise(p_exercise,p_revision)`: el equipo se deriva del usuario autenticado, no de parámetros del cliente. Todas las escrituras serializadas por equipo; compare-and-swap y rechazo de revisiones antiguas, bloqueo secuencial, respuestas exactas canónicas, sellado idempotente.
- `mission3_class_progress_members()`: misma separación de clases que M2, seis estados confirmados; nunca respuestas.
- `mission3_exercise_completions`: solo lectura por equipo propio/docente propietario, fecha de servidor; sexto sello y fila de mission_completions en la misma transacción. El trigger existente genera mission_badges.
- El examen genérico de M3 está bloqueado; M1, M2, M4 y M5 conservan su lógica anterior.
- `js/m3-team-store.mjs`: transporte y estado reutilizable con guardado por revisión, debounce, borrador pendiente por cuenta/equipo/ejercicio, resolución explícita de conflicto y reenvío. No se monta todavía en las seis salas. Los adaptadores deben producir campos canónicos de respuesta independientes (sin scores ni flags de UI, ni animaciones). La clave exacta de cada sala se revisará y cargará en private.mission3_answer_keys solo por administrador; nunca GitHub ni cliente.

## Verificación real de base de datos
Se ejecutó supabase/tests/mission3_foundation_rollback.sql con roles autenticados simulados y seis cuentas sintéticas dentro de una transacción. Resultado: m3_foundation_transaction_passed_and_rolled_back. Se comprobó acceso cerrado, autorización del docente propietario, requisitos de M2, orden, dos miembros compartiendo borrador, conflicto CAS, rechazo de respuesta, seis ejercicios correctos de fixture, sello final idempotente, badge, marcador y aislamiento. Tras ROLLBACK: cero cuentas sintéticas, claves, autorizaciones de clase, borradores, completaciones M3 y badges M3; ready=false. No se han guardado respuestas reales ni alterado los logros previos. No representa una prueba con dos navegadores reales ni de las respuestas históricas.

## Pendientes de lanzamiento
Conectar modelos de las seis salas (incluidos subapartados y serialización estable); revisar claves con material docente; recuperar borradores al recargar y reconectar, actualizar tablero entre compañeros, integrar pasaporte global y UI docente, y probar con varios dispositivos y red inestable. No habilitar ready ni abrir clases hasta pasar las pruebas de integración y regresión. No sustituir validación por porcentajes locales.
