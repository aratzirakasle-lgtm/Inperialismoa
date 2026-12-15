# WW1 M2 · Intervención gráfica complementaria · G1

Base auditada: `577648cba67bcd7dac8e1f4be8647ed62bd1db33`. Regresión 7.6 bis [49401352445](https://github.com/aratzirakasle-lgtm/Inperialismoa/actions/runs/49401352445): diez de once trabajos superados, siete fallos generales conocidos; MARNE_FOCUS_RACE_OK (24 cierres), seis ejercicios y simulación de aula superados. No confundir con aprobación de producción.

## Alcance e inventario

37 archivos gráficos del conjunto WW1 M2 y el atlas compartido explícitamente referenciado (19883434 bytes de repositorio, no de descarga por visita). Se incluyen seis variantes sin -hd, no presumidas activas. Inspección del código y recursos disponibles; se han inspeccionado las seis planchas -hd de 2.2, las nueve imágenes JPG, los fondos del cuaderno y el atlas en esta revisión y la precedente. Las tres planchas grandes de 2.1 se han medido por cabecera pero su inspección conjunta de píxeles no pudo completarse por límite de transferencia. No hay revisión nueva de las 26 capturas renderizadas ni de cada región de recorte. Pendiente cotejo visual por pantalla antes de sustituir. Dimensiones de JPEG verificadas por cabecera salvo Somme según registro documentado; no se presenta la escala del canvas como resolución nativa.

| Recurso | Bytes | Dimensiones | Uso | Decisión propuesta |
|---|---:|---|---|---|
| `assets/m2-e3-mapamundi-mudo-hd.webp` | 737.036 | 1671 × 941 | 2.6 / compartido con museo | P2: atlas específico de misión, no sobrescribir archivo compartido |
| `assets/ww1-m2-e1-01.png` | 3.105.305 | 1672 × 941 | 2.1 / recortes compartidos | Conservar composición; inspección a escala y mejora puntual de documentos |
| `assets/ww1-m2-e1-02.png` | 3.106.152 | 1672 × 941 | 2.1 / recortes compartidos | Conservar composición; inspección a escala y mejora puntual de documentos |
| `assets/ww1-m2-e1-03.png` | 2.866.577 | 1672 × 941 | 2.1 / recortes compartidos | Conservar composición; inspección a escala y mejora puntual de documentos |
| `assets/ww1-m2-e2-01-hd.png` | 500.425 | 767 × 342 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 1 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-01.png` | 422.618 | Pendiente de lectura de cabecera | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-e2-02-hd.png` | 526.444 | 765 × 342 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 2 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-02.png` | 451.002 | 765 × 284 | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-e2-03-hd.png` | 461.084 | 767 × 329 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 3 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-03.png` | 382.224 | Pendiente de lectura de cabecera | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-e2-04-hd.png` | 462.592 | 765 × 329 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 4 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-04.png` | 384.199 | Pendiente de lectura de cabecera | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-e2-05-hd.png` | 478.803 | 767 × 347 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 5 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-05.png` | 399.529 | Pendiente de lectura de cabecera | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-e2-06-hd.png` | 526.990 | 765 × 347 (constante de geometría; 02 verificada en cabecera) | 2.2 · plancha 6 | Prioridad alta: reconstrucción nativa con textos separados, mantener regiones interactivas |
| `assets/ww1-m2-e2-06.png` | 450.101 | Pendiente de lectura de cabecera | 2.2 · variante sin -hd | No sustituir ni borrar; comprobar referencias antes de limpieza |
| `assets/ww1-m2-marks.svg` | 4089 | Vectorial | Marcas | Conservar |
| `assets/ww1-m2/frantzia.jpg` | 36.201 | 686 × 534 | 2.5 | P1: vectorizar mapa en euskera; alinear pines de Somme y Verdun |
| `assets/ww1-m2/gaua.jpg` | 141.370 | 950 × 570 | 2.4 | P1: se ven personas contemporáneas con mascarillas; sustituir o rotular como recreación actual |
| `assets/ww1-m2/ilara.jpg` | 85.765 | 788 × 480 | 2.3 y 2.4 | P1: procedencia incierta; sustituir por foto histórica o recreación explícita |
| `assets/ww1-m2/itsasoa.jpg` | 97.929 | 800 × 654 | 2.6 | P1: mapa en inglés; mapa de contexto simplificado en euskera, sin nuevos datos evaluables |
| `assets/ww1-m2/jutlandia.jpg` | 148.624 | 1200 × 630 | 2.6 | P2: identificar pintor/obra/licencia antes de elegir alternativa |
| `assets/ww1-m2/krokisa.jpg` | 135.610 | 1127 × 520 | 2.3 | P2: conservar como referencia del PDF p. 69; redibujar versión didáctica |
| `assets/ww1-m2/lubakia.jpg` | 238.223 | 1600 × 899 | 2.3 | P2: dibujo de PDF p. 68; conservar referencia y alinear cuatro pines si se redibuja |
| `assets/ww1-m2/scenes/jean-last.webp` | 208.492 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/jean-news.webp` | 274.632 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/jean-sketch.webp` | 218.494 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/journal.webp` | 434.776 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/letters.webp` | 179.362 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/paper.webp` | 535.712 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/press.webp` | 203.732 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/sea.webp` | 224.520 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/signal.webp` | 207.946 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/station.webp` | 267.278 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/scenes/trench.webp` | 254.580 | No medida individualmente en esta auditoría | Ambiente / soporte del cuaderno | Conservar; etiquetar recreación y validar continuidad de Jean |
| `assets/ww1-m2/somme.jpg` | 588.801 | 2400 × 1806 (registro de sustitución) | 2.5 | Conservar IWM Q 3990, sustitución autorizada |
| `assets/ww1-m2/verdun.jpg` | 136.217 | 962 × 700 | 2.5 | P1: reemplazar por original de archivo identificado, no quitar marca de agua |

## Observaciones de rigor didáctico

PDF docente pp. 64, 68–69, 71–73 inspeccionadas: mapa de frentes, ilustración y sección de trinchera, comparación de los dos combates, regiones de expansión y guerra naval. No ampliar temario ni introducir pistas nuevas. En 2.2 el mapa ilustrado debe revisar las fronteras de 1914, etiquetas y colocación de Tannenberg y lagos Masurianos contra cartografía histórica documentada; no confundir límites estatales con líneas de frente. Las posiciones de pines de 2.3, 2.5 y 2.6 están en porcentajes en js/ww1-m2-pages.mjs; cualquier candidato debe cotejar geometría y objetivos, no basta sustituir el archivo. El atlas actual es una composición de viajes del museo; preparar una copia específica de M2, no modificar el recurso compartido. El mapa naval actual tiene inglés y mucho detalle ajeno a la evaluación; conservar únicamente referencias de contexto del PDF en la propuesta, sin suprimir la posibilidad de consultar el original docente. Distinguir mapa didáctico, recreación y documento de archivo. No corregir el PDF en esta intervención.

## Primer lote de alternativas (no aprobadas, no descargadas)

- Verdún: [Région de Verdun (soldats dans les tranchées), Agence Rol, btv1b6951870z](https://commons.wikimedia.org/wiki/File%3AR%C3%A9gion_de_Verdun_%28soldats_dans_les_tranch%C3%A9es%29_-_btv1b6951870z.jpg), 4176 × 3024 según ficha indexada, julio de 1916, referencia Rol 47402.
- Verdún: [Soldats du 164e d'infanterie, Agence Rol, btv1b6951876f](https://commons.wikimedia.org/wiki/File%3A%28Soldats%29_de_1%C3%A8re_ligne_%28du_164_%C3%A8me_d%27infanterie_dans_une_tranch%C3%A9e%2C_r%C3%A9gion_de_Verdun%29_-_btv1b6951876f.jpg), 4056 × 2928 según ficha indexada.
- La ficha indexada no equivale a validación del binario ni de la licencia final. El acceso directo a Commons desde la herramienta de búsqueda devolvió error. Verificar originales Gallica/BnF, condiciones aplicables, encuadre y adecuación a DBH 4 antes de aprobar.
- G2: buscar fotografía de archivo para escena de vida cotidiana y columna de soldados, o recreación identificada cuando no se disponga de fuente auténtica. No presentar escenas modernas ni fotogramas como documento histórico.

## Secuencia de intervención y criterios de aceptación

1. G1 inventario y priorización; cotejo pendiente de capturas nativas 2.1 y 26 pantallas.
2. G2 documentación de archivo y selección de candidatos antes/después; atribución, licencia, fecha, lugar, resolución y procedencia por archivo.
3. G3 mapas en euskera (frentes, Verdún/Somme, atlas y mar del Norte); vectoriales o raster nativo si no es posible; pines y controles comprobados, sin pistas nuevas.
4. G4 seis planchas 2.2: buscar originales antes de reconstruir; si no existen, recrear por capas, preservar diseño, texto HTML, controles y estados.
5. G5 ilustraciones de 2.3–2.6 y documentos de 2.1. No reemplazar por mero aumento de píxeles; original de archivo preferido.
6. G6 continuidad visual del personaje y acabado sin introducir anacronismos.
7. G7 aprobación del docente por lote con comparación original/candidato. Conservar originales y opción de reversión.
8. G8 regresión de 26 pantallas en tres tamaños, comparación visual, controles, zoom, peso/carga/memoria, 84 claves, vista previa, accesibilidad y guardado. No certificar sin pruebas reales.

Objetivo orientativo: fondo ancho 2500–3500 px nativos cuando se justifique, imágenes de consulta de archivo al menos 1800–2400 px si existen; no aplicar como obligación a documentos históricos únicos ni a iconos. SVG para mapas y rótulos cuando sea apropiado, fuentes legibles y fotografías sin retoque generativo; preservar relación de aspecto o revisar explícitamente encuadre y áreas activas. No aumentar el peso sin medir beneficio. No cambiar main, Supabase, PDF, claves ni actividades; esta entrega solo añade documentación.
