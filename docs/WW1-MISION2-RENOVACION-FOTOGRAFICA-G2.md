# WW1 M2 · G2 · Renovación fotográfica: selección y comparación

Fecha: 2026-12-15. Continuación de G1. Rama de desarrollo exclusivamente. Estado: selección preliminar documentada; integración y regresión pendientes.

## 1. Verdun (2.5) — comparación visual

| Actual (962 × 700) | A: Rol 47402 (4176 × 3024) | B: Rol 47413 (4056 × 2928) |
| --- | --- | --- |
| ![Original anterior](https://raw.githubusercontent.com/aratzirakasle-lgtm/Inperialismoa/2c54dcc948dce11b1071b95ff25f246d56ae2d2b/assets/ww1-m2/verdun.jpg) | ![A](https://upload.wikimedia.org/wikipedia/commons/7/77/R%C3%A9gion_de_Verdun_%28soldats_dans_les_tranch%C3%A9es%29_-_btv1b6951870z.jpg) | ![B](https://upload.wikimedia.org/wikipedia/commons/f/fd/%28Soldats%29_de_1%C3%A8re_ligne_%28du_164_%C3%A8me_d%27infanterie_dans_une_tranch%C3%A9e%2C_r%C3%A9gion_de_Verdun%29_-_btv1b6951876f.jpg) |

- Actual: blob b0b4fc931993e6e692bc225f697184c36e0ff9ec; dos marcas (logotipo y crédito Duriez/Exclusivepix Media); ubicación no confirmada en el texto de la actividad. No eliminar las marcas ni retocar el original.
- A: [catálogo BnF](https://catalogue.bnf.fr/ark:/12148/cb410743732), [ficha Commons](https://commons.wikimedia.org/wiki/File:R%C3%A9gion_de_Verdun_(soldats_dans_les_tranch%C3%A9es)_-_btv1b6951870z.jpg), [Gallica](https://gallica.bnf.fr/ark:/12148/btv1b6951870z). Agence Rol, julio 1916. Negativo de vidrio; soldados agachados en el terreno del frente, imagen apaisada, deterioros propios del escaneo y número de archivo visible. 1.41 MiB declarados, SHA-1 del fichero según Commons: 37c49b2b337837174b2caf90b10b7550e0e8499f.
- B: [catálogo BnF](https://catalogue.bnf.fr/ark:/12148/cb41074446f), [ficha Commons](https://commons.wikimedia.org/wiki/File:(Soldats)_de_1%C3%A8re_ligne_(du_164_%C3%A8me_d%27infanterie_dans_une_tranch%C3%A9e,_r%C3%A9gion_de_Verdun)_-_btv1b6951876f.jpg), [Gallica](https://gallica.bnf.fr/ark:/12148/btv1b6951876f). Agence Rol, julio 1916. Soldados del 164.º regimiento en primera línea; trabajo cotidiano, rostros visibles. 1.21 MiB declarados; composición central con márgenes blancos laterales.
- Ambas reproducciones abiertas e inspeccionadas visualmente mediante navegador de consulta; sin marcas comerciales visibles. Commons las identifica como dominio público en Francia y EE. UU. [Condiciones Gallica](https://gallica.bnf.fr/accueil/fr/html/conditions-dutilisation-de-gallica): uso no comercial con crédito de fuente; verificar condiciones aplicables al proyecto antes de redistribución, incluida la finalidad no comercial. No se ha descargado/verificado el binario local por fallo de resolución DNS.
- Recomendación G2: A para el comparativo bélico por composición horizontal, fecha y lugar documentados y contraste didáctico con Somme (IWM Q 3990, mantener). B como alternativa de vida cotidiana. Ambas conservan el blanco y negro documental, sin coloreado ni reconstrucción generativa.
- Al integrar A, proponer alt: «Soldaduak Verdun inguruko lubakietan, 1916ko uztaila». Crédito: «Agence Rol, 1916ko uztaila, Rol 47402. Source gallica.bnf.fr / Bibliothèque nationale de France». En js/ww1-m2-pages.mjs actualizar únicamente la referencia de procedencia antes no confirmada, sin tocar preguntas, respuestas o titulares. No atribuir una posición exacta no documentada.

## 2. Vida cotidiana y columna (2.3–2.4)

Se han abierto los archivos actuales. gaua.jpg (950 × 570) contiene personal contemporáneo con mascarillas en una recreación; ilara.jpg (788 × 480) muestra una columna de soldados de procedencia sin acreditar. No presentarlos como fotografías de archivo.

| Recurso actual | Candidato | Evaluación |
|---|---|---|
| ![gaua](../assets/ww1-m2/gaua.jpg) | [Tranchée inondée, Rol 46024](https://commons.wikimedia.org/wiki/File:Tranch%C3%A9e_inond%C3%A9e_(soldats_constatant_les_d%C3%A9g%C3%A2ts)_-_btv1b53115873s.jpg) | Diciembre 1915; BnF; 6144 × 8446 declarados, vertical, dominio público indicado en Commons. Vista previa inspeccionada: soldados y agua en la trinchera. Adecuada para Motxilako bost ohar, no para una escena nocturna literal. |
| ![ilara](../assets/ww1-m2/ilara.jpg) | [Germans in Belgium — on the way to the front, LOC 2014703590](https://www.loc.gov/item/2014703590/) | Candidato preliminar, ca. 1914, pertinente para Bi txosten, urtebeteko aldea. Original y resolución nativa pendientes; no aprobado. |
| gaua (segunda referencia) | [Trench at night, IWM Q 6420](https://commons.wikimedia.org/wiki/File:Trench_at_night.jpg) | 2158 × 1772 declarados, 12 enero 1917: descartar para la carta fechada 1915–1916; no falsear cronología. |
| ilara (segunda referencia) | Rol 46024 o Rol 47413 (arriba) | Evaluar imagen separada para Gorputzean eta gogoan; no utilizar una columna de 1914 como si fuera el interior de una trinchera. |

Descartar como mejora HD el JPEG de [soldados hacia Albert](https://commons.wikimedia.org/wiki/File:German_soldiers_marching_toward_Albert,_France_LCCN2005697193.jpg): el historial indica reescalado 1024 × 819 → 5065 × 4051; además, revisar cronología antes de reutilizar. Alternativa Bundesarchiv [Bild 146-1992-005-36](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_146-1992-005-36,_Deutsche_Soldaten_mit_Stahlhelm_M1916_auf_dem_Marsch.jpg): 797 × 630, 1916, CC BY-SA 3.0 DE; no mejora sustancial de resolución ni encaja como marcha de 1914.

## 3. Puerta de integración

- Los cuatro usos de gaua e ilara se han comprobado en js/ww1-m2-pages.mjs: Bi txosten, urtebeteko aldea; Gorputzean eta gogoan; Motxilako bost ohar; Reimsera bidali gabeko gutuna. Separar recursos cuando convenga; preservar la escena ficticia de la carta con recreación explícitamente identificada y datada, sin crear pistas nuevas.
- Descargar originales, validar tipo, dimensiones reales y checksum cuando exista, registrar atribución, peso y resolución; incorporar copias separadas y conservar originales en Git. Sin enlaces externos como dependencia de ejecución.
- Cotejar cada pantalla en escritorio, tableta y móvil: encuadre, zoom, fuentes, navegación, foco y legibilidad; comprobar las claves y los seis ejercicios. La auditoría G1 de planchas 2.1 y 26 pantallas sigue pendiente.
- No se ha sustituido ningún archivo de imagen, ni modificado JS, main, Supabase, el PDF o actividades. No se han ejecutado pruebas de regresión gráfica en G2. Este documento es evidencia de selección y propuesta, no cierre de G2 ni aprobación de producción.

## 4. Importación de Verdun

Original Rol 47402 incorporado tras comprobar SHA-1, 1474705 bytes y JPEG nativo de 4176 × 3024. Se conserva la imagen anterior en el commit 2c54dcc. La atribución y el alt se actualizan sin modificar preguntas ni claves. Cotejo visual G7 y regresión integral G8 pendientes.

## 5. Integración de vida cotidiana y columna

Archivos originales de archivo descargados y dimensiones comprobadas. La tabla registra la huella de cada original y las copias JPEG locales de hasta 3200 px, sin recorte ni reescalado al alza. Se conservan gaua.jpg e ilara.jpg como originales anteriores, ya no referenciados en estas cuatro páginas. La carta sigue siendo ficción; la fotografía de 1916 se utiliza como contexto, no como una escena nocturna ni retrato de Jean. Créditos y textos alternativos de Verdun también corregidos en el visor y diario.

| Copia | Fuente | Original | Copia px | Bytes | SHA-256 original |
|---|---|---|---|---:|---|
| lubaki-ura-1915.jpg | Agence Rol 46024, BnF/Gallica btv1b53115873s, 1915-12 | 6144 × 8446 | 2328 × 3200 | 1677790 | 9cc13b58e2620cfc400fbffba13fff0a136a79deff017e19e48651ee691fdf67 |
| lubaki-bizitza-1916.jpg | Agence Rol 47413, BnF/Gallica btv1b6951876f, 1916-07 | 4056 × 2928 | 3200 × 2310 | 1240048 | e85e4603af32105b367f83ce3bdfb2a02145e9e936ce3d148c83391e9203d981 |
| belgika-1914.jpg | Bain News Service, Library of Congress ggbain.17980 / LCCN 2014703590, 1914 | 5697 × 4160 | 3200 × 2337 | 1296513 | 17a51258c08ff4a29cc1853af92ab12103eaecadd17986791f14901c3e387da1 |

Fuentes: [Rol 46024](https://gallica.bnf.fr/ark:/12148/btv1b53115873s), [Rol 47413](https://gallica.bnf.fr/ark:/12148/btv1b6951876f), [LOC original TIFF](https://commons.wikimedia.org/wiki/File:Germans_in_Belgium_-_on_the_way_to_the_front_LCCN2014703590.tif). La copia de la columna procede del TIFF maestro, no del JPEG marcado LOC upscale. Cotejo visual G7 y regresión G8 pendientes.
