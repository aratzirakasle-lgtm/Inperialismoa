# Selector de mundos

Rama de revisión, no publicar hasta añadir los cuatro activos gráficos y ejecutar las pruebas de navegador con una cuenta de alumno y otra de profesor.

## Archivos gráficos necesarios en assets/

- selector-mundos.png — fondo estático original seleccionado (552 × 308).
- selector-mundos.webp — animación lossless de 72 fotogramas, bucle infinito; solo rayos, humo y luz del farol.
- lehen-mundu-gerra.png — menú de guerra estático con OHOREAK.
- lehen-mundu-gerra.webp — menú de guerra animado localmente; sin ejercicios ni registros todavía.

El código presenta botones accesibles de respaldo si no puede cargar los gráficos. La animación se detiene si el sistema solicita movimiento reducido. El selector solo se abre para el alumnado y el progreso de Imperialismo no se modifica. La unidad de guerra es una maqueta de navegación, sin escritura en Supabase ni concesión real de honores.

## Pruebas pendientes antes de fusionar

1. Inicio de sesión de alumno: selector, museo existente, retorno y operación de guerra.
2. Volver de un ejercicio del museo conserva el acceso sin volver a elegir el mundo.
3. Recarga, cierre de sesión y cuenta docente: sin cambios en el panel o en los datos.
4. Verificar los dos tamaños de pantalla y navegación por teclado.
