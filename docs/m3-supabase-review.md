# Mission 3 — backend review (work in progress; do not deploy)

Base: `integracion-mision3` at `ab77643951eab5dfcfe8f43797673dbf3fe25739`. This branch is independent. It does not change the mission access status, production data, or the approved student-visible route.

## Delivered

- [SQL proposal](../supabase/proposals/mission3_backend_review.sql): private catalog with allowed choices and separate expected answers, six room drafts with optimistic revisions and team serialization, server-side authorization based on the authenticated profile, teacher class authorization, prerequisite checks, global rejection, canonical unordered sets, immutable room completion and atomic mission award. No historical answer key is included. Runtime readiness defaults to false and must remain false until the remaining steps are complete.
- [RPC client](../js/m3-classroom-transport.mjs): load/save/verify, class progress, teacher release call, scoped pending storage. Only the server can approve a completion. Do not connect it to the student route before release review.
- [Jury adapter](../js/m3-classroom-jury.mjs): exact public schema for the 18 fields of room 6, classroom session mounting with revision reconciliation and visible-tab refresh. The main museum router still uses teacher preview only. The jury session also recovers conflicts between save and verify and reflects updates from teammates.
- [Disposable SQL fixture](../tests/sql/mission3_backend_fixture.sql): three fake teams in two classes, two members of one team, synthetic catalogs, authorization, stale revisions, canonical sets, replay, award and badge, blocked legacy M3/M4, no anonymous access.
- [Isolated CI](../.github/workflows/m3-backend-review.yml): PostgreSQL service named mission3_ci and Node tests, no production credentials, no deploy step.

The SQL is deliberately in `supabase/proposals/` rather than the auto-applied migration directory; Supabase CLI was unavailable in the execution environment. Do not run it on production. After testing against a representative isolated schema and reviewing security, generate a real migration with the Supabase CLI.

## Read-only live schema preflight

The real project's schema was inspected using SELECT-only metadata queries (no student rows, no data or permission writes). The existing tables and column types used by the draft match: classes.id/teacher_id/access_open; profiles.id/role/team_id; teams.id/class_id/name; mission2_exercise_completions.team_id/exercise; mission_completions.team_id/mission_id/completed_by/completed_at/attempt_count. The real mission completion table has uniqueness on (team_id, mission_id); its existing trigger generates mission badges. The authenticated role has no direct INSERT grant on mission_completions. The classes table has an UPDATE grant but only a SELECT RLS policy for the owning teacher; the new runtime flag is private regardless. The actual legacy submit_mission routine has the prior-class guard and uses lower-case SQL for the M1/M2 exception; the draft detects that marker case-insensitively and aborts rather than patch an unrecognized definition.

There is no identified isolated development branch in the actual museum's Supabase project. No new hosted project or paid branch was created. No DDL, DML, migration, authorization change, or test fixture was executed in the production database.

## Verification status

- 10 direct JavaScript checks executed against the committed RPC transport with simulated responses: load contract, conflict, global rejection, preview receipt rejection, mission receipt acceptance, server denial, teacher close, progress, isolated cache and cache cleanup.
- 2 direct JavaScript checks executed against the committed jury session and public case definitions: verify conflict recovery without auto-resubmit, teammate refresh. Additional Node regression cases are checked in.
- 1 direct check executed against the committed jury adapter: all 18 field declarations match the case options and no expected answer is included.
- The disposable PostgreSQL SQL fixture and workflow are written but the isolated workflow run has not been confirmed from this environment. No claim is made that the SQL or the full browser suite has passed. Re-run against the full real schema in a staging environment, not just the minimal fixture.

## Release blockers / next implementation steps

1. **Rooms 1–5 use local preview answer keys.** Their definitive implementations diverge from the initial master prompt: Berlin includes the act selection/chain, map audit and cartoon quiz/matching; Fachoda has three phases; Atlas has 14 units; Enigma has clue/identity/inventory stages; cinema has separate identification/film grading. Inventory their exact field IDs and acceptable alternatives, including stage-level feedback requirements. Move all authoritative scoring into the server. The present proposal validates whole-room normalized objects; it does not yet implement phase-level RPCs or per-room codecs for these five UIs. Do not publish until the public browser no longer contains authoritative keys. Old public Git history has already exposed some preview keys; removing current bundles does not revoke historical exposure. Consider using new private assessment variants or repository access changes separately, with owner approval.
2. Provision all six versioned catalogs privately, comparing to the real lesson PDF and the approved implementations. No actual answer keys belong in the public repository, workflow artifacts, logs, or frontend. The room 6 public choices can be exported using juryFieldCatalog(); they contain no correct-choice markers.
3. Bind the five remaining room UIs and the new jury adapter to a verified authenticated student host. Retain teacher preview without production writes. Implement the phase-level contract, draft codecs, lock/seal rendering from confirmed server receipts, full shared draft synchronization, and cancellation/cache cleanup on scope or sign-out changes.
4. Add class-release controls and six-column progress in the real teacher panel; use the class-scoped progress RPC with verified class and team identifiers; bind the student itinerary, passport, and badge to confirmed receipts. The classroom route and these UI bindings are not connected yet.
5. Validate against a real isolated Supabase clone with synthetic identities, permission/RLS advisors, direct RPC bypass tests, concurrent browsers, reload, disconnect, rollback, and M1/M2 regression. The minimal PostgreSQL fixture is only a contract test, not a replacement for Supabase Auth/RLS integration. Review legacy M3 completions before activation; do not invent or delete historical progress. The proposed trigger intentionally blocks new M4 completions until a future authorized M4 migration.
6. Prepare a migration and rollback plan, private provisioning procedure and versioned release checklist. Keep runtime ready=false and class flags closed. Request explicit authorization before applying any changes to production, merging, or opening student access.

No user-facing design assets were replaced.


## Segunda iteración — seis salas enlazadas (no desplegar)

La rama incorpora ahora un primer recorrido de aula, todavía cerrado en el servidor y no enlazado desde el vestíbulo publicado:

- `js/m3-classroom-contract.mjs`: opciones y dependencias públicas de las seis salas, sin claves. Codifica y restaura las selecciones de las interfaces aprobadas. Berlín: 19 campos; Fachoda: 9 (incluye trazos y banderas separados para preservar un dibujo incompleto); atlas: 14; enigma: 23; cine: 12; jurado: 18. Son campos del contrato de persistencia, no una nueva puntuación pedagógica.
- La propuesta SQL exige catálogos privados con etapas disjuntas, dependencias y variantes canónicas. Conserva los sellos por equipo y versión, invalida el sello y sus dependientes si se editan las respuestas. Las salas 1–5 verifican etapas en servidor; la sala 6 solo admite corrección global. La comprobación final registra la sala en una operación idempotente y la sexta registra la misión. Las alternativas permiten admitir, por ejemplo, ambos intercambios de colores de los ejes de Fachoda sin perder trazos provisionales.
- `js/m3-classroom-room-session.mjs` y `js/m3-classroom-room-ui.mjs`: sincronización por revisión, conflictos entre campos, guardado automático, restauración y traducción de sellos del servidor a los estados visuales. Las interfaces existentes tienen una vía opcional de comprobación de etapas; el modo de vista previa local se conserva.
- `berlingo-areto-sekretua.html?classroom=1`: ruta de ensayo para alumno autenticado. Exige un equipo/clase reales y una respuesta autorizada de `mission3_room(1,'load')` antes de mostrar la sala. El itinerario usa el progreso confirmado del equipo; la sala 6 usa el adaptador del jurado. No hay enlace de acceso desde el vestíbulo publicado. No existe ningún permiso concedido en producción.
- `js/app.js`: panel docente con estado de preparación y apertura por clase, consulta de seis columnas de progreso confirmado y controles deshabilitados si el RPC no está disponible o el servidor no está listo. El nuevo RPC comprueba el rol docente y limita los datos a sus clases.
- Las pruebas SQL sintéticas incluyen dependencia de etapas, invalidación, rechazo sin pistas, conflictos y prohibición de corregir casos individuales del jurado. El flujo CI usa PostgreSQL 17 desechable, sin credenciales del museo.
- No se han reemplazado fondos, imágenes, textos históricos o diseños aprobados.

### Verificación ejecutada en esta iteración

Se analizaron sintácticamente 19 módulos JavaScript (sin ejecutar DOM); se ejecutaron 24 aserciones directas sobre cobertura de campos, restauración ida/vuelta, disponibilidad de etapas y ausencia de sellado local en las funciones de aula de Berlín, Fachoda, atlas, enigma y cine. Además, se ejecutaron cinco aserciones directas con transporte simulado sobre carga, sello de etapa, comprobante de sala, conflicto y elección remota. Los tests Node y SQL se han incorporado al repositorio. Las pruebas del navegador y la ejecución real de PostgreSQL deben verificarse en CI/entorno aislado; los resultados anteriores no acreditan que esas pruebas hayan pasado.

### Límites que siguen bloqueando una publicación

- Las claves de vista previa de las salas 1–5 siguen presentes en los módulos históricos y en el historial público. Aunque las rutas de aula ya solicitan comprobación al servidor, no se debe abrir la misión sin decidir cómo retirar esas claves del conjunto público y gestionar la exposición histórica. Una solución exige migrar también la comprobación docente a un servicio privado o utilizar un entorno de vista previa no publicado; no basta con renombrar variables. No se ha creado una clave real nueva.
- Falta cotejar el catálogo privado de respuestas y variantes con el PDF de aula original y las seis actividades definitivas, provisionarlo en un entorno aislado, aplicar y comprobar allí el SQL y revisar el código con los asesores de Supabase.
- Falta validar con Chromium el recorrido de aula completo y la sincronización de dos equipos y dos integrantes del mismo equipo, incluyendo reintentos, pérdida de conexión, recarga, navegación y cerrojos de etapas. El rechazo en aula por etapa es global; los contadores parciales de la vista previa no se deben presentar como resultados de aula sin un contrato explícito.
- El pasaporte final del jurado recibe el comprobante real del servidor; el vestíbulo público, marcador de alumnos, persistencia del pasaporte al regresar y enlace de entrada aún requieren validación/conexión. Los controles docentes se han añadido pero no se han probado con sesión real.
- Mantener `runtime.ready=false` y todas las clases cerradas hasta una revisión de seguridad y autorización explícita. No fusionar ni desplegar. No se ejecutó ninguna migración ni escritura en Supabase en esta iteración.
