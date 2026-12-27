# Checklist final TASK-006

| Elemento | Estado | Referencia / pendiente |
|---|---|---|
| Aplicación, reglas y resultados QA consolidados | Verificado en evidencias existentes | `docs/QA_REPORT.md`, `docs/evidence/` |
| Auditoría de archivos publicables | Revisada; `.private-evidence-originals/` excluido | `.gitignore`, `GITHUB_PUBLICATION.md` |
| README profesional | Publicado | `README.md` |
| Informe editable | Corregido, portada completa y sin URL/marcador de YouTube | `docs/delivery/INFORME_ACADEMICO.md` |
| PDF | Regenerado en 14 páginas A4 tras incorporar CORS/Chrome/persistencia; las 14 páginas se inspeccionaron visualmente; sin enlace YouTube | `docs/delivery/INFORME_ACADEMICO.pdf`, `docs/delivery/BUILD_REPORT.md` |
| Fuente reproducible del PDF | Incluida | `docs/delivery/render_report.py`, `render_report.mjs` |
| Evidencias indexadas | Publicadas y auditadas; capturas administrativas Billing no adjuntas | `docs/evidence/README.md` |
| Corrección CORS AWS | Proxy conserva Host/puerto y encabezados reenviados; Chrome verificó CRUD/persistencia por el túnel | `docs/evidence/task005-fix001/README.md`, `docs/QA_REPORT.md` |
| Guion de video ≤5 min | Preparado; grabación pendiente | `docs/delivery/VIDEO_SCRIPT.md` |
| Checklist de grabación | Preparado; ejecución pendiente | `docs/delivery/VIDEO_CHECKLIST.md` |
| Matriz académica y riesgos | Actualizada; no es calificación docente | `docs/ACA_REQUIREMENTS.md`, informe §11 |
| GitHub | Publicado; esta corrección se sincroniza mediante push normal autorizado, sin force push | Hash de TASK-005-FIX-002 reportado en su cierre |
| FIX-001 / FIX-002 | COMPLETED | Publicación inicial y cierre de bloqueo de autenticación |
| FIX-003 | COMPLETED | Portada, GitHub, matriz, PDF de 13 páginas y fuente reproducible corregidos; commit final se registra en el cierre |
| TASK-005-FIX-002 | En sincronización | Corrección CORS, resultados Maven 13/13, evidencia Chrome AWS y PDF actualizado; hash se añade tras commit/push |
| Video | Pendiente de grabación y publicación | Incluir al estudiante, usar datos ficticios, duración máxima 5 minutos y verificar enlace YouTube; no incorporarlo al informe |
| TASK-006 | IN PROGRESS | No se declara cerrada hasta completar video y verificar el entregable audiovisual |

## Criterio de cierre

Mantener TASK-006 en `IN PROGRESS` hasta que el video esté grabado, publicado como público o no listado y su enlace sea verificado en el lugar académico que corresponda. La publicación del repositorio ya no es un bloqueo. Las capturas administrativas de Billing no se consideran evidencia disponible mientras no se entreguen y anonimicen.
