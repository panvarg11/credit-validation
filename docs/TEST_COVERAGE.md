# Auditoría de cobertura TASK-002

## Ejecuciones

- `./mvnw verify` con Java 21: 11 pruebas JUnit, 0 fallos y 0 errores.
- Verificación automatizada HTTP y de concurrencia contra MySQL 8.4.13 aislado: 235 comprobaciones aprobadas.
- Reinicio del Backend contra el mismo MySQL: Persona y CreditApplication persistieron (2 comprobaciones aprobadas).
- Newman: 22 peticiones y 22 aserciones, 0 fallos.
- Auditoría SQL: 33 departamentos, 1.122 filas DIVIPOLA persistidas (1.103 Municipio, 18 Área no municipalizada, una Isla), cero huérfanos y cero códigos malformados.

## Matriz

| Regla o escenario | Cobertura ejecutada |
|---|---|
| RN-REQ-001 | Casos HTTP de ausencia para cada propiedad obligatoria de Person y CreditApplication; postalCode omitido/blank permitido. |
| RN-AGE-001 / RN-AGE-002 | Fechas de 17, 18, 120, 121 y futura, zona `America/Bogota`; JUnit determinista y API MySQL. |
| RN-ID-001 | Duplicidad concurrente de tipo/número; índice único compuesto auditado. |
| RN-ID-002 / RN-ID-003 | CC/CE/PPT/PAS válidos e inválidos, ceros iniciales, passport uppercase, TI y no alfanumérico rechazados. |
| RN-NOM-001 / RN-APE-001 | Límites de longitud, Unicode admitido, espacios, números, emoji y controles. |
| RN-DIR-001 | Límites de longitud y caracteres incompatibles. |
| RN-DEP-001 / RN-CIU-001 / RN-CIU-002 | 33 departamentos, 1.103 Municipios expuestos, integridad de prefijos y pertenencia, Bogotá incluida. Los 19 códigos no clasificados Municipio se intentan por POST y PUT directo; los 38 intentos reciben 400. |
| RN-CIV-001 | Seis estados civiles aceptados y catálogo con etiquetas en español. |
| RN-POS-001 | Nulo/omitido, seis dígitos válidos y tamaños/caracteres inválidos. |
| RN-ING-001 / RN-EGR-001 | Límites, negativos, más de dos decimales; egresos superiores a ingresos aceptados. |
| RN-CAR-001 | Valores 0 y 50 válidos; -1 y 51 inválidos. |
| RN-CRE-001 | Límites válidos e inválidos y escala superior a dos decimales. |
| RN-SOL-001 | 12 POST concurrentes: una respuesta 201 y once 409; unicidad `active_person_id` auditada contra MySQL. |
| RN-SOL-002 | Creación `ACTIVE`; personId y status son inmutables en PUT. |
| CRUD y relaciones | CRUD de Person y CreditApplication, eliminación masiva, conservación de personas y rechazo de borrar persona asociada. |
| Concurrencia / rollback | Identificación única concurrente, solicitud activa concurrente y carrera de FK entre POST aplicación y DELETE persona. |
| Persistencia | Persona y solicitud legibles después de reiniciar Backend contra el mismo MySQL. |
| Errores / OpenAPI | 15 operaciones OpenAPI; respuestas 2xx/400/404/409 y cuerpo JSON estructurado. |
| Newman | 22 peticiones y aserciones; incluye exclusión de Isla `88001` y presencia de Municipio `88564`. |

Archivos reproducibles: [`evidence/task002_mysql_api.log`](evidence/task002_mysql_api.log), [`evidence/task002_mysql_restart.log`](evidence/task002_mysql_restart.log), [`evidence/task002_mysql_schema.txt`](evidence/task002_mysql_schema.txt), [`evidence/task002_mysql_divipola_migration.log`](evidence/task002_mysql_divipola_migration.log), [`evidence/task002_postman_mysql.json`](evidence/task002_postman_mysql.json). La ejecución Maven se registra en `PROGRESS.md` y su reporte Surefire bajo `backend/target/surefire-reports/`.

## TASK-003 — Frontend

Ejecución final: `npm test -- --reporter=dot`, 26 pruebas aprobadas en 3 archivos; `npm run build`, éxito; `npm audit --omit=optional`, cero vulnerabilidades reportadas.

| Área | Cobertura Frontend |
|---|---|
| Servicio API | URLs, serialización JSON, respuestas sin cuerpo, errores HTTP estructurados y fallo de conectividad. |
| Validación | Campos requeridos, nombres Unicode y caracteres permitidos, identificaciones CC/CE/PPT/PAS, fecha en zona Bogotá y límites de edad, dirección, postal y límites monetarios/dependientes; egresos superiores a ingresos aceptados. |
| Inicio | Lectura dinámica de contadores desde listados y manejo de error. |
| Registro | Crear persona, crear solicitud con persona nueva o existente, mantener identidad de persona existente sin cambios, mostrar conflictos y prevenir envíos repetidos. |
| Listado/detalle | Listar entidades, cargar detalle y mantener identidad, persona asociada y estado de solicitud inmutables en formularios de actualización. |
| Responsividad | Capturas reales en viewports desktop y móvil para inicio, registro y listado; detalle de persona y solicitud en ambos tamaños cuando aplica. |

Evidencia visual: [`evidence/task003/README.md`](evidence/task003/README.md). Las verificaciones funcionales con Backend/MySQL y las pruebas automatizadas tienen alcances distintos; las pruebas de componente no sustituyen las verificaciones TASK-002 contra MySQL real.

## TASK-004 — Auditoría integral y regresión

Ejecución final: `docs/evidence/task004/`, fecha 2026-12-26.

| Área | Cobertura comprobada | Resultado |
|---|---|---|
| Backend unitario | Maven Wrapper/JUnit sobre JDK 21; validadores, servicio y constraint JPA. | 11 pruebas, 0 fallos, 0 errores. |
| Contrato y endpoints | OpenAPI y endpoints de catálogo, Person, CreditApplication, borrado masivo y errores. | 15 operaciones OpenAPI; HTTP/MySQL 235 checks aprobados. |
| RN-REQ a RN-SOL | Casos obligatorios/opcionales, edad, documento, nombres, residencia, catálogo, estados civiles, postal, límites financieros, concurrente e inmutabilidades. | Regresión real conservó resultados TASK-002; 235 checks, sin fallos. |
| Integridad MySQL | PK/FK, índices, identificación única, unicidad `active_person_id`, CHECK, catálogo DIVIPOLA y concurrencia. | Esquema auditado; 33 departamentos, 1.122 fuente, 1.103 Municipio, 18 áreas y una Isla; cero huérfanos/códigos malformados. |
| Persistencia | Backend detenido/reiniciado sobre el mismo esquema; lecturas Person y CreditApplication. | 2 checks Python aprobados y E2E-025 aprobado. |
| Frontend unitario | Vitest + React Testing Library, servicios Fetch, validaciones y páginas. | 26/26, 3 archivos. |
| Análisis estático y build | ESLint configurado; npm lockfile reproducible; Vite production build. | `npm ci`, lint y build completados. `npm audit` reportó cero vulnerabilidades. |
| Newman | 22 requests y scripts de aserción, GET/POST/PUT/DELETE, éxito, 400, 404, 409. | 22/22 aserciones, cero fallos. Reporte JSON guardado. |
| E2E registro/CRUD | E2E-001..023: inicio dinámico, alta, duplicidad, dos modalidades de solicitud, duplicidad activa, listados/detalle/edición, campos inmutables, validaciones, catálogos, borrados, cancelación/confirmación masiva y estados vacíos. | Passed contra navegador + Backend + MySQL reales. Los pasos se encuentran en el JSON Playwright. |
| E2E conectividad/persistencia | E2E-024 falla de red; E2E-025 lectura después de reiniciar Backend. | Passed. La ruta abortada se usa solo para representar indisponibilidad de red. |
| Responsividad | 360, 768 y 1440 px para rutas/vistas y diálogo; estados de error personales/financieros; medición de `scrollWidth`. | Passed, sin overflow horizontal. 14 capturas nuevas 360/768. Capturas previas cubren 1440 y 390 px. |
| Seguridad | Inyección SQL/XSS, errores, CORS, bindings de red, almacenamiento web, unsafe HTML sinks, secretos y persistencia. | SQL/XSS sintético recibió 400 estructurado; no stack trace; CORS permitió localhost y rechazó origen externo; servicios limitados a loopback; no storage ni sinks; no credentials Cloud. |

Reportes reproducibles: [`evidence/task004/maven-verify.log`](evidence/task004/maven-verify.log), [`frontend-regression.log`](evidence/task004/frontend-regression.log), [`mysql-api-regression.log`](evidence/task004/mysql-api-regression.log), [`newman-task004.json`](evidence/task004/newman-task004.json), [`e2e-regression.json`](evidence/task004/e2e-regression.json), [`e2e-persistence-after-restart.json`](evidence/task004/e2e-persistence-after-restart.json), [`mysql-schema-audit.txt`](evidence/task004/mysql-schema-audit.txt), [`security-probes.json`](evidence/task004/security-probes.json).

## TASK-005 — despliegue AWS

La regresión Maven 11/11, Vitest 26/26 y build de producción pasaron antes de transferir. En la EC2 real, Newman registró 22 requests/22 aserciones sin fallos; Chrome comprobó Inicio, Registro, Registros, detalle de persona y detalle de solicitud, sin errores JavaScript ni overflow a 360/1440 px. Tras reiniciar el contenedor MySQL persistente y el servicio Spring, persona y solicitud respondieron HTTP 200; ambos datos sintéticos se limpiaron. La comprobación final encontró cero filas de prueba, los tres servicios activos y listeners restringidos a loopback. Ver matriz por artefacto y reproducción en [`evidence/task005/README.md`](evidence/task005/README.md).
