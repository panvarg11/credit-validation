# Credit Validation

**Sistema web de validación de datos para solicitudes de crédito** es un proyecto académico de Ingeniería Web de la Corporación Unificada Nacional de Educación Superior (CUN). Recibe datos de personas naturales, valida reglas funcionales y almacena solicitudes de crédito de demostración.

> La aplicación no evalúa riesgo ni capacidad de endeudamiento y no aprueba créditos. Está diseñada para el alcance académico y datos ficticios; no es un sistema financiero listo para producción.

## Funcionalidades

- Cuatro vistas: Inicio, Registro, Listado y Detalle/edición/eliminación.
- CRUD de `Person` y `CreditApplication`, con una relación uno a muchos.
- Validación de edad, identificación, nombres, dirección, catálogos DIVIPOLA, estados civiles y campos financieros.
- Máximo una solicitud `ACTIVE` por persona, incluso ante concurrencia.
- Catálogo de 33 departamentos y 1.103 municipios según la cobertura académica documentada.
- API REST de 15 operaciones, documentada con Swagger/OpenAPI.
- Interfaz responsive verificada a 360, 768 y 1440 px.

## Arquitectura y tecnologías

Aplicación cliente-servidor desacoplada: React/Vite sirve la SPA; Spring Boot organiza controladores, validación, servicios y repositorios JPA; MySQL persiste los datos. Docker Compose permite iniciar MySQL localmente.

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, Vite 8, React Router, Bootstrap 5, Fetch |
| Backend | Java 21, Spring Boot 3.5, Maven, Spring Data JPA, Jakarta Bean Validation |
| Persistencia | MySQL 8.4; H2 para algunas pruebas aisladas |
| Contrato y calidad | OpenAPI/Swagger, JUnit 5, Mockito, Vitest, React Testing Library, ESLint, Playwright, Newman |
| Entorno | Docker Compose, Nginx, systemd, AWS EC2 |

El diagrama lógico está en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) y el modelo relacional en [docs/DATA_MODEL.md](docs/DATA_MODEL.md).

## Estructura

```text
backend/                 API Spring Boot, Maven, Compose, scripts y colección Postman
frontend/                SPA React/Vite, pruebas y documentación local
deploy/aws/              Instalación, actualización y verificaciones de EC2
docs/                    Requisitos, arquitectura, decisiones, QA y entrega académica
docs/evidence/           Índice y evidencias técnicas y visuales auditadas
```

## Requisitos

- JDK 21.
- Node.js compatible con Vite 8 y npm.
- Docker Engine y Docker Compose plugin para MySQL.
- Newman solo para ejecutar la colección Postman; Chrome del sistema para E2E.

## Ejecución local

Desde la raíz, crea la configuración privada de Compose a partir de la plantilla y define dos contraseñas locales distintas:

```bash
cp backend/.env.example backend/.env
# Edita backend/.env con credenciales locales privadas.
cd backend
docker compose up -d mysql
export DB_URL='jdbc:mysql://127.0.0.1:3306/credit_validation?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export DB_USERNAME=credit_user
export DB_PASSWORD='<tu-contraseña-local>'
./mvnw spring-boot:run
```

En otra terminal:

```bash
cd frontend
npm ci
npm run dev
```

Abre `http://localhost:5173`. Swagger UI queda disponible en `http://127.0.0.1:8080/swagger-ui.html` y el documento OpenAPI en `http://127.0.0.1:8080/v3/api-docs`. Las propiedades de Frontend y Backend se describen en [frontend/README.md](frontend/README.md) y [backend/src/main/resources/application.yml](backend/src/main/resources/application.yml).

## Pruebas

Resultados consolidados en [docs/QA_REPORT.md](docs/QA_REPORT.md) e indexados en [docs/evidence/README.md](docs/evidence/README.md): Maven 13/13 (incluye dos pruebas de CORS), Vitest 26/26, 235 comprobaciones API/MySQL, Newman 22/22 y 25 escenarios E2E. Chrome real verificó CRUD en AWS por túnel, y MySQL conservó registros sintéticos tras reiniciar Backend y base de datos; se limpiaron al finalizar. Responsive se revisó a 360/768/1440 px. Las ejecuciones previas de 11 pruebas Maven se conservan como evidencia histórica; el total actual es 13.

```bash
(cd backend && ./mvnw verify)
(cd frontend && npm ci && npm test && npm run lint && npm run build)
```

La colección está en [backend/postman/credit-validation.postman_collection.json](backend/postman/credit-validation.postman_collection.json). Ejecuta Newman cuando Backend y MySQL estén disponibles:

```bash
npx --yes newman run backend/postman/credit-validation.postman_collection.json
```

## Despliegue AWS

TASK-005 desplegó Frontend, Backend y MySQL en una EC2 existente en `us-east-1` (N. Virginia), Ubuntu Server 24.04 LTS, `t3.small` (2 vCPU, 2 GiB RAM), con volumen raíz de 20 GiB gp3 cifrado. Nginx sirve la SPA y actúa como proxy; Spring Boot corre como servicio systemd y MySQL en Docker Compose. Los tres servicios de aplicación se enlazan a loopback. No se crearon recursos AWS adicionales. La instancia usa créditos de CPU Standard y swap persistente de 1 GiB.

El acceso en navegador se verificó mediante túnel SSH en el puerto local 18080. Configura localmente `EC2_HOST`, `EC2_USER` y `SSH_KEY`; sus valores privados no se guardan en el repositorio:

```bash
ssh -i "$SSH_KEY" -N -L 127.0.0.1:18080:127.0.0.1:80 \
  "$EC2_USER@$EC2_HOST"
```

Abre `http://127.0.0.1:18080`. Los pasos reproducibles, topología y límites económicos están en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) y [docs/CLOUD_COSTS.md](docs/CLOUD_COSTS.md). No se afirma gratuidad indefinida: hay créditos promocionales con vencimiento y una tarifa pública indicativa después de la cobertura aplicable.

La corrección de CORS conserva `Host` y los encabezados reenviados en Nginx y configura Spring para interpretarlos. El despliegue permite únicamente el origen local documentado del túnel; Chrome verificó altas, consultas, ediciones y borrados, y un origen no autorizado continuó recibiendo HTTP 403. Ese rechazo de origen no es autenticación ni autorización de usuarios, que permanecen fuera del alcance. Resultados y reproducción: [evidence/task005-fix001](docs/evidence/task005-fix001/README.md).

## Evidencias y entrega académica

- [Índice de evidencias](docs/evidence/README.md)
- [Informe académico editable](docs/delivery/INFORME_ACADEMICO.md) y [PDF](docs/delivery/INFORME_ACADEMICO.pdf); [guía para regenerar el PDF](docs/delivery/BUILD_REPORT.md)
- [Guion de sustentación](docs/delivery/VIDEO_SCRIPT.md)
- [Checklist de grabación](docs/delivery/VIDEO_CHECKLIST.md)
- [Requisitos académicos y matriz de cumplimiento](docs/ACA_REQUIREMENTS.md)
- [Checklist de entrega final](docs/delivery/FINAL_DELIVERY_CHECKLIST.md)

## Limitaciones

- No implementa autenticación ni autorización. Por tanto, tampoco implementa 401/403 asociados a identidad y roles; es una desviación académica explicitada en la matriz. Un 403 CORS solo rechaza un origen web no permitido y no controla identidad ni permisos.
- El catálogo aplica la delimitación académica de DIVIPOLA descrita en [docs/DIVIPOLA_REVIEW.md](docs/DIVIPOLA_REVIEW.md).
- Los datos de demostración deben ser ficticios. El producto no debe manejar información personal o financiera real.
- El acceso Cloud de demostración requiere SSH; el docente verá el video y no accederá directamente al servidor.
- Video de sustentación: pendiente de grabación y publicación por el estudiante. El informe PDF no depende de ese enlace y no incorpora URL ni marcador de YouTube.

## Publicación GitHub

El repositorio público está en [panvarg11/credit-validation](https://github.com/panvarg11/credit-validation), rama `main`. La publicación inicial verificada corresponde al commit `80e401d7d145bc6571a6aaa68423b5d63275664a`; las correcciones finales se registran en un commit posterior de `main`. Los detalles están en [GITHUB_PUBLICATION.md](GITHUB_PUBLICATION.md).

## Referencias del proyecto

- [Repositorio GitHub](https://github.com/panvarg11/credit-validation)
- [Requisitos funcionales](docs/REQUIREMENTS.md), [reglas de negocio](docs/BUSINESS_RULES.md), [plan de pruebas](docs/TEST_PLAN.md)
- [Informe QA](docs/QA_REPORT.md), [progreso](docs/PROGRESS.md), [decisiones](docs/DECISION_LOG.md)
