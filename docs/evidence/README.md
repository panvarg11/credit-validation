# Índice de evidencias

Evidencias de ejecuciones reales entre TASK-002 y TASK-005-FIX-001. Las pruebas usaron datos ficticios. Los índices por tarea registran fecha, alcance y reproducción. Los archivos publicados fueron revisados para quitar identificadores de infraestructura que no son necesarios; las capturas de aplicación muestran datos sintéticos.

## Evidencia representativa por categoría

| Categoría | Evidencia principal | Qué demuestra |
|---|---|---|
| Arquitectura | [`task004/architecture.mmd`](task004/architecture.mmd), [`../ARCHITECTURE.md`](../ARCHITECTURE.md) | Componentes y flujo cliente/API/persistencia. |
| Modelo entidad-relación | [`task004/data-model.mmd`](task004/data-model.mmd), [`../DATA_MODEL.md`](../DATA_MODEL.md) | Person, CreditApplication, catálogos y restricciones. |
| Backend y MySQL | [`task004/mysql-api-regression.log`](task004/mysql-api-regression.log), [`task004/mysql-schema-audit.txt`](task004/mysql-schema-audit.txt) | 235 checks API/concurrencia; esquema, índices y catálogo. |
| Swagger/OpenAPI | [`task004/openapi-summary.json`](task004/openapi-summary.json), [`task004/openapi.json`](task004/openapi.json) | 15 operaciones publicadas. |
| Maven | [`task004/maven-verify.log`](task004/maven-verify.log), [`task005/maven-verify.log`](task005/maven-verify.log) | 11 pruebas; ejecución QA y regresión antes del despliegue. |
| Vitest | [`task004/frontend-regression.log`](task004/frontend-regression.log), [`task005/frontend-tests.log`](task005/frontend-tests.log) | 26 pruebas; lint/build se reportan por separado. |
| Newman/Postman | [`task004/newman-task004.json`](task004/newman-task004.json), [`task005/newman-aws.log`](task005/newman-aws.log) | 22 requests y 22 aserciones aprobadas localmente y en AWS. |
| Playwright/E2E | [`task004/e2e-regression.json`](task004/e2e-regression.json), [`task004/e2e-persistence-after-restart.json`](task004/e2e-persistence-after-restart.json) | E2E-001..024 y E2E-025 tras reinicio: 25 escenarios totales. |
| Frontend | [`task003/README.md`](task003/README.md), [`task003/home-desktop.png`](task003/home-desktop.png), [`task003/register-mobile.png`](task003/register-mobile.png) | Cuatro vistas funcionales en navegadores/tamaños representativos. |
| Responsive | [`task004/responsive/`](task004/responsive/), [`task005/register-360px.png`](task005/register-360px.png), [`task005/home-1440px.png`](task005/home-1440px.png) | 360, 768 y 1440 px, sin overflow horizontal en escenarios probados. |
| AWS y persistencia | [`task005/README.md`](task005/README.md), [`task005/ec2-component-verification.txt`](task005/ec2-component-verification.txt), [`task005/persistence-after-restart.json`](task005/persistence-after-restart.json) | Servicios, loopback, API y lectura tras reinicios. |
| CORS y CRUD AWS desde Chrome | [`task005-fix001/README.md`](task005-fix001/README.md), [`task005-fix001/browser-cors-smoke.json`](task005-fix001/browser-cors-smoke.json) | Causa y resolución 403 CORS, origen rechazado, operaciones de escritura reales, persistencia tras reinicio y puertos restringidos. |
| Seguridad | [`task004/security-probes.json`](task004/security-probes.json), [`task004/network-bindings.txt`](task004/network-bindings.txt), [`task005/public-port-check.txt`](task005/public-port-check.txt) | Sondeos sintéticos, bind de servicios y puertos no accesibles públicamente. |
| Costos | [`../CLOUD_COSTS.md`](../CLOUD_COSTS.md) | Valores reportados por usuario separados de consumo observado y estimación indicativa. Las capturas administrativas de Billing siguen pendientes. |

## Índices de ejecución

- [TASK-002: backend, persistencia, DIVIPOLA y Newman](task002_mysql_api.log)
- [TASK-003: capturas funcionales](task003/README.md)
- [TASK-004: auditoría integral QA](task004/README.md)
- [TASK-005: despliegue AWS](task005/README.md)
- [TASK-005-FIX-001: corrección CORS y smoke de Chrome AWS](task005-fix001/README.md)
- [TASK-006-FIX-001: verificaciones locales previas a Git](task006/LOCAL_VERIFICATION.md)
- [TASK-006-FIX-001: estado de publicación GitHub](task006/GITHUB_PUBLICATION.md)

## Conteos consolidados

- Maven: 13 pruebas aprobadas en la verificación actual (11 funcionales previas y 2 de CORS); los logs históricos de TASK-004/005 conservan su resultado original de 11.
- Vitest: 26 pruebas aprobadas en tres archivos.
- MySQL: 235 comprobaciones HTTP, reglas, integridad y concurrencia; la evidencia independiente posterior al reinicio es adicional y se describe como 2 checks, no se agrega a las 235.
- Newman: 22 requests y 22 aserciones aprobadas.
- Playwright: E2E-001..024 y E2E-025 después del reinicio: 25 escenarios únicos.
- Responsive: viewports de 360, 768 y 1440 px.

No se suman distintas ejecuciones de la misma suite como casos de prueba diferentes.

## Evidencia administrativa pendiente

El usuario puede compartir capturas anonimizadas de: (1) AWS Billing con Free Plan y fechas, (2) créditos disponibles/expiración, y (3) el periodo diciembre de 2026 que muestre Estimated grand total USD 0.00 y “No data”. No incluir correo, ID de cuenta, método de pago, IPs, nombres de recursos ni datos personales. Estas capturas no se fabrican ni se sustituyen por los apuntes del usuario.
