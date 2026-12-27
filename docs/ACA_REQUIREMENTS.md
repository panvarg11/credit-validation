# Matriz de cumplimiento académico — ACA

Estado técnico y de evidencia al 26 de diciembre de 2026; actualización documental final preparada para entrega del 29 de diciembre de 2026. Esta matriz verifica artefactos del proyecto, pero no otorga una calificación del docente.

## Requisitos funcionales y técnicos

| # | Requisito | Evidencia | Estado | Observaciones |
|---:|---|---|---|---|
| 1 | Arquitectura cliente-servidor desacoplada | [`ARCHITECTURE.md`](ARCHITECTURE.md), E2E integrados | Implementado/verificado | SPA React consume API Spring Boot. |
| 2 | Diagramas de arquitectura y datos | [`ARCHITECTURE.md`](ARCHITECTURE.md), [`DATA_MODEL.md`](DATA_MODEL.md), diagramas Mermaid | Implementado/verificado | El informe incluye componentes, ER y despliegue. |
| 3 | Cuatro vistas funcionales | `frontend/src/pages/`, E2E 001–025, capturas | Implementado/verificado | Inicio, Registro, Listado y Detalle. |
| 4 | Framework y stack aprobado | Backend, Frontend, Compose, wrapper, contrato | Implementado/verificado | Java 21, Spring Boot, React/Vite/Bootstrap, MySQL, JPA, OpenAPI. |
| 5 | Diseño responsive | [`evidence/task004/responsive/`](evidence/task004/responsive/), capturas TASK-005 | Implementado/verificado | 360, 768 y 1440 px, sin overflow en rutas verificadas. |
| 6 | CRUD de dos entidades relacionadas | 235 comprobaciones MySQL, Newman, E2E | Implementado/verificado | Person y CreditApplication; relación 1:N. |
| 7 | Persistencia relacional | MySQL schema audit, prueba de reinicio y TASK-005 | Implementado/verificado | FK, unicidad, CHECK y persistencia tras reinicios. |
| 8 | 15 endpoints REST documentados | [`task004/openapi.json`](evidence/task004/openapi.json) y resumen | Implementado/verificado | Swagger UI/OpenAPI respondieron correctamente. |
| 9 | Respuestas exitosas y errores | Newman y MySQL | Implementado/verificado con limitación | 2xx, 400, 404, 409. Sin 401/403 de identidad por alcance. |
| 10 | Colección Postman con éxitos/errores | Colección del Backend y reportes Newman | Implementado/verificado | 22 requests/22 aserciones, cero fallos. |
| 11 | Pruebas automatizadas | Maven, Vitest, Playwright y QA | Implementado/verificado | 13 Maven (11 funcionales y 2 CORS), 26 Vitest y 25 escenarios E2E únicos; Chrome verificó CRUD AWS por túnel. |
| 12 | Evidencia y trazabilidad | [`evidence/README.md`](evidence/README.md) | Preparado | Evidencias ordenadas por categoría/tarea. |
| 13 | Autenticación/autorización (401/403) | [`QA_REPORT.md`](QA_REPORT.md), sondeos de seguridad | Desviación explícita | No implementadas por exclusión aprobada de alcance. CORS 403 no cuenta como autorización. |
| 14 | Despliegue Cloud | [`DEPLOYMENT.md`](DEPLOYMENT.md), `evidence/task005/`, `evidence/task005-fix001/` | Implementado/verificado | AWS EC2 existente; CRUD real verificado en Chrome por túnel SSH; persistencia revisada tras reinicio. |
| 15 | Conectividad y justificación económica | [`CLOUD_COSTS.md`](CLOUD_COSTS.md) | Verificado con limitación | Estimación bruta USD 20.43/mes. Billing muestra USD 0.00 estimado y “No data”; consumo real no medido y créditos promocionales informados por separado. Captura administrativa anonimizada no adjunta. |
| 16 | Repositorio Git y trazabilidad remota | [`GITHUB_PUBLICATION.md`](../GITHUB_PUBLICATION.md) | COMPLETED | Repositorio público; TASK-005-FIX-002 sincroniza esta revisión mediante push normal sobre `main`, sin force push. |
| 17 | Informe académico editable y PDF | [`delivery/INFORME_ACADEMICO.md`](delivery/INFORME_ACADEMICO.md), PDF homónimo | Preparado y revisado | Portada definitiva, paginación y sin enlace ni marcador YouTube. |
| 18 | Video hasta cinco minutos | [`delivery/VIDEO_SCRIPT.md`](delivery/VIDEO_SCRIPT.md), checklist | Pendiente | Requiere grabación y publicación manual por estudiante. |

## Rúbrica y riesgos de pérdida de puntos

| Criterio | Máximo | Evidencia | Estado verificable | Riesgo académico identificado |
|---|---:|---|---|---|
| Frontend | 20 | Cuatro vistas, 26 Vitest, capturas y responsive | Implementado/verificado | La evaluación final puede requerir observar una demostración. |
| Backend | 20 | 15 endpoints, 13 Maven, 235 checks MySQL, Newman | Implementado/verificado | Desviación 401/403 por ausencia deliberada de autenticación/autorización; el 403 CORS no cuenta como control de identidad. |
| Cloud | 20 | Servicios en EC2, túnel, loopback, persistencia y evidencia | Implementado/verificado | Docente no entra directamente; demostración por video. Los valores de consola se reportan según observación del 26-12-2026; no hay captura administrativa adjunta ni medición independiente de consumo/aplicación de créditos. |
| QA | 15 | 26 Vitest, 25 E2E, 22 Newman, 235 MySQL, responsive | Implementado/verificado | Los resultados corresponden a artefactos documentados y no a un nuevo ciclo ejecutado durante la compilación del informe. |
| Video | 15 | Guion y checklist | Pendiente | Modalidad individual; falta grabar y publicar. |
| Documentación | 10 | README, matrices, evidencia e informe PDF | Publicada/verificada | Corrección de PDF/documentación en FIX-003; video queda pendiente como entrega audiovisual. |

Los máximos suman 100, pero no se asigna puntaje obtenido ni nota final. Esta evaluación corresponde al docente.

## Desviación HTTP 401/403

El alcance aprobado excluye autenticación, autorización, gestión de identidad y Spring Security. La API no genera 401/403 por identidad o rol, y no se simularon respuestas para aparentar control de acceso. Sí se verificaron respuestas 400/404/409 para validación, recurso inexistente y conflictos. Un 403 CORS ante un origen no permitido es una política del navegador/origen y no equivale a autorización de usuario.

## AWS, créditos y soporte de la afirmación de costo

Los datos de consola registrados el 26 de diciembre de 2026 indican Free Plan activo, créditos iniciales/disponibles por USD 100.00, vencimientos de 26 de junio de 2027 (plan) y 26 de diciembre de 2027 (créditos), y una pantalla de diciembre con Estimated grand total USD 0.00 y “No data”. Consumo real y créditos aplicados permanecen sin validación independiente. La estimación de capacidad continua con precios públicos es aproximadamente USD 20.43/mes antes de cobertura, tráfico e impuestos. No se afirma que AWS sea gratis indefinidamente.

Capturas administrativas aún no recibidas: (1) pantalla del Free Plan y vencimiento, (2) saldo/expiración de créditos y (3) periodo diciembre de 2026 con “No data” y Estimated grand total. Si se entregan, deben anonimizar account ID, correo, método de pago, IDs de recursos, IP y datos personales. Ver [`CLOUD_COSTS.md`](CLOUD_COSTS.md) para tarifas y fuentes oficiales.

## Entregables y cierre

El informe en Markdown/PDF está preparado sin datos académicos provisionales y sin referencia a YouTube. Guion y checklist de grabación se mantienen como documentos independientes. TASK-006 sigue `IN PROGRESS` hasta grabar/publicar el video y verificar la entrega audiovisual. GitHub está publicado y sincronizado; el commit inicial de referencia es `80e401d7d145bc6571a6aaa68423b5d63275664a` y las correcciones finales se registran después sobre `main`. El bloqueo previo de autenticación ya no está vigente.
