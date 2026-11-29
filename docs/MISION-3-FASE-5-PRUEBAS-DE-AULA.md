# Misión 3 — Fase 5: pruebas de aula

## Fase 4 cerrada
- Ejecución general 46313498425: 8 bloques correctos, incluida regresión M2 (20 escenarios).
- Ejecución 46311124197: seis recorridos de persistencia correctos.
- La misión permanece cerrada.

## Fase 5
- `supabase/tests/mission3_classroom_30_rollback.sql`: ejecutado en el proyecto real, en una única transacción con 30 estudiantes ficticios y 10 equipos. 60 sellos de ejercicio, 10 sellos de misión, 180 solicitudes repetidas; aislamiento, recuperación y fechas del pasaporte verificados. ROLLBACK y comprobación posterior: cero registros de prueba. No mide concurrencia de producción.
- `tests/m3-classroom-stress.test.mjs`: 30 instancias del almacén real y adaptador RPC, transporte simulado, seis salas, desconexiones, cierre y reapertura, cambio de dispositivo, conflictos y envíos concurrentes. No usa claves reales ni conecta a producción.
- Simulación de clientes en ejecución 46314152202: 8/8 pruebas correctas, 1.380 solicitudes, 120 conflictos, 60 fallos de conexión, 60 sellos de ejercicio y 10 de misión.
- Prueba multiconexión aislada: `tests/m3-isolated-classroom.mjs`, `supabase/tests/mission3_isolated_baseline.sql` y workflow `m3-isolated-classroom.yml`. Ejecución 46314631890: success. PostgreSQL 16 desechable, migraciones M3 reales y contrato mínimo anterior reproducido mediante datos de prueba. 30 clientes en paralelo, 6 salas, 60 sellos de ejercicio y 10 de misión. El navegador Chromium repite la sala final con 30 sesiones independientes, 10 equipos, 10 recuperaciones tras interrupción de guardado, 30 ceremonias fechadas y recuperación en otro dispositivo. Las cinco salas anteriores se verifican mediante sus RPC reales y sus pruebas de navegador independientes, no mediante 30 recorridos completos de sus pantallas.
- Métricas de la ejecución aislada: 2.280 RPC, pico de 30 solicitudes en curso, 362 conflictos gestionados, 104 fallos de red inducidos, p95 238 ms, máximo 1.380 ms. Latencias medidas en entorno de CI local, no estimación de latencia del Supabase de producción.
- Verificación de producción: ready=false, seis claves intactas y cero registros QA de usuarios, ejercicios o sellos.

## Cierre de fase 5
Todas las pruebas de aceptación previstas para esta fase han sido superadas. La misión permanece cerrada. La fase 6 deberá comprobar la seguridad de lanzamiento, las respuestas distribuidas en código cliente, la autorización docente y las regresiones antes de habilitar a alumnado real. No se ha medido una carga simultánea contra el servicio Supabase de producción ni una red escolar real.

Evidencias:
- https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/46313498425
- https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/46314152202
- https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/46314631890
