# Requisitos

## Objetivo y alcance

Construir una aplicación full-stack para la recepción, validación y almacenamiento de solicitudes de crédito de personas naturales en Colombia. El producto no realiza evaluación crediticia, análisis de riesgo, cálculo de capacidad de endeudamiento ni aprobación. La finalización administrativa está fuera del alcance.

## Requisitos funcionales del backend

- CRUD completo de personas y solicitudes; permitir eliminar individualmente y eliminar todas las solicitudes.
- Las personas pueden existir sin solicitudes; cada solicitud debe referenciar una persona existente.
- Consultar los 33 departamentos DIVIPOLA (incluyendo Bogotá D.C.), los 1.103 registros clasificados `Municipio` por departamento y estados civiles con etiqueta en español. Catálogos y validación de persona deben excluir los 18 registros `Área no municipalizada` y el registro `Isla`; peticiones directas de creación/actualización que usen esos códigos se rechazan. Es una limitación deliberada del alcance académico.
- Capturar, normalizar y validar reglas en [BUSINESS_RULES.md](BUSINESS_RULES.md); el backend es autoridad final.
- Las nuevas solicitudes se crean `ACTIVE`; una persona no puede tener más de una solicitud activa simultánea.
- API REST OpenAPI y errores estructurados en español.
- Autenticación, autorización, usuarios/roles/permisos, búsquedas y filtros quedan fuera del alcance.

## Requisitos de calidad y tecnología

- Arquitectura monolítica en capas y cliente-servidor desacoplado.
- Backend: Java 21, Spring Boot, Maven, Spring Data JPA y Jakarta Bean Validation.
- Base de datos: MySQL; persistencia transaccional.
- Frontend: React, Vite y Bootstrap, responsivo y en español.
- OpenAPI/Swagger, JUnit 5, Mockito, Postman, Docker Compose y Git.
- Usar `BigDecimal` para moneda; identificaciones y códigos postales como cadenas.
- Usar ORM/repositorios parametrizados para persistencia.
- Usar exclusivamente datos ficticios en demostraciones y pruebas.

## Requisitos académicos

Los entregables y criterios verificables están detallados en [ACA_REQUIREMENTS.md](ACA_REQUIREMENTS.md): diagramas, cuatro vistas integradas, pruebas Postman y automatizadas, evidencias, despliegue gratuito, trazabilidad Git, informe PDF y video de hasta cinco minutos.
