# Índice de evidencia — TASK-004

**Fecha real de generación:** 2026-12-26 (zona America/Bogota). Todas las personas/datos financieros son sintéticos. Los artefactos proceden de ejecuciones reales documentadas en [QA_REPORT.md](../../QA_REPORT.md).

| Archivo | Descripción / requisito relacionado | Resultado | Reproducción |
|---|---|---|---|
| [`maven-verify.log`](maven-verify.log) | Regresión Java 21/JUnit y build Maven. | 11 pruebas; 0 fallos/errores. | `JAVA_HOME=<JDK21> ./mvnw verify` desde `backend/`. |
| [`npm-ci.log`](npm-ci.log) | Instalación reproducible desde el lockfile. | 228 paquetes instalados; 0 vulnerabilidades reportadas durante instalación. | `npm ci` desde `frontend/`. |
| [`frontend-regression.log`](frontend-regression.log) | Vitest, ESLint, build de producción y audit completo. | Vitest 26/26; lint/build pasan; `npm audit` 0 vulnerabilidades. | `npm test -- --reporter=dot && npm run lint && npm run build && npm audit`. |
| [`mysql-api-regression.log`](mysql-api-regression.log) | 15 operaciones REST, validaciones, concurrencia y CRUD en MySQL real. | 235 checks aprobados. | `python3 scripts/verify_mysql_api.py` con Backend conectado al esquema aislado. |
| [`mysql-restart.log`](mysql-restart.log) | Persistencia de Person y CreditApplication al reiniciar Backend. | 2 checks aprobados. | Detener/reiniciar Backend y `python3 scripts/verify_mysql_api.py --verify-restart`. |
| [`mysql-schema-audit.txt`](mysql-schema-audit.txt) | PK, FK, UNIQUE, CHECK, índices y conteo/división DIVIPOLA del esquema QA. | 33 departamentos; 1.122 fuentes, 1.103 Municipio; cero huérfanos/malformados. | `mysql_schema_audit.sql` en `cv_task004_e2e_final`. |
| [`newman-task004.json`](newman-task004.json) | Colección REST con aserciones GET/POST/PUT/DELETE, éxito y errores. | 22 requests, 22 assertions, 0 fallos. | `newman run backend/postman/credit-validation.postman_collection.json --reporters cli,json`. |
| [`e2e-regression.json`](e2e-regression.json) | Playwright Chrome: E2E-001..024, CRUD, errores, borrados, responsive. | 1 escenario agregado aprobado, 0 inesperados/flaky. | `npx playwright test --grep-invert E2E-025 --reporter=json`. |
| [`e2e-persistence-after-restart.json`](e2e-persistence-after-restart.json) | E2E-025 tras reinicio real del Backend sobre el mismo MySQL. | 1 escenario aprobado. | `E2E_PERSISTENCE_AFTER_RESTART=true npx playwright test tests/e2e/persistence.spec.js --reporter=json`. |
| [`openapi.json`](openapi.json) | Contrato real servido en `/v3/api-docs`. | HTTP 200; 15 operaciones. | `curl -fsS http://localhost:8080/v3/api-docs`. |
| [`openapi-summary.json`](openapi-summary.json) | Resumen de rutas/métodos del contrato. | 15 operaciones contadas desde OpenAPI capturado. | Parsear `openapi.json` agrupando GET/POST/PUT/DELETE. |
| [`security-probes.json`](security-probes.json) | CORS, SQL/XSS sintético, formato de error y autenticación fuera de alcance. | 400 estructurado sin stack; localhost permitido; origen no aprobado obtiene CORS 403. | Sondeo Python estándar, ver comandos y alcance en [QA_REPORT.md](../../QA_REPORT.md). |
| [`network-bindings.txt`](network-bindings.txt) | Bind efectivo de Backend, MySQL y prueba del proxy Vite predeterminado. | Backend/MySQL en loopback; volumen QA intacto; Vite obtiene catálogo 33/Bogotá. | `ss -lntp`, `docker port` y `curl /api/catalogs/departments` a Vite sin override. |
| [`architecture.mmd`](architecture.mmd) | Fuente Mermaid del diagrama de componentes. | Coincide con `ARCHITECTURE.md` y Spring/React real. | Mermaid CLI/renderer; diagrama documentado también en Markdown. |
| [`data-model.mmd`](data-model.mmd) | Fuente Mermaid ER de Person, CreditApplication y catálogos territoriales. | Refleja entidades, FKs y unicidad implementadas. | Mermaid CLI/renderer; diagrama documentado también en Markdown. |

## Capturas responsive

Generadas por el navegador durante E2E-001..024. Las imágenes 360/768 px representan las vistas principales, detalles personales/solicitud y estados de validación en formularios.

| Archivo | Viewport y contenido | Resultado |
|---|---|---|
| [`responsive/home-360px.png`](responsive/home-360px.png) | Inicio, 360 px. | Sin overflow. |
| [`responsive/home-768px.png`](responsive/home-768px.png) | Inicio, 768 px. | Sin overflow. |
| [`responsive/register-360px.png`](responsive/register-360px.png) | Registro, 360 px. | Sin overflow. |
| [`responsive/register-768px.png`](responsive/register-768px.png) | Registro, 768 px. | Sin overflow. |
| [`responsive/records-360px.png`](responsive/records-360px.png) | Listado, 360 px. | Sin overflow. |
| [`responsive/records-768px.png`](responsive/records-768px.png) | Listado, 768 px. | Sin overflow. |
| [`responsive/person-detail-360px.png`](responsive/person-detail-360px.png) | Detalle de persona, 360 px. | Sin overflow. |
| [`responsive/person-detail-768px.png`](responsive/person-detail-768px.png) | Detalle de persona, 768 px. | Sin overflow. |
| [`responsive/application-detail-360px.png`](responsive/application-detail-360px.png) | Detalle de solicitud, 360 px. | Sin overflow. |
| [`responsive/application-detail-768px.png`](responsive/application-detail-768px.png) | Detalle de solicitud, 768 px. | Sin overflow. |
| [`responsive/person-validation-360px.png`](responsive/person-validation-360px.png) | Errores de formulario de persona, 360 px. | Mensaje visible y sin overflow. |
| [`responsive/person-validation-768px.png`](responsive/person-validation-768px.png) | Errores de formulario de persona, 768 px. | Mensaje visible y sin overflow. |
| [`responsive/application-validation-360px.png`](responsive/application-validation-360px.png) | Errores financieros, 360 px. | Mensaje visible y sin overflow. |
| [`responsive/application-validation-768px.png`](responsive/application-validation-768px.png) | Errores financieros, 768 px. | Mensaje visible y sin overflow. |

A 1440 px, y a 390 px, se reutilizan las capturas previas de [`../task003/README.md`](../task003/README.md); Playwright midió también la ausencia de overflow a 1440 px. El diálogo se abrió/canceló y se verificó sin overflow en los tres anchos.
