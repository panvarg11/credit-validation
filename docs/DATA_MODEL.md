# Modelo de datos

## Entidades y relación

- **Person:** identidad y datos personales/de contacto. El par `(document_type, document_number)` es único en esta entidad.
- **CreditApplication:** datos de solicitud y financieros, asociada obligatoriamente a una persona.
- **Department:** código DIVIPOLA y nombre de departamento.
- **Municipality:** código DIVIPOLA, nombre, tipo publicado por DANE y referencia a Department; los catálogos y validadores aceptan únicamente tipo `Municipio`.
- Relación uno a muchos: una persona puede tener varias solicitudes históricas; como máximo una puede estar `ACTIVE` a la vez.

```mermaid
erDiagram
  PERSON ||--o{ CREDIT_APPLICATION : submits
  DEPARTMENT ||--o{ MUNICIPALITY : contains
  DEPARTMENT ||--o{ PERSON : residence
  MUNICIPALITY ||--o{ PERSON : residence
  PERSON {
    bigint id PK
    string document_type
    string document_number
    string first_name
    string last_name
    date birth_date
    string address
    string department_code
    string municipality_code
    string marital_status
    string postal_code "optional"
  }
  DEPARTMENT {
    string code PK
    string name
  }
  MUNICIPALITY {
    string code PK
    string name
    string division_type
    string department_code FK
  }
  CREDIT_APPLICATION {
    bigint id PK
    bigint person_id FK
    bigint active_person_id UK "nullable; only ACTIVE"
    decimal monthly_income
    decimal monthly_expenses
    int dependents
    decimal requested_amount
    string status
    instant created_at
  }
```

El diagrama refleja las entidades y restricciones implementadas. Person referencia por separado Department y Municipality; el servicio verifica que ambos códigos correspondan. `active_person_id` permite la restricción única concurrente para solicitudes activas.

## Restricciones y tipos

- Unicidad de identificación en `Person`, no en `CreditApplication`.
- `CreditApplication.person_id` requerido.
- Valores monetarios como decimal de precisión adecuada y `BigDecimal` en Java.
- Identificación y código postal como cadenas para preservar formato.
- Estados internos `ACTIVE` y `COMPLETED`; no se implementa transición a completado.
- Índice único en `credit_applications.active_person_id` y `CHECK` que exige igualdad con `person_id` para `ACTIVE`; para `COMPLETED`, `active_person_id` debe ser `NULL`.

Los montos usan `DECIMAL(13,2)`/`BigDecimal`; tiempo de creación usa `Instant` en UTC. Identificación y postal code son cadenas. La combinación `(document_type, document_number)` tiene restricción única `uk_person_document`; existe índice `idx_person_municipality`. CreditApplication tiene índices `idx_application_person`, `idx_application_created_at` y restricción única `uk_active_application_person`. No hay operación para cambiar el estado a `COMPLETED`.

## Catálogo territorial

Departamentos y divisiones territoriales provienen de DIVIPOLA del DANE, versión octubre de 2026, publicada en el [archivo oficial de municipios DIVIPOLA](https://geoportal.dane.gov.co/descargas/divipola/DIVIPOLA_Municipios.xlsx). El backend conserva las 1.122 filas de fuente con su clasificación en `municipalities` para trazabilidad, incluidos 1.103 `Municipio`, 18 `Área no municipalizada` y una `Isla`; la API y la validación de escrituras aceptan exclusivamente `Municipio`. Se conservan los 33 departamentos y Bogotá D.C. El XLSX original está en `backend/src/main/resources/catalogs/source/`. La exclusión de las otras 19 áreas es una limitación deliberada del alcance académico. Ver [revisión DIVIPOLA](DIVIPOLA_REVIEW.md).
