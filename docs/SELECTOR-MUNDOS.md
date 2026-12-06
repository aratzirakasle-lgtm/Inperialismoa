# Selector de mundos HD

Rama de revisión. No fusionar hasta incorporar los tres archivos gráficos en `assets/` y superar las pruebas.

## Activos definitivos

- `selector-mundos-hd.html`: imagen base 1672 × 941, solar volumétrico de 13 segundos y animaciones de humo y farol separadas. HTML autocontenido, sin servicios externos.
- `lehen-mundu-gerra.png`: fondo fijo del menú de guerra.
- `lehen-mundu-gerra.webp`: animación localizada del menú de guerra.

El selector se muestra tras autenticar al alumno y lleva al menú original de cuatro misiones mediante el acceso izquierdo. La vista del profesorado no cambia. Los enlaces internos ya autorizados y el regreso desde los ejercicios conservan el museo en la sesión. La unidad de guerra es una maqueta de navegación, sin escritura en Supabase ni concesión real de honores.

El fondo HD no se desplaza ni cambia de resolución. El selector ofrece control de pausa y respeta la preferencia del sistema de movimiento reducido. Si faltan los activos, se muestran accesos de respaldo.

## Validación antes de publicar

- La prueba de navegador «Selector de mundos HD tras iniciar sesión» comprueba el inicio de sesión simulado, los tres efectos, la resolución, el acceso a las cuatro misiones originales, el retorno, OHOREAK y el cierre de sesión.
- Ejecutar la batería de regresión existente, incluida la vista de profesor y el control de acceso de clase.
- Confirmar manualmente con cuenta de alumno y profesor de prueba. No alterar los datos ni las reglas de acceso de Supabase.
