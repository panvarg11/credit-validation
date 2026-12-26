# Arquitectura

## Vista lógica

Arquitectura cliente-servidor desacoplada, implementada como monolito en capas. El cliente React consume una API REST Spring Boot. El backend concentra normalización, validación, reglas, transacciones y acceso a datos mediante Spring Data JPA; MySQL persiste las entidades. No se introducirán microservicios.

```mermaid
flowchart LR
  U[Usuario en navegador] -->|HTML, CSS, JavaScript| SPA[Frontend SPA React]
  subgraph CLIENT["Cliente desacoplado: Vite sirve el cliente en desarrollo"]
    SPA --> ROUTER[React Router: cuatro rutas]
    SPA --> UI[Bootstrap 5 + componentes]
    SPA --> HTTP[Fetch API: servicios y errores]
    VITE[Vite Dev Server / proxy]
  end
  HTTP -->|HTTPS/HTTP JSON, API REST| API[Controladores Spring MVC]
  subgraph Backend [Monolito Spring Boot 3.5.6 / Java 21]
    API --> DTO[DTO + Jakarta Bean Validation]
    DTO --> SERVICE[Servicios: reglas y transacciones]
    SERVICE --> CATALOG[Servicio de catálogos DIVIPOLA]
    SERVICE --> REPO[Repositorios Spring Data JPA]
  end
  REPO -->|SQL parametrizado por ORM| DB[(MySQL 8.4)]
  API -. contrato .-> DOC[Swagger UI / OpenAPI]
  VITE -. proxy /api .-> API
```

El diagrama es una vista de componentes reutilizable para el informe; no representa despliegue Cloud. En desarrollo el navegador llama rutas relativas `/api`; Vite las proxifica al Backend. En una build estática se usa `VITE_API_BASE_URL`.

## Responsabilidades

- **Presentación:** SPA React con React Router y Bootstrap 5; cuatro vistas responsivas, validación de formulario para experiencia de usuario y consumo dinámico de API mediante Fetch.
- **API/controladores:** contratos REST, validación de entrada y traducción de errores estructurados al español.
- **Servicios:** normalización, reglas de negocio y límites transaccionales.
- **Persistencia:** repositorios JPA, restricciones de unicidad y consistencia relacional en MySQL.
- **Documentación API:** OpenAPI/Swagger.

## Contrato REST

OpenAPI publicado en `/v3/api-docs` y Swagger UI en `/swagger-ui.html`. Sus 15 operaciones cubren GET/POST/PUT/DELETE de personas, GET/POST/PUT/DELETE individual y DELETE masivo de solicitudes, además de cuatro consultas de catálogos. Los controladores reciben y devuelven DTOs; la API comunica validaciones y conflictos mediante errores JSON estructurados. El detalle ejecutado está en [`evidence/task004/openapi-summary.json`](evidence/task004/openapi-summary.json).

El Frontend está aislado en `frontend/`. En desarrollo Vite proxifica `/api` al Backend mediante `VITE_API_PROXY_TARGET`; en builds desplegados el origen se configura con `VITE_API_BASE_URL`. No contiene reglas territoriales codificadas: carga tipos, estados civiles, departamentos y municipios desde la API.

## Concurrencia

RN-SOL-001 se garantiza mediante restricción única MySQL en `active_person_id`. Un `CHECK` exige que toda solicitud `ACTIVE` guarde allí el mismo id que `person_id`, y que una `COMPLETED` tenga `active_person_id IS NULL`. Así el índice no puede omitirse con `NULL` para una fila activa. No se expone transición a `COMPLETED`.

## Alcance de seguridad

La especificación definitiva de TASK-002 excluye autenticación, autorización, Spring Security y controles de acceso CRUD. No se crean usuarios, roles ni permisos. CORS permite por defecto el frontend local Vite (`http://localhost:5173`) y se configura mediante `CORS_ALLOWED_ORIGINS`.

Los valores predeterminados locales enlazan Backend y publicación de MySQL a `127.0.0.1` para no escuchar en interfaces de red. El Backend permite configurar `SERVER_ADDRESS` al desplegar; una infraestructura Cloud que lo requiera debe establecer la interfaz de escucha explícitamente. CORS no sustituye autenticación ni bloquea clientes no navegador.

## Catálogo

El XLSX oficial DIVIPOLA octubre de 2026 y su extracto clasificado se empaquetan con el backend; no se requiere descarga en tiempo de ejecución. La persistencia conserva las 1.122 filas con clasificación de fuente. Las consultas y las validaciones de escritura filtran por el tipo `Municipio` (1.103 filas); no se aceptan las 18 áreas no municipalizadas ni la isla. El inicializador sincroniza nombre, relación y clasificación sin borrar filas existentes.

## Despliegue

TASK-005 despliega el sistema en la EC2 existente de AWS, región `us-east-1`, sin crear recursos adicionales. La SPA estática usa rutas relativas `/api` detrás de Nginx; Spring Boot corre como `credit-validation.service` con Java 21; MySQL 8.4 corre en Docker Compose con volumen nombrado persistente.

```mermaid
flowchart LR
  B[Browser local] -->|HTTP local 127.0.0.1:18080| T[Túnel SSH cifrado]
  T -->|127.0.0.1:80| N[Nginx: estáticos + proxy /api]
  N -->|127.0.0.1:8080| S[Spring Boot / systemd]
  S -->|127.0.0.1:3306| M[(MySQL 8.4 / Docker Compose)]
  N --> F[React build / React Router]
```

Nginx, Spring Boot y la publicación MySQL enlazan exclusivamente loopback. Desde Internet solo se permite SSH con la regla existente del usuario; los sondeos desde el cliente encontraron bloqueados los puertos públicos 80, 3306 y 8080. El acceso de demostración se hace por túnel SSH. Spring corre con usuario de sistema sin privilegios, heap máximo de 512 MiB y límite de memoria de 900 MiB. MySQL tiene límite de 512 MiB y buffer pool de 256 MiB. Se creó un swapfile persistente de 1 GiB; en la verificación usó menos de 1 MiB.

La configuración reproducible se encuentra en [`../deploy/aws/`](../deploy/aws/), y los resultados ejecutados en [`evidence/task005/`](evidence/task005/). El JAR/Frontend son artefactos versionados por release bajo `/opt/credit-validation/releases/`; `/opt/credit-validation/current` selecciona la release activa. Credenciales se almacenan únicamente en `/etc/credit-validation/` con permisos de root y grupo del servicio. Docker conserva la base en el volumen `credit-validation-mysql-data`.
