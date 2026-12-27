# Corporación Unificada Nacional de Educación Superior — CUN

## Programa académico

Ingeniería de Sistemas<br>
**Asignatura:** Ingeniería Web<br>
**Actividad:** ACA  
**Proyecto:** Credit Validation  
**Título:** Sistema web de validación de datos para solicitudes de crédito  
**Estudiante:** Mario Pantoja Vargas  
**Docente:** Pedro Daniel Ospina Arias  
**Fecha de entrega:** 29 de diciembre de 2026

---

<div style="break-after: page;"></div>

## Tabla de contenido

1. [Introducción](#1-introducción) ................................ 3
2. [Objetivos y alcance](#2-objetivos-y-alcance) ................. 3
3. [Arquitectura y tecnologías](#3-arquitectura-y-tecnologías) ... 3
4. [Modelo de datos](#4-modelo-de-datos) ......................... 4
5. [Frontend](#5-frontend) ....................................... 4
6. [Backend y API REST](#6-backend-y-api-rest) ................... 9
7. [Despliegue Cloud](#7-despliegue-cloud) ....................... 10
8. [Justificación económica](#8-justificación-económica) ........ 11
9. [Aseguramiento de calidad](#9-aseguramiento-de-calidad) ...... 12
10. [Seguridad y limitaciones](#10-seguridad-y-limitaciones) .... 12
11. [Matriz de cumplimiento académico](#11-matriz-de-cumplimiento-académico) ... 13
12. [Conclusiones](#12-conclusiones) ............................. 13
13. [Referencias](#13-referencias) ............................... 14

**Accesos del proyecto**

- Repositorio: [GitHub — panvarg11/credit-validation](https://github.com/panvarg11/credit-validation).
- Documentación REST: Swagger UI en `/swagger-ui.html` y OpenAPI JSON en `/v3/api-docs`; [contrato capturado](../evidence/task004/openapi.json).
- Colección Postman: [credit-validation.postman_collection.json](../../backend/postman/credit-validation.postman_collection.json).
- Evidencias: [índice de archivos y resultados](../evidence/README.md).

<div style="break-after: page;"></div>

## 1. Introducción

Credit Validation es una aplicación web académica desarrollada para la actividad ACA de Ingeniería Web de la CUN. Su propósito es recibir, validar y almacenar información de personas naturales y de sus solicitudes de crédito. El trabajo integra una interfaz web, una API REST, persistencia relacional, pruebas automatizadas y despliegue en una instancia existente de Amazon Web Services.

La aplicación organiza información de personas y solicitudes mediante operaciones CRUD. Las reglas de validación se aplican en la interfaz para orientar al usuario y en el backend como autoridad funcional. La información monetaria se trata como datos de entrada del formulario; el sistema no calcula indicadores ni toma decisiones crediticias.

## 2. Objetivos y alcance

### Objetivo general

Construir y verificar una aplicación cliente-servidor que permita registrar personas, validar sus datos y gestionar solicitudes de crédito académicas con persistencia relacional.

### Objetivos específicos

- Implementar cuatro vistas web integradas dinámicamente con una API REST.
- Implementar CRUD para `Person` y `CreditApplication`, con integridad referencial y validaciones aprobadas.
- Persistir la información en MySQL y documentar el contrato REST con OpenAPI.
- Verificar comportamiento unitario, HTTP, persistencia, concurrencia, navegador y responsive design.
- Desplegar la solución en AWS EC2 existente y documentar acceso, red y costos indicativos.

### Alcance funcional

El sistema captura y almacena datos; no evalúa riesgo, capacidad de endeudamiento ni elegibilidad y no aprueba créditos. No contiene proceso de finalización administrativa. Se implementaron los campos y límites acordados en [reglas de negocio](../BUSINESS_RULES.md), incluida una sola solicitud activa por persona. El uso de datos reales está excluido.

## 3. Arquitectura y tecnologías

### Vista de componentes

```mermaid
flowchart LR
  U[Usuario] --> SPA[React SPA: cuatro vistas]
  SPA -->|Fetch / JSON| API[Controladores Spring MVC]
  subgraph Backend
    API --> DTO[DTO y Jakarta Validation]
    DTO --> S[Servicios: reglas y transacciones]
    S --> R[Repositorios Spring Data JPA]
  end
  R --> DB[(MySQL 8.4)]
  API -. documentación .-> O[Swagger UI / OpenAPI]
```

La arquitectura es cliente-servidor desacoplada y el Backend es un monolito organizado en capas. React presenta rutas y formularios; los controladores definen el contrato HTTP; DTO y Bean Validation verifican entradas; los servicios normalizan datos y aplican reglas; repositorios JPA persisten las entidades en MySQL. Swagger UI expone el contrato generado.

| Componente | Responsabilidad | Tecnologías principales |
|---|---|---|
| Presentación | Navegación, formularios, validación de experiencia de usuario, estados y errores | React 19, React Router, Bootstrap 5, Vite, Fetch |
| API | DTOs, rutas, validación y respuestas estructuradas | Java 21, Spring Boot 3.5, Spring MVC, Jakarta Bean Validation |
| Dominio/servicios | Normalización, reglas, transacciones y límites de operación | Java, servicios Spring |
| Persistencia | Relaciones, unicidad e integridad | Spring Data JPA, Hibernate, MySQL 8.4 |
| Contrato | Especificación de operaciones y modelos REST | springdoc, Swagger UI, OpenAPI |
| Verificación | Unitarias, frontend, API, MySQL y navegador | JUnit 5, Mockito, Vitest, Testing Library, Newman, Playwright |

La organización por carpetas y la vista técnica completa aparecen en [ARCHITECTURE.md](../ARCHITECTURE.md). El único integrante, Mario Pantoja Vargas, asumió las responsabilidades de análisis, diseño, implementación, pruebas, despliegue y documentación.

## 4. Modelo de datos

```mermaid
erDiagram
  PERSON ||--o{ CREDIT_APPLICATION : presenta
  DEPARTMENT ||--o{ MUNICIPALITY : contiene
  DEPARTMENT ||--o{ PERSON : residencia
  MUNICIPALITY ||--o{ PERSON : residencia
  PERSON {
    bigint id PK
    string document_type
    string document_number
    string first_name
    string last_name
    date birth_date
    string address
    string department_code FK
    string municipality_code FK
    string marital_status
    string postal_code opcional
  }
  CREDIT_APPLICATION {
    bigint id PK
    bigint person_id FK
    bigint active_person_id UK nullable
    decimal monthly_income
    decimal monthly_expenses
    int dependents
    decimal requested_amount
    string status
    instant created_at
  }
```

`Person` guarda identificación y datos personales/de contacto. `CreditApplication` guarda datos financieros de la solicitud y referencia obligatoriamente a una persona. La relación es 1:N: una persona puede conservar solicitudes históricas y solo puede tener una `ACTIVE` a la vez. Department y Municipality sostienen los catálogos territoriales.

El par `(document_type, document_number)` es único. La identificación se almacena como texto para conservar ceros iniciales. `credit_applications.person_id` es FK requerida. La unicidad de `active_person_id` y un `CHECK` aseguran el límite de solicitudes activas incluso bajo concurrencia; para solicitudes `COMPLETED`, la columna auxiliar debe ser nula. Los montos usan `DECIMAL(13,2)`/`BigDecimal`. La persona con solicitudes asociadas no puede eliminarse. Esquema, índices y relaciones se documentan en [DATA_MODEL.md](../DATA_MODEL.md).

## 5. Frontend

La SPA tiene cuatro vistas funcionales:

1. **Inicio:** resumen y acceso a flujos principales con datos consultados en API.
2. **Registro:** creación de persona y solicitud, con soporte para persona nueva o existente.
3. **Listado:** consulta de personas y solicitudes persistidas.
4. **Detalle:** lectura y edición de datos permitidos y eliminación con confirmación.

El cliente carga catálogos desde el Backend, usa Fetch con rutas API y muestra errores funcionales estructurados. Valida campos requeridos, formatos y rangos para guiar al usuario; las reglas críticas vuelven a validarse en el servidor. Las actualizaciones conservan inmutables la identidad de la persona y la asociación/estado de la solicitud donde así lo define el contrato.

La regresión responsive midió 360, 768 y 1440 px, con ausencia de overflow horizontal en los escenarios verificados. Las imágenes siguientes proceden de capturas reales del proyecto y usan datos sintéticos.

![Inicio en navegador, 1440 px](../evidence/task005/home-1440px.png)

La captura móvil del formulario se divide en tres segmentos consecutivos para mantener legibles controles y etiquetas. Son recortes de la captura original de 360 px, sin estiramiento.

<div class="mobile-capture"><img src="assets/register-360-top.png" alt="Formulario móvil, encabezado y selección de solicitante"></div>
<div class="mobile-capture"><img src="assets/register-360-middle.png" alt="Formulario móvil, datos personales y residenciales"></div>
<div class="mobile-capture"><img src="assets/register-360-bottom.png" alt="Formulario móvil, información financiera y pie de página"></div>

| Listado, móvil | Detalle de solicitud, escritorio |
|---|---|
| ![Listado responsive](../evidence/task003/records-mobile.png) | ![Detalle de solicitud, 1440 px](../evidence/task005/application-detail-1440px.png) |

## 6. Backend y API REST

El Backend usa una arquitectura en capas. Los controladores reciben y responden DTOs; Jakarta Bean Validation y validadores de dominio rechazan entradas inválidas; servicios normalizan datos, comprueban reglas y límites transaccionales; repositorios Spring Data JPA realizan persistencia. MySQL garantiza claves, unicidad y relaciones. Un manejador central presenta respuestas de error estructuradas en español para validación, ausencia de recursos y conflictos.

Las reglas comprenden edad de 18 a 120 años, formatos genéricos de identificación, nombres y direcciones, catálogos territoriales y civiles, código postal opcional, límites monetarios/dependientes y unicidad de solicitudes activas. No se rechaza una solicitud porque sus egresos superen sus ingresos: hacerlo implicaría evaluación económica fuera del alcance.

### Operaciones REST

| # | Método | Ruta | Descripción |
|---:|---|---|---|
| 1 | GET | `/api/people/{id}` | Consultar persona |
| 2 | PUT | `/api/people/{id}` | Actualizar persona |
| 3 | DELETE | `/api/people/{id}` | Eliminar persona sin solicitudes asociadas |
| 4 | GET | `/api/applications/{id}` | Consultar solicitud |
| 5 | PUT | `/api/applications/{id}` | Actualizar campos editables de solicitud |
| 6 | DELETE | `/api/applications/{id}` | Eliminar solicitud |
| 7 | GET | `/api/people` | Listar personas |
| 8 | POST | `/api/people` | Crear persona |
| 9 | GET | `/api/applications` | Listar solicitudes |
| 10 | POST | `/api/applications` | Crear solicitud activa |
| 11 | DELETE | `/api/applications` | Eliminar todas las solicitudes |
| 12 | GET | `/api/catalogs/marital-statuses` | Consultar estados civiles |
| 13 | GET | `/api/catalogs/document-types` | Consultar tipos académicos de identificación |
| 14 | GET | `/api/catalogs/departments` | Consultar departamentos |
| 15 | GET | `/api/catalogs/departments/{departmentCode}/municipalities` | Consultar municipios del departamento |

Swagger UI está disponible en `/swagger-ui.html` y OpenAPI JSON en `/v3/api-docs`. El contrato capturado y resumen verificable están en [evidence/task004](../evidence/task004/README.md).

### Códigos HTTP implementados

| Código | Significado en este sistema | Comportamiento respaldado |
|---:|---|---|
| 200 | Consulta, actualización o eliminación masiva completada | GET de recursos, listados y catálogos; PUT devuelve el recurso; DELETE `/api/applications` devuelve `deletedCount`. |
| 201 | Recurso creado | POST de persona o solicitud devuelve el recurso creado. |
| 204 | Eliminación completada sin cuerpo | DELETE de una persona o una solicitud por identificador. |
| 400 | Solicitud inválida | Bean Validation, JSON malformado o parámetros inválidos; respuesta estructurada. |
| 404 | Recurso inexistente | La regla de negocio informa ausencia del recurso consultado o modificado. |
| 409 | Conflicto con estado o integridad existente | Solicitud activa duplicada, dependencia referencial u otra restricción de datos. |
| 500 | Error interno no previsto | Manejador general devuelve un mensaje genérico sin exponer trazas. |

El contrato OpenAPI capturado declara respuesta 200 para cada operación; la ejecución de los controladores devuelve 201 para los dos POST y 204 para los DELETE por identificador, según el comportamiento real verificado. DELETE `/api/applications` conserva 200 porque devuelve `deletedCount`. Un origen web no permitido puede recibir 403 por la política CORS. Esa respuesta no implementa autorización de usuarios. La API no implementa 401 ni 403 por identidad o permisos; esta desviación académica permanece explícita en §10 y §11.

## 7. Despliegue Cloud

La implementación desplegada usa AWS EC2 en `us-east-1` (N. Virginia): Ubuntu Server 24.04 LTS, `t3.small` con 2 vCPU y 2 GiB RAM, volumen raíz gp3 cifrado de 20 GiB y créditos CPU Standard. No se crearon recursos AWS adicionales. El swap persistente de 1 GiB reside en el disco existente.

Nginx sirve el build estático del Frontend y enruta `/api` a Spring Boot. El Backend se administra como servicio systemd. MySQL 8.4 corre en Docker Compose con volumen persistente. Nginx, Spring y MySQL escuchan exclusivamente en loopback. Desde el cliente se verificaron bloqueados los puertos públicos 80, 3306 y 8080. El navegador local accede por un túnel SSH al puerto `127.0.0.1:18080`. El acceso funcional se verificó desde un navegador local mediante ese flujo.

```mermaid
flowchart LR
  C[Navegador local :18080] --> T[Túnel SSH]
  T --> N[Nginx remoto :80]
  N --> F[React estático]
  N --> S[Spring Boot :8080 / systemd]
  S --> M[(MySQL :3306 / Docker Compose)]
```

### Corrección CORS y proxy inverso

En la demostración se reprodujo un `403 Invalid CORS request` al enviar el formulario desde el navegador por túnel. Spring no tenía configurado el origen local de despliegue y usaba `http://localhost:5173`; Nginx pasaba `Host: $host`, que eliminaba el puerto local del túnel, y Spring no procesaba los encabezados reenviados. El conjunto hacía que el origen visible al navegador no coincidiera con el origen configurado en el Backend.

La corrección conserva `Host` con `$http_host`, reenvía `X-Forwarded-Host` y `X-Forwarded-Proto`, y configura Spring Boot con `server.forward-headers-strategy: framework`. El entorno desplegado autoriza exclusivamente el origen local documentado del túnel. El preflight válido pasó de HTTP 403 a HTTP 200; un origen externo no aprobado siguió rechazado con HTTP 403. No se habilitó wildcard ni se modificó la red.

Chrome real, conectado al entorno AWS mediante el túnel, cargó Inicio, Registro, Listado, detalles de persona y solicitud, y Swagger. Desde ese navegador se verificaron los catálogos, alta/consulta/actualización/borrado de personas y solicitudes, el rechazo de menor de edad y el conflicto de solicitud activa duplicada. Tras reiniciar MySQL y Spring, dos registros sintéticos siguieron consultables y fueron eliminados. La evidencia reproducible está en [task005-fix001](../evidence/task005-fix001/README.md).

La evidencia previa incluye verificación de servicios, puertos, Newman en AWS y responsive. Los registros sintéticos se retiraron al finalizar. Configuración y comandos: [DEPLOYMENT.md](../DEPLOYMENT.md), [evidence/task005](../evidence/task005/README.md) y [evidence/task005-fix001](../evidence/task005-fix001/README.md).

## 8. Justificación económica

Según los datos de consola registrados el 26 de diciembre de 2026, AWS Free Plan estaba activo, los créditos iniciales y disponibles eran USD 100.00, el Plan vencía el 26 de junio de 2027 y los créditos promocionales el 26 de diciembre de 2027. Para el periodo de facturación diciembre de 2026, la pantalla mostraba Estimated grand total USD 0.00 y “No data”. Estos valores corresponden a la facturación estimada observada; no constituyen medición independiente del consumo real ni detalle de créditos aplicados.

La facturación estimada observada, el consumo real de la infraestructura y la cobertura por créditos son conceptos separados. La interfaz USD 0.00/“No data” no prueba que los recursos consumieran cero. No se obtuvo un reporte real de uso ni el detalle de créditos aplicados. AWS no se presenta como gratuito indefinidamente.

| Recurso | Tarifa pública usada | Cálculo mensual aproximado |
|---|---:|---:|
| EC2 t3.small | USD 0.0208/h | 730 × 0.0208 = USD 15.184 |
| EBS gp3 | USD 0.08/GiB-mes | 20 × 0.08 = USD 1.60 |
| IPv4 pública | USD 0.005/h | 730 × 0.005 = USD 3.65 |
| **Total indicativo bruto** | | **USD 20.434 ≈ USD 20.43/mes** |

La base no agrega tráfico ni impuestos. El costo real depende de actividad facturable, créditos y condiciones de cuenta. La justificación y fuentes oficiales están en [CLOUD_COSTS.md](../CLOUD_COSTS.md).

## 9. Aseguramiento de calidad

La estrategia combinó pruebas unitarias, validación HTTP contra MySQL, integridad y concurrencia, contrato Postman/Newman, automatización E2E y revisión responsive. Se usaron registros ficticios y se conservaron evidencias de ejecución.

| Nivel | Resultado documentado |
|---|---|
| Maven/JUnit/Mockito | 13 pruebas aprobadas, cero fallos/errores (11 funcionales previas y 2 nuevas de CORS permitido/rechazado). |
| Vitest/Testing Library | 26 pruebas aprobadas en tres archivos. |
| MySQL real | 235 comprobaciones API, regla, integridad/concurrencia aprobadas; persistencia leída tras reinicios. |
| Postman/Newman | 22 peticiones, 22 aserciones, cero fallos. |
| Playwright/Chrome | E2E-001..024 y E2E-025 posterior al reinicio: 25 escenarios únicos. |
| Responsive | 360, 768 y 1440 px; sin overflow horizontal en flujos comprobados. |
| Calidad estática/build | ESLint y build Vite concluidos; auditoría npm reportó cero vulnerabilidades en la ejecución documentada. |
| AWS | Chrome real por túnel comprobó las vistas, catálogos y CRUD; MySQL conservó datos sintéticos tras reinicio y se limpiaron. Servicios activos y red loopback. |

La prueba de concurrencia de solicitudes activas observó una creación exitosa y once conflictos entre doce solicitudes simultáneas. QA cerró observaciones de lint y corrigió listeners locales que inicialmente estaban abiertos a todas las interfaces. No quedaron defectos críticos o altos abiertos en la auditoría reportada. Las distintas ejecuciones de una suite no se suman como pruebas nuevas. La matriz completa está en [QA_REPORT.md](../QA_REPORT.md); el índice por artefacto en [evidence/README.md](../evidence/README.md).

## 10. Seguridad y limitaciones

- **Autenticación y autorización:** no implementadas de forma deliberada por el alcance aprobado. No existen usuarios, roles ni permisos.
- **Desviación académica 401/403:** la API no produce 401/403 por identidad o autorización. La respuesta HTTP 403 de CORS solo indica que el navegador presentó un origen web no permitido; no autentica usuarios ni evalúa roles/permisos. Los errores funcionales implementados y probados incluyen 400, 404 y 409. Esta diferencia se declara para revisión de la rúbrica.
- **Acceso Cloud:** los listeners de aplicación están en loopback y el acceso demostrado usa SSH. El túnel es una restricción de acceso de red para esta demo, no una capa de autenticación de aplicación.
- **Datos:** pruebas y demostraciones usan datos ficticios. La ausencia de autenticación impide presentar la solución como apta para información personal o financiera real.
- **DIVIPOLA:** la API publica 1.103 registros tipo Municipio y excluye 18 áreas no municipalizadas y una isla, según la delimitación académica aprobada. No es una conclusión sobre residencia legal en esas áreas.
- **Economía:** la continuidad del despliegue depende de las condiciones y saldo de créditos Free Plan; puede tener costos fuera de cobertura.
- **Operación:** la demo requiere acceso SSH y un túnel local. El docente no accederá directamente a EC2.

No se encontraron claves privadas, tokens AWS ni contraseñas de EC2 en el conjunto publicable. Los scripts requieren host y clave por variables locales; la configuración local no se versiona. Identificadores de instancia e IP pública se retiraron de copias publicables de documentación. Se conservaron copias originales localmente en un directorio excluido por `.gitignore`.

## 11. Matriz de cumplimiento académico

La matriz refleja entregables comprobables y riesgos; no constituye nota otorgada por el docente.

| Criterio de rúbrica | Puntaje máximo | Evidencia / ubicación | Estado | Observación o riesgo |
|---|---:|---|---|---|
| Frontend | 20 | Cuatro vistas, capturas y 26 Vitest; `evidence/task003`, `task004/responsive`, `QA_REPORT.md` | Implementado y verificado | Demostración audiovisual todavía pendiente. |
| Backend | 20 | 15 operaciones OpenAPI, Maven 13, MySQL 235, Newman 22; `task004/`, `task005-fix001/` | Implementado y verificado | Desviación de autenticación/autorización permanece explícita; CORS no la sustituye. |
| Cloud | 20 | EC2, proxy Nginx, systemd, Compose, túnel SSH, puertos y persistencia; `DEPLOYMENT.md`, `evidence/task005-fix001/` | Implementado y verificado | Evidencias administrativas de Billing no adjuntas; capturas de consola pendientes. |
| QA | 15 | Maven 13, Vitest, MySQL, Newman, 25 E2E, Chrome CRUD AWS, responsive y seguridad; `QA_REPORT.md` | Implementado y verificado | Se conservaron ejecuciones históricas; no se repitieron suites completas para actualizar este informe. |
| Video | 15 | Guion y checklist en `docs/delivery/` | Pendiente de grabación/publicación | Presentar a Mario Pantoja Vargas, único integrante. Publicar público o no listado y verificar URL por separado. |
| Documentación | 10 | README, documentación técnica, informe Markdown/PDF, evidencias y GitHub | Publicado y verificable | La publicación inicial de `main` quedó verificada en `80e401d7d145bc6571a6aaa68423b5d63275664a`; esta revisión queda registrada después en la rama. La grabación del video permanece pendiente. |

## 12. Conclusiones

El resultado integra cuatro vistas con una API de 15 operaciones y dos entidades principales relacionadas. Las restricciones de identificación, integridad referencial y solicitud activa quedan respaldadas en reglas de servicio y base de datos. Las evidencias reportan 13 pruebas Maven (11 funcionales previas y dos de CORS), 26 Vitest, 235 comprobaciones contra MySQL, 22 aserciones Newman y 25 escenarios E2E únicos. Chrome real también verificó operaciones CRUD en AWS por el túnel y MySQL conservó registros sintéticos después del reinicio.

El despliegue AWS fue comprobado mediante SSH y navegador. La topología limita los servicios de aplicación a loopback y conserva la base mediante almacenamiento persistente. Su costo no es cero por definición: una estimación bruta de capacidad continua es aproximadamente USD 20.43 mensuales antes de cobertura; la base no incluye tráfico adicional ni impuestos. Billing mostró un estimado de USD 0.00 y “No data”, valores que no miden el consumo real ni indican por sí solos la cobertura de créditos.

El producto cumple el propósito académico de recepción, validación y almacenamiento. No se debe interpretar como motor de crédito ni sistema listo para producción: carece de autenticación/autorización, depende del acceso SSH para la demostración y aplica una limitación territorial deliberada. El 403 CORS protege la lectura del navegador frente a orígenes no permitidos; no controla identidad ni permisos de usuario. El video de sustentación continúa pendiente de grabación y publicación, por lo que TASK-006 permanece `IN PROGRESS`.

## 13. Referencias

1. Corporación Unificada Nacional de Educación Superior. Requisitos, reglas y documentación de proyecto Credit Validation. [Repositorio del proyecto](https://github.com/panvarg11/credit-validation).
2. DANE. [DIVIPOLA — municipios y áreas no municipalizadas](https://geoportal.dane.gov.co/descargas/divipola/DIVIPOLA_Municipios.xlsx), edición de octubre de 2026 referenciada por el proyecto.
3. Oracle. [Java SE Documentation](https://docs.oracle.com/en/java/javase/21/).
4. VMware Tanzu. [Spring Boot Reference Documentation](https://docs.spring.io/spring-boot/3.5/reference/).
5. React. [Documentación oficial](https://react.dev/).
6. Vite. [Documentación oficial](https://vite.dev/guide/).
7. Bootstrap. [Documentación oficial](https://getbootstrap.com/docs/5.3/).
8. MySQL. [MySQL 8.4 Reference Manual](https://dev.mysql.com/doc/refman/8.4/en/).
9. OpenAPI Initiative. [OpenAPI Specification](https://spec.openapis.org/oas/latest.html).
10. AWS. [T3 On-Demand para Linux en N. Virginia](https://aws.amazon.com/ec2/instance-types/t3/), [precio gp3 por capacidad](https://docs.aws.amazon.com/prescriptive-guidance/latest/optimize-costs-microsoft-workloads/ebs-migrate-gp2-gp3.html) y [precio de IPv4 pública](https://aws.amazon.com/vpc/pricing/).
11. AWS Billing. [Créditos del Free Plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans-activities.html).
12. JUnit. [User Guide](https://junit.org/junit5/docs/current/user-guide/); [Vitest](https://vitest.dev/guide/); [Playwright](https://playwright.dev/docs/intro); [Newman](https://learning.postman.com/docs/collections/using-newman-cli/command-line-integration-with-newman/).
