# Regeneración del informe académico

Desde la raíz del repositorio:

1. Instalar Python 3, `Markdown` y `Pillow` (dependencias de generación documentadas en `requirements-build.txt`).
2. Ejecutar `python3 docs/delivery/render_report.py`. El script deriva diagramas SVG y tres segmentos sin deformación de la captura original responsive; genera HTML local.
3. Tener Node.js, la dependencia Playwright del proyecto Frontend y Google Chrome Stable disponibles; ejecutar `node docs/delivery/render_report.mjs` para generar el PDF A4 con numeración de página.
4. Comprobar el PDF con `pdfinfo`, extraer texto con `pdftotext -layout` y revisar visualmente cada página. Si cambia la paginación, actualizar los números de la tabla de contenido en el Markdown y repetir los pasos 2–4.

El HTML es un artefacto intermedio local y no necesita publicarse. El Markdown y los scripts de esta carpeta son las fuentes editables/reproducibles.
