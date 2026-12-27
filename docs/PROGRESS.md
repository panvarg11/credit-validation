# Progreso

## TASK-001 — Project Foundation

**Estado: completada.** Se verificó la existencia de `AGENTS.md`, `README.md`, los nueve documentos requeridos bajo `docs/` y `.gitignore` después de generarlos. La tarea fue documental: no se implementó backend/frontend, no se instalaron dependencias y no se ejecutaron pruebas de software.

### Bloqueos y pendientes

- No se encontraron bloqueos para completar la fundación documental.
- En TASK-001 se anotaron decisiones abiertas; TASK-002 actualizó su estado según el alcance definitivo. Ver [DECISION_LOG.md](DECISION_LOG.md).
- La versión de DIVIPOLA y la estrategia de concurrencia se concretaron en TASK-002.

### Próximo paso

Completar las tareas de backend, frontend e integración según [ROADMAP.md](ROADMAP.md).

## TASK-002 — Backend Implementation

**Estado: COMPLETED.** Backend en `backend/` con Java 21/Spring Boot, CRUD de personas y solicitudes, validación y normalización, OpenAPI, catálogo DIVIPOLA empaquetado, Docker Compose, Maven Wrapper y colección Postman. TASK-002-FIX-002 completó la clasificación del catálogo y toda la verificación solicitada; el Frontend y los entregables restantes del producto siguen perteneciendo a fases posteriores.

- `./mvnw verify`: última ejecución 11 pruebas, 0 fallos, 0 errores. Incluye límites de edad deterministas, normalización/formatos, traducción Mockito de conflictos y restricciones JPA.
- Smoke test con perfil H2: OpenAPI 200; departamentos 200 (33 registros); municipios de Bogotá 200; flujo CRUD de persona/solicitud, duplicidad activa 409, eliminación referencial 409, borrado individual/masivo y recreación: completado.
- TASK-002-FIX-001 completó la verificación con MySQL real; el detalle está debajo.

## TASK-002-FIX-001 — Backend Verification

**Estado: completada; supersedida por TASK-002-FIX-002.** Se usó Docker vía `sg docker` porque el proceso de esta sesión no heredó el grupo `docker`. Se levantó MySQL 8.4.13 en proyecto Compose y volumen de prueba aislados; no se eliminaron volúmenes preexistentes.

- Backend compilado/ejecutado con Java 21 y Maven Wrapper, conectado al esquema de prueba MySQL.
- 15 operaciones REST enumeradas por OpenAPI y verificadas.
- 191 comprobaciones HTTP y de concurrencia pasaron. Incluyen campos obligatorios, CRUD, límites de validación, errores HTTP, duplicidad de identificación, solicitudes activas concurrentes, carrera FK y borrado masivo.
- Revisión de esquema confirmó cuatro tablas, PK, FK, unicidad compuesta documento, unicidad `active_person_id`, índices, 33 departamentos, 1.122 registros DIVIPOLA, cero huérfanos/códigos malformados y Bogotá.
- Tras reiniciar el Backend, Person y CreditApplication siguieron consultables.
- Newman ejecutó en esa revisión 21 requests y 21 aserciones, con cero fallos. La colección final tiene 22 y se volvió a ejecutar en FIX-002.
- La suite Maven registró 11 pruebas JUnit, 0 fallos y 0 errores; incluye CHECK JPA que impide solicitudes activas sin `active_person_id`.
- Inserción SQL inválida de solicitud `ACTIVE` con `active_person_id=NULL` fue rechazada por MySQL (CHECK 3819) y dejó intacto el conteo.
- Evidencia reproducible en [`evidence/`](evidence/).
- La anterior duda de alcance sobre las 19 filas queda resuelta en FIX-002 por decisión aprobada; ver [`DIVIPOLA_REVIEW.md`](DIVIPOLA_REVIEW.md).

## TASK-002-FIX-002 — DIVIPOLA Catalog Finalization

**Estado: completada. TASK-002 queda oficialmente COMPLETED.** Se conserva el XLSX original DANE de octubre de 2026 y la clasificación de las 1.122 filas de fuente en persistencia. Los endpoints exponen exclusivamente los 1.103 registros `Municipio`; se conservan los 33 departamentos, incluida Bogotá D.C. Las 18 áreas no municipalizadas y la isla se excluyen deliberadamente del alcance académico, en catálogos y validaciones POST/PUT.

- Suite Maven con Java 21/Maven Wrapper: 11 pruebas, 0 fallos y 0 errores.
- MySQL 8.4.13 aislado: 235 comprobaciones HTTP/concurrencia. Los 19 códigos excluidos fueron rechazados en POST y PUT (38 solicitudes directas).
- Auditoría de MySQL: 33 departamentos; 1.122 filas persistidas (1.103 Municipio, 18 áreas, una isla); Bogotá incluida; cero huérfanos y cero códigos malformados.
- Persistencia después de detener y reiniciar Backend: 2 comprobaciones aprobadas.
- Newman: 22 peticiones y 22 aserciones, cero fallos.
- Evidencias y auditoría: [`TEST_COVERAGE.md`](TEST_COVERAGE.md), [`DIVIPOLA_REVIEW.md`](DIVIPOLA_REVIEW.md) y [`evidence/`](evidence/).
- Sin bloqueos pendientes para TASK-002. En TASK-003 se completó el Frontend; siguen pendientes despliegue Cloud y demás entregables académicos indicados en `ACA_REQUIREMENTS.md`.

## TASK-003 — Frontend Implementation

**Estado: COMPLETED.** Se implementó el cliente React/Vite/Bootstrap en `frontend/` con rutas para inicio, registro, listado y detalle/edición/eliminación. Se inspeccionaron DTOs, controladores y OpenAPI antes de integrar; el cliente usa los contratos reales sin exponer entidades.

- `npm test -- --reporter=dot`: 26 pruebas aprobadas en 3 archivos.
- `npm run build`: compilación de producción completada.
- `npm audit --omit=optional`: cero vulnerabilidades reportadas.
- Verificación funcional contra el Backend conectado a MySQL aislado mediante Vite: 33 departamentos y municipios de Bogotá cargaron desde la API; se verificaron alta/lectura/borrado de datos ficticios y las rutas de detalle.
- Evidencia visual de escritorio y móvil: [`evidence/task003/`](evidence/task003/); lista de capturas y dimensiones en [`evidence/task003/README.md`](evidence/task003/README.md).
- No se encontraron bloqueos para TASK-003. Integración de entrega, despliegue Cloud, informe PDF y video siguen en fases posteriores.

## TASK-004 — Quality Assurance and Academic Compliance

**Estado: COMPLETED.** Auditoría integral terminada antes de Cloud. Se reutilizaron las suites y evidencias existentes; se añadieron ESLint, Playwright E2E, matriz académica formal, capturas adicionales y reportes reproducibles. No se implementó autenticación ni se desplegó Cloud.

- Maven Wrapper con JDK 21: 11 pruebas, 0 fallos, 0 errores (`evidence/task004/maven-verify.log`).
- `npm ci` exitoso. Vitest 26/26 en 3 archivos, ESLint sin errores, build Vite exitoso, `npm audit`: 0 vulnerabilidades (`npm-ci.log`, `frontend-regression.log`).
- MySQL 8.4.13 aislado: 235 verificaciones HTTP, reglas, concurrencia, integridad/catálogo; 2 de persistencia tras reinicio (`mysql-api-regression.log`, `mysql-restart.log`, `mysql-schema-audit.txt`). No se borraron volúmenes.
- Newman: 22 requests, 22 aserciones, 0 fallos (`newman-task004.json`).
- Playwright/Chrome real con servicios integrados: E2E-001..024 aprobados; E2E-025 volvió a consultar la persona después del reinicio de Backend. (`e2e-regression.json`, `e2e-persistence-after-restart.json`).
- Vistas, errores, confirmación, navegación y overflow verificados a 360, 768 y 1440 px. Catorce capturas nuevas de 360/768; se reutilizan capturas existentes de 1440/390 px.
- CORS permitido/rechazado verificado; sondeos de SQL/XSS reciben 400 estructurado y no exponen stack trace. No se detectaron browser storage ni sinks HTML inseguros.
- La auditoría halló binds de escucha abiertos a todas las interfaces; se corrigieron Backend/MySQL a loopback local y se verificó con `ss`/`docker port` sin eliminar el volumen. El proxy Vite con destino predeterminado obtuvo los 33 departamentos/Bogotá. Ver [`evidence/task004/network-bindings.txt`](evidence/task004/network-bindings.txt).
- Se corrigieron observaciones Low de lint (imports sin uso, escapes innecesarios y `Error.cause`). Defectos críticos/altos abiertos: cero.
- Limitaciones deliberadas y aún pendientes: autenticación/autorización/401-403 fuera de alcance; proveedor y despliegue Cloud, conectividad/costos, trazabilidad Git mediante commits, PDF y video permanecen para tareas posteriores.
- Matriz académica y riesgos: [`ACA_REQUIREMENTS.md`](ACA_REQUIREMENTS.md); informe técnico: [`QA_REPORT.md`](QA_REPORT.md); índice reproducible: [`evidence/README.md`](evidence/README.md).

**Bloqueos TASK-004:** ninguno. El JDK predeterminado de la máquina era 17, incompatible con el target; se ejecutó la regresión con JDK 21 localizado en `/tmp` y no se cambió el JDK del sistema.

## TASK-005 — AWS Cloud Deployment

**Estado: COMPLETED.** Se desplegaron Frontend React, Backend Spring Boot y MySQL 8.4 en una instancia EC2 existente de AWS (`us-east-1`; el identificador se omite en archivos publicables). Nginx, Spring Boot y MySQL están limitados a loopback; la demostración accede por túnel SSH. No se crearon recursos adicionales de AWS, no se copiaron claves privadas y no se versionaron credenciales.

- Se aplicaron actualizaciones disponibles de Ubuntu 24.04 sin upgrade mayor ni reinicio de la instancia. Se instalaron Java 21, Nginx, Docker Engine y Compose oficial; se agregó swap persistente de 1 GiB.
- Backend corre con `credit-validation` de sistema, heap máximo 512 MiB y memoria máxima systemd 900 MiB. MySQL tiene 512 MiB y buffer pool 256 MiB. El volumen Docker persistente se llama `credit-validation-mysql-data`.
- `./mvnw verify`: 11 pruebas, 0 fallos; `npm ci`; Vitest 26/26; build Vite exitoso.
- En AWS, Newman: 22 requests y 22 aserciones; navegador Chrome: rutas inicio, registro, listado, detalle persona y detalle solicitud; 0 errores JavaScript y sin overflow a 360/1440 px.
- Al reiniciar el contenedor MySQL y `credit-validation.service`, persona y solicitud sintéticas respondieron HTTP 200; ambas se eliminaron. Auditoría SQL final: 0 personas y 0 solicitudes de prueba.
- `ss` comprobó Nginx `127.0.0.1:80`, Backend `[::ffff:127.0.0.1]:8080` y MySQL `127.0.0.1:3306`; desde el cliente, los tres puertos públicos quedaron bloqueados.
- Evidencias y reproducción: [`evidence/task005/README.md`](evidence/task005/README.md). Costos públicos indicativos documentados; el saldo privado de AWS no se consultó desde esta sesión.

**Pendiente posterior a TASK-005:** video de sustentación, fase 8 de la hoja de ruta. El informe PDF se regeneró con la corrección de despliegue. Antes de prolongar la instancia, revisar saldo y consumo en AWS Billing.

## TASK-005-FIX-001 — AWS CORS Correction

**Estado: completada.** Se reprodujo el 403 `Invalid CORS request` del preflight a `/api/people`. Spring no tenía origen de despliegue configurado y usaba `http://localhost:5173`; Nginx reemplazaba Host con `$host` y perdía el puerto del túnel; Spring tampoco aplicaba estrategia de encabezados reenviados. La combinación hacía que el origen del navegador por el túnel no coincidiera.

- Nginx conserva Host con puerto y envía `X-Forwarded-Host`/`X-Forwarded-Proto`; Spring usa `server.forward-headers-strategy: framework`.
- Producción autoriza solo `http://127.0.0.1:18080`; un origen externo sigue recibiendo 403. No hubo wildcard ni cambios de red.
- Preflight antes/después: 403/200. Chrome real aprobó vistas, catálogos, validación de edad, alta/consulta/edición/borrado, rechazo de duplicidad activa y Swagger. Limpieza: aprobada.
- Maven 13/13; Vitest 26/26; ESLint y build aprobados. Persistencia MySQL tras reiniciar MySQL y Spring: aprobada; registros sintéticos eliminados.
- Nginx, Backend y MySQL continúan enlazados a loopback. Puertos de aplicación 80/3306/8080 bloqueados desde Internet. Evidencia: [`evidence/task005-fix001/README.md`](evidence/task005-fix001/README.md).
- Defectos abiertos de esta corrección: ninguno. Para la demostración, usar el origen de túnel `127.0.0.1:18080` documentado.

## TASK-006 — Final Delivery

**Estado: IN PROGRESS.** Se consolidaron resultados técnicos con documentos/evidencia existentes, sin reconstruir la aplicación ni sumar ejecuciones repetidas como casos de prueba distintos.

- Git/publicación: rama `main` publicada inicialmente y sincronizada con `origin/main` en `80e401d7d145bc6571a6aaa68423b5d63275664a`; este trabajo documental se añade después en la misma rama. El bloqueo de autenticación de los intentos iniciales quedó resuelto mediante publicación SSH desde la terminal del estudiante. Registro: [`GITHUB_PUBLICATION.md`](../GITHUB_PUBLICATION.md).
- Se retiraron el ID de EC2 y la IP pública de copias publicables; scripts ahora requieren `EC2_HOST` y `SSH_KEY`. Se preservaron originales de los archivos editados en `.private-evidence-originals/`, excluida por `.gitignore`.
- Contraseñas de desarrollo predefinidas se sustituyeron por variables de entorno obligatorias; `backend/.env.example` solo contiene placeholders. `.gitignore` excluye entornos privados, claves, dependencias, builds, logs no-evidencia y datos locales.
- Conteos consolidados actuales: 4 vistas; 15 operaciones REST; CRUD de 2 entidades; Maven 13 (incluye 2 pruebas de CORS; la suite anterior de 11 se conserva como histórico); Vitest 26; MySQL 235 checks; Newman 22; E2E 25 escenarios únicos. Chrome también verificó CRUD AWS y persistencia posterior a reinicio. Responsive 360/768/1440; cero defectos críticos/altos abiertos en QA.
- Datos de AWS informados el 26-12-2026 se separan de consumo real no medido y tarifa pública indicativa. La estimación bruta con EC2, gp3 e IPv4 es USD 20.43/mes. Se actualizaron `CLOUD_COSTS.md` y `DEPLOYMENT.md`.
- Informe académico editable y PDF, guion de cinco minutos, checklist de grabación, matriz académica y checklist final preparados. Portada definitiva y sin enlace ni marcador de YouTube.
- TASK-006-FIX-001: Maven/JDK 21 11/11; Vitest 26/26; ESLint y build pasaron; Compose normal y test config parsearon sin levantar servicios. Evidencia: [`evidence/task006/LOCAL_VERIFICATION.md`](evidence/task006/LOCAL_VERIFICATION.md). ESLint amplió su patrón a `.mjs` para comprobar el smoke script existente.
- TASK-006-FIX-001 y TASK-006-FIX-002: COMPLETED. TASK-006-FIX-003: **COMPLETED** en esta revisión documental. Informe de 13 páginas regenerado e inspeccionado; portada, enlaces, HTTP, GitHub y fuentes reproducibles actualizados. No se repitieron suites funcionales. Pendientes de entrega: grabar/publicar el video y recibir, si se desea adjuntar, capturas administrativas de Billing anonimizadas. No hay bloqueo de autenticación GitHub vigente.

- TASK-005-FIX-002: documentación de despliegue, README, guion e informe académico sincronizados con la corrección CORS. PDF actualizado a 14 páginas A4 e inspeccionado. Commit/push normal autorizado, sin force push; el hash se registra en el cierre de esta tarea. TASK-006 permanece **IN PROGRESS** hasta grabar y publicar el video.

### Actualización TASK-006-FIX-002 / FIX-003

- TASK-006-FIX-001: **COMPLETED**. El conjunto documental inicial y la validación local quedaron registrados.
- TASK-006-FIX-002: **COMPLETED**. El estudiante publicó por SSH; la rama `main` quedó sincronizada con `origin/main` en `80e401d7d145bc6571a6aaa68423b5d63275664a`. El bloqueo de autenticación es histórico.
- TASK-006-FIX-003: **COMPLETED**. Se completaron y publicaron la portada definitiva, tabla de estados HTTP basada en implementación, matriz, documentación GitHub y fuente reproducible del PDF de 13 páginas. El video sigue pendiente.
