# Plan de pruebas

## Enfoque

Verificar reglas en frontend y backend, manteniendo al backend como autoridad final. Usar exclusivamente datos ficticios. No inferir éxito hasta ejecutar las pruebas y registrar resultados.

## Automatización

- JUnit 5 y Mockito para pruebas unitarias de normalización, validadores y servicios.
- Pruebas de integración para API, persistencia MySQL y manejo de errores.
- Al menos cuatro pruebas unitarias o de integración, con casos positivos y negativos.
- Incluir concurrencia para RN-SOL-001 y persistencia de identificación única.
- Frontend: Vitest y React Testing Library para validaciones, contratos de API y flujos de vistas.
- Frontend: ESLint para análisis estático y Playwright/Chrome para escenarios E2E con API/MySQL reales.

## Casos mínimos

1. Crear solicitud válida: respuesta satisfactoria y estado `ACTIVE`.
2. Rechazar edad menor de 18, mayor de 120 y fecha futura.
3. Rechazar combinaciones inválidas de tipo/número de documento y duplicado de persona.
4. Normalizar espacios exteriores y validar nombres/apellidos permitidos.
5. Rechazar municipio que no pertenece al departamento.
6. Validar código postal ausente, válido e inválido.
7. Validar límites inferior/superior de ingresos, egresos, dependientes y monto.
8. Aceptar egresos superiores a ingresos sin evaluación económica.
9. Evitar dos solicitudes `ACTIVE` de una persona bajo concurrencia.
10. Verificar errores HTTP estructurados y mensajes en español.
11. Comprobar rechazo de eliminación de persona con solicitudes asociadas.
12. Comprobar las cuatro vistas y diseño responsivo con evidencias funcionales durante la tarea frontend.
13. Comprobar que catálogos y escrituras exponen/aceptan exclusivamente los 1.103 registros de tipo `Municipio`; probar los 18 códigos `Área no municipalizada` y el código `Isla` en la API.

## Postman

`backend/postman/credit-validation.postman_collection.json` incluye 22 peticiones con aserciones automáticas y datos ficticios. Newman las ejecutó contra MySQL real: 22 aserciones, cero fallos.

## Evidencia y estado

TASK-002-FIX-002 ejecutó la suite Maven (11 pruebas, cero fallos), 235 comprobaciones HTTP/concurrencia contra MySQL, 2 comprobaciones de persistencia después del reinicio y 22 aserciones Newman; todo pasó. El alcance DIVIPOLA está documentado en [`DIVIPOLA_REVIEW.md`](DIVIPOLA_REVIEW.md) y la matriz ejecutada en [`TEST_COVERAGE.md`](TEST_COVERAGE.md). La suite JPA usa H2 para restricciones; catálogo, concurrencia, migración y esquema se verificaron además contra MySQL real. En TASK-001 no se ejecutaron pruebas de software porque aún no había implementación.

TASK-003 ejecutó `npm test -- --reporter=dot` (26 pruebas aprobadas en 3 archivos), `npm run build` (éxito) y `npm audit --omit=optional` (cero vulnerabilidades). Además se verificó el proxy Vite contra la API conectada a MySQL para catálogos, altas y lecturas con datos ficticios. Las capturas responsivas están en [`evidence/task003/`](evidence/task003/).

## Regresión TASK-004

- Java 21 + Maven Wrapper: `./mvnw verify`, 11 pruebas, cero fallos/errores; salida en `evidence/task004/maven-verify.log`.
- Frontend: `npm ci`, Vitest 26/26, ESLint, build Vite y auditoría completa `npm audit`; salida final en `evidence/task004/frontend-regression.log` y `npm-ci.log`.
- MySQL 8.4.13 real: `verify_mysql_api.py` aprobó 235 checks; `--verify-restart` aprobó dos; esquema/índices y DIVIPOLA auditados.
- Newman: 22 requests/22 aserciones, cero fallos.
- Playwright real: E2E-001..024 y E2E-025 después de reiniciar Backend. Responsividad 360/768/1440, overflow, navegación, errores y diálogo.
- Evidencias JSON, SQL, capturas y comandos: [`evidence/README.md`](evidence/README.md) y [`QA_REPORT.md`](QA_REPORT.md).

## Verificación del despliegue TASK-005

- Ejecutar Maven con Java 21, `npm ci`, Vitest y build antes de transferir artefactos.
- En EC2, verificar servicios Java/systemd, Nginx, Docker Compose/MySQL, binds loopback y capacidad RAM/disco/swap.
- Abrir el túnel SSH local y ejecutar Newman (22 requests/22 aserciones) contra la API AWS.
- Chrome verifica las cuatro rutas/vistas, el fallback de React Router y el layout 360/1440 px.
- Crear datos sintéticos, reiniciar el contenedor MySQL y `credit-validation.service`, volver a leer Person y CreditApplication y eliminarlos.
- Confirmar que 80/3306/8080 no aceptan conexión pública y que las tablas quedan sin datos de prueba.

La ejecución y su evidencia por archivo están en [`evidence/task005/README.md`](evidence/task005/README.md).
