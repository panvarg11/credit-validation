# Registro de decisiones

## Aprobadas por la especificación

- Aplicación académica para recibir, validar y almacenar solicitudes; fuera de alcance evaluación de riesgo, capacidad, aprobación y finalización administrativa.
- Arquitectura monolítica en capas, cliente-servidor desacoplado y stack obligatorio documentado en [REQUIREMENTS.md](REQUIREMENTS.md).
- Reglas funcionales aprobadas documentadas en [BUSINESS_RULES.md](BUSINESS_RULES.md).

## Decisiones de TASK-002

| Tema | Estado | Nota |
|---|---|---|
| Proveedor Cloud | Resuelto en TASK-005 | Se reutilizó la instancia EC2 existente de AWS; no se crearon recursos adicionales. |
| Autenticación/autorización | Fuera de alcance | TASK-002 definitiva las excluye junto con Spring Security y gestión de identidades. |
| Protección CRUD con control de acceso | Fuera de alcance | No se implementan controles de acceso, roles ni permisos. |
| Eliminación de solicitudes | Aprobada | Borrado físico individual y masivo; la persona se conserva. |
| Eliminación de personas con solicitudes | Implementada | Responde `409 Conflict`; no elimina solicitudes en cascada. |
| Creación de solicitudes | Aprobada | Requiere `personId` existente; máximo una activa por persona. |
| Catálogo territorial | Aprobada | DIVIPOLA DANE, octubre de 2026, empaquetado local. |
| Clasificación territorial expuesta | Aprobada en TASK-002-FIX-002 | Exponer solo los 1.103 registros de tipo `Municipio`; conservar los 33 departamentos, incluida Bogotá D.C.; excluir 18 `Área no municipalizada` y una `Isla` de catálogos y validación de escrituras. Limitación deliberada del alcance académico. Conservar el XLSX oficial y el tipo publicado por DANE para trazabilidad. Ver [revisión DIVIPOLA](DIVIPOLA_REVIEW.md). |

La exclusión de autenticación es una instrucción explícita de alcance para esta etapa. La decisión pendiente sobre proveedor Cloud quedó resuelta en TASK-005.

## Decisiones de TASK-003

| Tema | Decisión | Motivo / efecto |
|---|---|---|
| Cliente HTTP | Fetch API nativa | Evita una dependencia de transporte; el servicio central traduce errores de red y respuestas del Backend al formato de interfaz en español. |
| Solicitud asociada a persona | Para una persona nueva, el cliente crea primero Person y luego CreditApplication con su `personId`; para persona existente, solo envía `personId` y los cuatro campos financieros. | Respeta los DTOs existentes y no actualiza los datos personales al registrar una solicitud. Si falla el segundo POST, se informa que la persona permanece almacenada. |
| Rutas | `/`, `/register`, `/records` y `/records/:entityType/:id` | Implementan las cuatro vistas aprobadas sin añadir módulos funcionales. |
| Catálogos | Carga desde `/api/catalogs`; municipios bajo demanda por departamento | No se duplica DIVIPOLA en el cliente y se limita a los municipios publicados por el Backend. |

## Decisiones de TASK-004

| Tema | Decisión / estado | Motivo / efecto |
|---|---|---|
| Análisis estático Frontend | ESLint y reglas React Hooks configurados. La regla `react-hooks/set-state-in-effect` se deshabilita con nota local. | El cliente usa efectos para comenzar lecturas API cancelables y actualizar indicadores de carga; el resto del paquete React Hooks recomendado permanece activo. |
| E2E | Playwright con Chrome del sistema, Frontend/Backend/MySQL reales. | E2E-024 usa un abort de red controlado solo para probar el mensaje de indisponibilidad; no reemplaza escenarios funcionales reales. |
| CORS de desarrollo | Conservar `http://localhost:5173` predeterminado. | Un origen diferente recibió 403 de CORS; Playwright utiliza el origen local documentado. No se amplió la lista para acomodar el runner. |
| Interfaz local de escucha | Backend y publicaciones de puertos MySQL predeterminadas enlazan `127.0.0.1`; `SERVER_ADDRESS` permite configurar otro bind cuando un despliegue lo requiera. | QA detectó que los puertos estaban enlazados a todas las interfaces pese a no tener autenticación. La corrección limita la configuración local sin añadir autorización. |
| 401/403 académicos | `OUT_OF_SCOPE` por decisión TASK-002; desviación registrada en ACA_REQUIREMENTS y QA_REPORT. | No implementar ni fingir autenticación/autorización en QA. Un 403 CORS no representa control de acceso por usuario. |
| Seguridad/datos | Usar únicamente datos ficticios; no usar la API sin autenticar para datos reales. | Autenticación permanece fuera del alcance; TASK-005 desplegó la API solo en loopback y habilitó acceso demo por SSH tunnel. |
| Ambiente QA | Compose usa su volumen de verificación existente y un esquema QA nuevo; sin borrar volumen. | Aislar la regresión de bases locales o preexistentes. |

## Decisiones de TASK-005

| Tema | Decisión | Motivo / efecto |
|---|---|---|
| Proveedor Cloud | AWS EC2 existente en `us-east-1`; identificador omitido de documentación publicable. | Se reutiliza la instancia del usuario; no se crearon recursos AWS adicionales. |
| Acceso web | Nginx, Backend y MySQL solo enlazan loopback. Navegador por túnel SSH local hacia Nginx. | Conserva HTTP, Spring Boot y MySQL fuera de Internet; no cambia el Security Group ni las reglas SSH. |
| MySQL | Imagen oficial `mysql:8.4`, Compose y volumen Docker persistente `credit-validation-mysql-data`. | Mantiene la versión mayor 8.4 y almacenamiento en la instancia existente. Puerto host `127.0.0.1:3306`. |
| Credenciales | Generadas con `openssl rand -hex 32` en EC2; archivos `/etc/credit-validation/mysql.env` (0600 root) y `backend.env` (0640 root:credit-validation). | Ningún secreto se transfiere desde el cliente ni se versiona. Backend usa `credit_user`, no `root`. |
| Recursos | Java 21 `-Xms128m -Xmx512m -XX:MaxMetaspaceSize=192m`, límite systemd 900 MiB; MySQL `mem_limit: 512m`, buffer pool 256 MiB, máximo 40 conexiones. Swap persistente de 1 GiB. | Ajuste para 2 GiB de RAM. La verificación mostró 923 MiB disponibles y aproximadamente 568 KiB de swap usado durante carga de prueba. |
| Costo | Se conserva el plan y saldo que reportó el usuario; no se contrató ni habilitó otro servicio. Se documenta el precio público indicativo y el saldo debe consultarse en Billing. | Las cuotas/credits aplicables y el saldo efectivo dependen de la cuenta; no se accedió a AWS Billing desde esta sesión. Ver [costos y fuentes](evidence/task005/README.md#costo-y-alcance). |

## TASK-005-FIX-001 — CORS del túnel SSH

| Tema | Decisión | Motivo / efecto |
|---|---|---|
| Origen autorizado del despliegue | Permitir únicamente `http://127.0.0.1:18080` en el Backend EC2. | Es el origen local fijo que carga la SPA por el túnel documentado. No se usa wildcard y el origen de desarrollo `localhost:5173` no se necesita en producción. |
| Contexto del proxy | Nginx reenvía Host con puerto y `X-Forwarded-Host`/`X-Forwarded-Proto`; Spring usa estrategia `framework`. | Conserva la autoridad del navegador que el listener remoto en loopback no puede inferir desde `$host`/`$scheme`. |

La causa operativa confirmada fue un origen de túnel ausente en la configuración efectiva, junto con el puerto perdido en el Host proxied y la falta de tratamiento de encabezados reenviados. Un HTTP 403 CORS identifica un origen web rechazado; no es 403 de autorización. Autenticación/autorización de usuarios sigue fuera del alcance aprobado.

## Supuestos de esta tarea

- El repositorio estaba vacío salvo por `.git` al iniciar TASK-001.
- El esquema conceptual de [DATA_MODEL.md](DATA_MODEL.md) se implementa con claves `BIGINT`, códigos DIVIPOLA y documentos como cadenas, moneda `DECIMAL(13,2)`, índice único para solicitud activa y `CHECK` de consistencia de `active_person_id`.

## Decisiones TASK-006 — Final Delivery

| Tema | Decisión / estado | Motivo / efecto |
|---|---|---|
| Datos de portada | Mario Pantoja Vargas; Pedro Daniel Ospina Arias; CUN; programa Ingeniería de Sistemas; asignatura Ingeniería Web; ACA; entrega 29-12-2026. | Datos definitivos proporcionados para la portada; responsabilidades del único integrante descritas sin añadir datos académicos. |
| Video | No incluir URL ni marcador de YouTube en el informe. | Guion y checklist permanecen como entregables independientes; PDF no se condiciona al video. |
| Cuenta y precios AWS | Separar la pantalla estimada informada de consumo real y créditos. | No se obtuvo Cost and Usage Report ni lectura privada de Billing. Tarifas indicativas provienen de fuentes oficiales. |
| IP e identificador EC2 | Eliminar de archivos publicables y parametrizar host en scripts. Conservar copia original local ignorada por Git. | Reduce divulgación de infraestructura y mantiene evidencia fuente fuera del conjunto publicable. |
| Credenciales locales | Compose y Spring requieren variables privadas; se añadió `.env.example` con placeholders. | No versionar contraseñas ni depender de valores predeterminados publicados. |
| Estado Git/GitHub | Estado histórico: el primer intento de publicación no pudo autenticar. Estado actualizado: `main` y `origin/main` sincronizadas en `80e401d7d145bc6571a6aaa68423b5d63275664a`, remoto SSH oficial. | La publicación la realizó el estudiante desde terminal; no hubo force push ni cambio de visibilidad. El bloqueo de autenticación quedó resuelto y no es vigente. |
| Estado TASK-006 | `IN PROGRESS`; FIX-001, FIX-002 y FIX-003 completadas. | Publicación GitHub verificada y revisión documental publicada. Falta grabación/publicación del video; el informe no incluye URL ni marcador. |
