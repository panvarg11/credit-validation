# Regeneración del informe académico

Desde la raíz del repositorio:

1. Instalar Python 3, `Markdown` y `Pillow` (dependencias de generación documentadas en `requirements-build.txt`).
2. Ejecutar `python3 docs/delivery/render_report.py`. El script deriva diagramas SVG y tres segmentos sin deformación de la captura original responsive; genera HTML local.
3. Tener Node.js, la dependencia Playwright del proyecto Frontend y Google Chrome Stable disponibles; ejecutar `node docs/delivery/render_report.mjs` para generar el PDF A4 con numeración de página.
4. Comprobar el PDF con `pdfinfo`, extraer texto con `pdftotext -layout` y revisar visualmente cada página. Si cambia la paginación, actualizar los números de la tabla de contenido en el Markdown y repetir los pasos 2–4.

El HTML es un artefacto intermedio local y no necesita publicarse. El Markdown y los scripts de esta carpeta son las fuentes editables/reproducibles.

## Regeneración TASK-005-FIX-002

Se ejecutaron ambos scripts después de actualizar el informe con la corrección CORS, resultados Maven 13/13, CRUD AWS desde Chrome y persistencia MySQL posterior al reinicio. La generación produjo un PDF A4 de 14 páginas y verificó las nueve imágenes incrustadas.

`pdfinfo` confirmó 14 páginas en tamaño A4. `pdftotext -layout` confirmó las secciones 1–13, la matriz, conclusiones y referencias. Las 14 páginas se revisaron visualmente en cuatro hojas de contacto; no se observaron recortes, páginas faltantes ni elementos superpuestos. La portada conserva al único estudiante y los datos académicos aprobados; el PDF no contiene URL ni marcador de YouTube. TASK-006 permanece `IN PROGRESS` hasta publicar el video.
