# WW1 · Misión 2 · Integración cooperativa (4.3)

Solo rama de trabajo. No desplegado. No se aplica SQL ni se modifican CSS, imágenes, contenido histórico, respuestas correctas, reglas de avance o sellos.

El controlador autenticado usa el adaptador de 4.2 y los tres módulos emiten snapshots estructurados al padre de mismo origen. Las notas del diario siguen privadas en la sesión. Vista previa docente, demo y apertura directa no usan el servidor. El servidor deberá comprobar el equipo esperado y el rol según la propuesta SQL de 4.2.

Se carga al entrar en cada módulo y se consulta cada cinco segundos y al recuperar foco/conexión. Una revisión remota limpia se aplica al volver a entrar, no mientras se arrastra o selecciona una respuesta. Se guarda con revisión esperada; no se reintenta automáticamente sobre una revisión ajena. En conflictos se conserva el estado local; al reentrar se ofrece adoptar la versión compartida guardando una copia de la anterior en sessionStorage (:conflict-v1). Si se cancela, permanece local, sin sobrescribir el equipo. La resolución de conflictos por campos de un mismo módulo y la recuperación durable de pendientes tras cerrar el navegador quedan para 4.5; no afirmar sincronización simultánea en tiempo real.

El cuaderno recupera todas las respuestas estructuradas, recalculando el prefijo de páginas aprobadas. El registro oficial no confía en las marcas provisionales passed/done; 4.4 deberá implementar la validación real y el sello. La propuesta SQL aún no está aplicada, por lo que las pruebas usan un servidor simulado. No fusionar hasta comprobar PostgreSQL, permisos, navegador, todos los recorridos y el cierre/recuperación con cambios pendientes. El navegador no debe recibir credenciales adicionales.
