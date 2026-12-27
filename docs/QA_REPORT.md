# Informe integral de calidad — TASK-004

**Proyecto:** Credit Validation · Ingeniería Web CUN  
**Fecha de verificación:** 26 de diciembre de 2026  
**Estado:** `COMPLETED` para aseguramiento de calidad y cumplimiento previo al despliegue.  
**Alcance:** regresión Backend/Frontend, MySQL real, Newman, E2E, responsividad, seguridad estática/dinámica, arquitectura y matriz académica. No se desplegó en Cloud.

## Resumen de resultados

| Área | Resultado ejecutado |
|---|---|
| Maven / Java 21 | `./mvnw verify`: 11 pruebas, 0 fallos, 0 errores. |
| Frontend reproducible | `npm ci`: completado; 228 paquetes instalados y 0 vulnerabilidades reportadas. |
| Vitest | 26 pruebas en 3 archivos, 0 fallos. |
| ESLint | `npm run lint`: completado sin errores. Se agregó configuración y script. |
| Build | `npm run build`: completado. |
| Auditoría npm | `npm audit`: 0 vulnerabilidades. |
| MySQL real | 235 verificaciones HTTP, validación, concurrencia, integridad y catálogo aprobadas contra MySQL 8.4.13. |
| Reinicio Backend/MySQL | 2 comprobaciones de lectura de Person y CreditApplication después de reiniciar el proceso. |
| Newman | 22 peticiones y 22 aserciones aprobadas; cero fallos. |
| Playwright | E2E-001..024 aprobados sobre Frontend, Backend y MySQL reales; E2E-025 aprobó tras reinicio real del Backend. |
| Responsive | Cuatro vistas, detalles de ambas entidades, formularios inválidos y diálogo revisados a 360, 768 y 1440 px; sin overflow horizontal. |
| OpenAPI | HTTP 200; 15 operaciones REST; respuesta capturada. |

Reportes reproducibles y capturas están indexados en [`evidence/README.md`](evidence/README.md). Los conteos no suman casos duplicados entre suites.

## Trazabilidad requisito → regla → código → prueba → evidencia

| Requisito / regla | Implementación real | Prueba ejecutada | Evidencia y resultado |
|---|---|---|---|
| Cliente servidor, cuatro vistas | `frontend/src/pages/`, `App.jsx`, Fetch services | Playwright E2E 001–025; Vitest de páginas/API | `e2e-regression.json`, `e2e-persistence-after-restart.json`: passed. |
| RN-REQ/AGE/ID/NOM/APE/DIR/CIV/POS | `PersonValidator`, DTOs, `forms.js`, `PersonFields` | JUnit, Vitest, matriz HTTP MySQL y E2E-003/014 | Maven 11/11, Vitest 26/26, MySQL checks incluidas en 235. |
| RN-DEP/CIU | `CatalogService`, `PersonValidator`, `useCatalogs`, `useMunicipalities` | Fuente/catalog audit, 19 territorios excluidos, selector E2E-016 | 33 departamentos, 1.103 municipios; Bogotá; cero huérfanos/malformados. |
| RN-ING/EGR/CAR/CRE | DTO validation, `ApplicationService`, `ApplicationFields` | Maven/Vitest, límites HTTP MySQL, E2E-015 | Dentro de los 235 checks y 26 Vitest; E2E aprobado. Egresos mayores a ingresos aceptados. |
| RN-SOL-001/002 e inmutabilidades | índice único `active_person_id`, CHECK, servicios/DTOs update | Concurrencia MySQL, Newman y E2E-006/013 | Un POST activo gana y 11 reciben 409; Newman y E2E pasan. |
| CRUD e integridad | `PersonController`, `ApplicationController`, servicios y repositorios | Newman + MySQL + E2E-017–023 | 22 aserciones; 235 checks; borrado masivo conserva personas. |
| Respuestas REST/OpenAPI | Controllers, `ApiExceptionHandler`, springdoc | OpenAPI, Newman, scripts MySQL | 15 operaciones; estados funcionales 2xx/400/404/409 con JSON estructurado. |
| Responsividad y accesibilidad | React, Bootstrap y `app.css` | Playwright viewport/overflow/diálogo/validaciones | Capturas TASK-003 y 14 nuevas en `evidence/task004/responsive/`. |
| Datos personales en almacenamiento | No hay `localStorage`, `sessionStorage` ni sinks `innerHTML` en cliente | Inspección estática y flujos reales | `security-probes.json`; solo personas ficticias en el entorno QA. |

## Backend, persistencia y contrato REST

Se ejecutó el wrapper Maven con JDK Corretto 21.0.13. La suite JUnit/H2 pasó 11 pruebas. En paralelo funcional se conectó Spring Boot al esquema aislado `cv_task004_e2e_final` dentro del volumen Compose de verificación existente; no se borró ningún volumen ni se usó el esquema académico/local por defecto.

`verify_mysql_api.py` aprobó 235 verificaciones en vivo. Incluyó las 15 operaciones OpenAPI, validaciones completas, catálogos, códigos DIVIPOLA, errores estructurados, unicidad documental concurrente, 12 solicitudes concurrentes para una persona (una 201 y once 409), carrera de clave foránea, actualización inmutable, CRUD y borrado masivo. Luego de parar y reiniciar Backend, el script volvió a leer persona y solicitud (2/2). La auditoría SQL registró 33 departamentos, 1.122 filas de fuente (1.103 Municipios, 18 áreas no municipalizadas y una isla), Bogotá incluida, cero códigos malformados/huérfanos y PK/FK/índices/UNIQUE/CHECK presentes.

Swagger/OpenAPI respondió 200 y enumeró 15 operaciones. La colección Newman cubre GET, POST, PUT y DELETE, respuestas correctas, validación 400, recurso ausente 404 y conflictos 409. Sus 22 scripts ejecutaron aserciones reales sobre status y contenido y terminaron con cero fallos.

## Frontend y End-to-End

`npm ci` instaló desde el lockfile. Vitest/React Testing Library: 26/26; ESLint: limpio; build de Vite: exitoso; `npm audit`: sin vulnerabilidades reportadas.

El navegador Chrome real visitó Vite mientras el cliente, Backend y MySQL estaban activos. Playwright comprobó los 25 escenarios solicitados. Se hizo una segunda ejecución E2E después de detener y reiniciar Backend; la persona ficticia siguió visible en listado y detalle. Los estados de formulario inválido y el diálogo de confirmación también se probaron en anchos pequeños. E2E-024 inyecta exclusivamente el fallo de red esperado con una ruta Playwright abortada; los demás escenarios hacen llamadas reales.

Las capturas nuevas cubren 360 y 768 px para inicio, registro, listado, detalle de persona, detalle de solicitud y validación personal/financiera. A 1440 px se usaron las capturas existentes y el test midió overflow en todas las rutas. Se comprobó el menú responsive. La prueba registró cero errores de ejecución de página y cero errores de consola inesperados.

## Seguridad y limitaciones

- **SQL injection:** persistencia usa Spring Data JPA/repositories derivados; inspección no encontró `@Query`/native SQL/`Statement`. Una entrada ficticia con sintaxis SQL fue rechazada con 400 estructurado sin stack trace.
- **XSS:** no hay `dangerouslySetInnerHTML`, `innerHTML`, `localStorage` ni `sessionStorage`; React presenta textos como contenido escapado y el Backend valida nombres. El intento ficticio de `<script>` fue rechazado.
- **Errores:** 400, 404 y 409 retornan el contrato `ApiError`; el handler inesperado usa mensaje genérico. Sondeos no observaron excepción ni stack trace en respuesta.
- **CORS:** origen local `http://localhost:5173` permitido; un origen de prueba no aprobado obtuvo 403 y sin `Access-Control-Allow-Origin`.
- **Acceso local por interfaz:** QA observó originalmente Backend `*:8080` y MySQL `0.0.0.0:3307`. Se corrigieron los defaults para que ambos enlacen exclusivamente `127.0.0.1`; la evidencia posterior muestra Backend `[::ffff:127.0.0.1]:8080`, MySQL `127.0.0.1:3307` y conserva el volumen. El proxy Vite sin variables también consultó 33 departamentos a través de su target loopback. El destino Cloud puede configurar `SERVER_ADDRESS` explícitamente.
- **Secretos:** no se detectaron credenciales de proveedor ni claves reales. Hay valores predeterminados documentados como locales/de prueba en Compose y `application.yml`; no son credenciales Cloud y deben sustituirse mediante entorno en cualquier despliegue.
- **Autenticación/autorización:** no implementadas por decisión de alcance. La API responde sin autenticación en el entorno local. CORS no protege peticiones no navegador. No se generaron 401/403 ficticios para aparentar control de acceso.
- **Datos:** se usaron exclusivamente registros sintéticos. No almacenar ni exponer datos personales reales bajo esta configuración.

La exclusión de autenticación/autorización es una desviación académica explícita, no un defecto de TASK-004. Se documenta en [`ACA_REQUIREMENTS.md`](ACA_REQUIREMENTS.md). Su tratamiento no se cambia en esta tarea.

## Defectos

No quedaron defectos de producto críticos o altos abiertos. Las verificaciones no detectaron defectos funcionales con el código final.

| Severidad | Descripción y causa | Corrección | Verificación / estado |
|---|---|---|---|
| High (corregido) | **Reproducción:** inspeccionar `ss -lntp` con Backend y Compose activos; ambos escuchaban/publicaban en todas las interfaces. **Causa:** configuración de escucha local no limitada, combinada con ausencia de autenticación aprobada fuera de alcance. | Backend `server.address` predeterminado a `127.0.0.1`; MySQL Compose y test usan port mapping loopback. `SERVER_ADDRESS` queda configurable para ambientes posteriores. | `network-bindings.txt`, MySQL regresión 235, Newman, E2E y persistencia repetidos después del cambio; cerrado. |
| Low | **Reproducción:** ejecutar `npm run lint`. ESLint encontró imports sin uso, escapes innecesarios y falta de `Error.cause`. **Causa:** detalles de mantenimiento previo y traducción de error Fetch. | Retirar imports, normalizar regex y propagar `Error.cause`; documentar excepción de `set-state-in-effect` para efectos de lectura cancelable con estado de carga. | `npm run lint`, Vitest 26/26, build y E2E finales; cerrado. |
| Low (harness QA) | **Reproducción:** ejecutar un POST por Vite en `127.0.0.1:5173` con Backend CORS predeterminado. **Causa:** origen de runner distinto de `localhost:5173`, por lo que Spring rechazó CORS. Un segundo selector no exacto también resolvía dos elementos. | Playwright usa `localhost:5173`; locators exactos/derivados de la URL. CORS de producto no se amplió. | Suite E2E final aprobada contra API/MySQL; cerrado. |

## Comandos de reproducción

Los comandos se ejecutaron el 2026-12-26. Configura `DB_URL`, `DB_USERNAME` y `DB_PASSWORD` con el esquema y usuario aislados definidos localmente para Compose; no reutilices una base con datos existentes.

```bash
# Backend, desde backend/ (JDK 21 en PATH/JAVA_HOME)
docker compose -p cv-task002-verification -f compose.yaml -f compose.test.yaml up -d mysql
# crear un esquema QA nuevo y conceder acceso al usuario de prueba local;
# la contraseña se introduce desde la configuración local, no se versiona aquí
mysql -h 127.0.0.1 -P 3307 -u root -p -e \
  "CREATE DATABASE cv_task004_qa; GRANT ALL PRIVILEGES ON cv_task004_qa.* TO '<test-user>'@'%'; FLUSH PRIVILEGES;"
export DB_URL='jdbc:mysql://127.0.0.1:3307/cv_task004_qa?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export DB_USERNAME='<test-user>'
export DB_PASSWORD='<local-test-password>'
export SERVER_ADDRESS=127.0.0.1
./mvnw verify
./mvnw spring-boot:run
python3 scripts/verify_mysql_api.py
# detener y reiniciar Spring Boot, conservar el mismo DB_URL
python3 scripts/verify_mysql_api.py --verify-restart

# Colección Newman (Backend disponible)
npx --yes newman run postman/credit-validation.postman_collection.json \
  --reporters cli,json --reporter-json-export ../docs/evidence/task004/newman-task004.json

# Frontend, desde frontend/ (Backend y MySQL disponibles)
npm ci
npm test
npm run lint
npm run build
npm audit
npm run test:e2e
# después de reiniciar realmente Backend, mismo esquema:
E2E_PERSISTENCE_AFTER_RESTART=true npx playwright test tests/e2e/persistence.spec.js
```

`npm run test:e2e` inicia Vite y usa Chrome del sistema. E2E-025 se ejecuta por separado para hacer verificable el reinicio real del Backend.

## Defectos abiertos y transición a TASK-005 (estado al cierre de TASK-004)

Defectos críticos/altos pendientes: **0**. Bloqueos técnicos de TASK-004: **ninguno**. El sistema integrado está listo para que TASK-005 resuelva el despliegue académico gratuito, la verificación de conectividad y costos, conservando solo datos ficticios y la exclusión actual de autenticación. En Cloud deberá definirse el bind requerido por la plataforma mediante `SERVER_ADDRESS`. El PDF final y el video permanecen pendientes de los resultados de despliegue y sustentación.

## TASK-005 — despliegue AWS

El despliegue se ejecutó sobre la EC2 existente y no creó recursos AWS adicionales. TASK-005 volvió a ejecutar Maven (11/11), Vitest (26/26) y el build Frontend. MySQL 8.4 quedó saludable y persistente; Spring Boot corre con Java 21 como usuario de sistema; Nginx sirve las cuatro rutas SPA. Los tres servicios de aplicación enlazan loopback y los sondeos al IPv4 público en 80, 3306 y 8080 dieron bloqueado.

Newman recorrió los 22 requests y sus 22 aserciones por el túnel SSH; Chrome visitó Inicio, Registro, Registros y detalles sintéticos de persona/solicitud, sin errores de página. Tras reiniciar el contenedor MySQL y Spring Boot, ambos recursos de prueba siguieron consultables y se eliminaron. La auditoría final encontró cero personas y cero solicitudes de prueba. Evidencia y comandos: [`evidence/task005/README.md`](evidence/task005/README.md).

La estimación de costos no consulta el Billing privado de la cuenta. Se documentan precios públicos indicativos y el saldo/vencimiento reportados por el usuario; revisar AWS Billing para confirmar consumo real antes de extender el uso de la instancia.

## TASK-005-FIX-001 — CORS AWS

Se reprodujo el preflight del navegador por túnel antes de cambiar configuración: `OPTIONS /api/people`, origen `http://127.0.0.1:18080`, respuesta 403 `Invalid CORS request`. La configuración efectiva de backend no tenía `CORS_ALLOWED_ORIGINS`; aplicaba el default de desarrollo `http://localhost:5173`. Nginx pasaba `Host: $host` (sin puerto local) y solo `X-Forwarded-Proto`; Spring no interpretaba encabezados reenviados. El navegador enviaba un origen que Spring no permitía y el proxy ocultaba la autoridad local del túnel.

Se cambió Nginx a `$http_host`, se añadieron `X-Forwarded-Host`/`X-Forwarded-Proto`, se habilitó la estrategia `framework` de Spring y el script de activación fija el origen de despliegue al túnel documentado. El preflight válido devolvió 200; un origen externo siguió obteniendo 403. Pruebas Maven 13/13 (incluye permitir/rechazar CORS), Vitest 26/26, ESLint y build aprobados.

Chrome real por túnel: inicio, registro, listado, detalle persona, detalle solicitud y Swagger respondieron 200; los cuatro catálogos se cargaron; se comprobó edad mínima, CRUD de ambas entidades, 409 de solicitud activa duplicada y borrado sintético. La persistencia se verificó después de reiniciar MySQL y Spring. Auditoría final: cero registros de prueba. Bindings loopback confirmados y sondeos públicos a 80/3306/8080 bloqueados. Evidencia y reproducción: [`evidence/task005-fix001/README.md`](evidence/task005-fix001/README.md).

## Revisión de entrega TASK-006

La auditoría de archivos listos para publicación identificó identificador de instancia, dirección IPv4 pública y credenciales locales de ejemplo en archivos de configuración. Se reemplazaron por placeholders/configuración de entorno y los scripts Cloud requieren `EC2_HOST` y `SSH_KEY` locales. Las evidencias originales de los archivos editados se conservaron en `.private-evidence-originals/`, ignorada por Git. No se encontró material de clave privada ni token AWS en los archivos publicables inspeccionados. La copia local empezó sin commits; una consulta HTTPS posterior confirmó el remoto vacío (código 0, sin refs), así que no había historial remoto existente que inspeccionar.

Los conteos consolidados actuales son 13 pruebas Maven (11 anteriores más 2 pruebas de CORS), 26 Vitest, 235 checks MySQL, 22 requests/aserciones Newman y 25 escenarios Playwright únicos. Los checks históricos de persistencia de TASK-002/004 se describen aparte; no se suman a 235. El smoke de Chrome en AWS cubrió CRUD y limpieza, y la prueba tras reinicio confirmó persistencia MySQL. Las ejecuciones repetidas de suites por el despliegue no se cuentan como casos adicionales. Se creó `CLOUD_COSTS.md` para separar la pantalla estimada que reportó el usuario de consumo no medido y créditos disponibles. La estimación mensual indicativa cambió al cálculo solicitado de USD 20.43 (EC2, 20 GiB gp3 e IPv4 pública).

El informe Markdown y PDF, guion y checklist de video están preparados. El video aún no está grabado ni publicado. Los artefactos administrativos de AWS Billing no están disponibles; cualquier captura debe ser proporcionada y anonimizada por el usuario.

En TASK-006-FIX-001 se repitieron Maven con JDK 21, Vitest, ESLint, build y validación de ambos YAML Compose antes de staging. Resultado final: Maven 11/11, Vitest 26/26, ESLint/build aprobados y Compose normal/test válidos. Maven necesitó ejecución fuera del sandbox por auto-attach de Mockito/Byte Buddy. El lint inicial señaló globals faltantes en el script `.mjs`; se extendió el patrón de archivos existente y pasó. Detalle y resultados no aprobados por restricciones de entorno: [`evidence/task006/LOCAL_VERIFICATION.md`](evidence/task006/LOCAL_VERIFICATION.md).

La revisión final staged incluyó 189 archivos. No incluyó `.private-evidence-originals/`, archivos `.env`, claves, `node_modules`, `target`, `dist` ni outputs de pruebas temporales. El scan staged no encontró claves AWS, claves privadas, ARN con account ID ni los identificadores/IP retirados. En la revisión inicial se inspeccionaron el PDF de 10 páginas y 28 capturas de interfaz, todas de la aplicación con datos sintéticos. TASK-006-FIX-003 regeneró el PDF en 13 páginas, amplió la captura móvil a tres páginas consecutivas y volvió a inspeccionar visualmente todas las páginas; la verificación de enlaces quedó documentada en `docs/delivery/BUILD_REPORT.md`.

Historial de publicación (estado inicial de TASK-006): la consulta de refs no encontró ramas y los primeros intentos de push fallaron por autenticación. Actualización posterior verificada por el estudiante: el repositorio público tiene `main` en `80e401d7d145bc6571a6aaa68423b5d63275664a`, sincronizada con `origin/main`; el bloqueo quedó resuelto. Ver [`GITHUB_PUBLICATION.md`](../GITHUB_PUBLICATION.md).

### Actualización TASK-005-FIX-002

Se incorporaron resultados de CORS y CRUD Chrome AWS al informe académico Markdown/PDF, README y guion. El PDF vigente tiene 14 páginas A4; se inspeccionó página por página y mantiene la modalidad individual, los datos académicos aprobados y la ausencia de enlace/marcador de YouTube. TASK-006 continúa `IN PROGRESS` hasta completar y verificar el video.
