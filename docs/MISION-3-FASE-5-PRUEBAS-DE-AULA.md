# Misión 3 — Fase 5: pruebas de aula

## Fase 4 cerrada
- Ejecución general 46313498425: 8 bloques correctos, incluida regresión M2 (20 escenarios).
- Ejecución 46311124197: seis recorridos de persistencia correctos.
- La misión permanece cerrada.

## Fase 5
- `supabase/tests/mission3_classroom_30_rollback.sql`: ejecutado en el proyecto real, en una única transacción con 30 estudiantes ficticios y 10 equipos. 60 sellos de ejercicio, 10 sellos de misión, 180 solicitudes repetidas; aislamiento, recuperación y fechas del pasaporte verificados. ROLLBACK y comprobación posterior: cero registros de prueba. No mide concurrencia de producción.
- `tests/m3-classroom-stress.test.mjs`: 30 instancias del almacén real y adaptador RPC, transporte simulado, seis salas, desconexiones, cierre y reapertura, cambio de dispositivo, conflictos y envíos concurrentes. No usa claves reales ni conecta a producción.
- Pendiente de una prueba multiconexión con base de datos aislada y simulación integral en navegador. No autorizar el lanzamiento basándose solo en estas dos pruebas.
