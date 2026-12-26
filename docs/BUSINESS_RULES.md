# Reglas de negocio aprobadas

Estas reglas son la fuente funcional aprobada. Los formatos de documento son genéricos y académicos, no requisitos legales oficiales.

| ID | Regla |
|---|---|
| RN-REQ-001 | Todos los campos son obligatorios excepto el código postal. |
| RN-AGE-001 | Edad mínima de 18 años, calculada mediante fecha de nacimiento. |
| RN-AGE-002 | Edad máxima de 120 años. No se admiten fechas futuras. |
| RN-ID-001 | Identificación única en `Person` por combinación de tipo y número de documento. |
| RN-ID-002 | Tipos permitidos: `CC`, `CE`, `PPT`, `PAS`. |
| RN-ID-003 | Formatos genéricos: CC y CE, de 1 a 10 dígitos; PPT, 7 dígitos; PAS, de 5 a 20 caracteres alfanuméricos. |
| RN-NOM-001 | Nombre de 1 a 100 caracteres; letras, tildes, diéresis, espacios internos, guiones y apóstrofes. Rechazar números, emojis y vacío. Eliminar espacios exteriores. |
| RN-APE-001 | Apellido con las mismas reglas del nombre. |
| RN-DIR-001 | Dirección de 5 a 200 caracteres; permitir caracteres habituales de direcciones colombianas. |
| RN-DEP-001 | Departamento elegido desde un catálogo basado en DIVIPOLA del DANE. |
| RN-CIU-001 | Municipio seleccionado exclusivamente entre los registros que DIVIPOLA del DANE clasifica como `Municipio`, versión octubre de 2026. Se conservan 1.103 municipios y los 33 departamentos, incluyendo Bogotá D.C. Se excluyen de catálogos y validación los 18 registros `Área no municipalizada` y el registro `Isla` (San Andrés). Esta exclusión es una limitación deliberada del alcance académico; no implica una conclusión sobre la residencia en esos territorios. |
| RN-CIU-002 | El municipio debe pertenecer al departamento seleccionado. |
| RN-CIV-001 | Estados civiles: `SINGLE`, `MARRIED`, `COMMON_LAW`, `DIVORCED`, `WIDOWED`, `SEPARATED`. |
| RN-POS-001 | Código postal opcional; si se informa, exactamente seis dígitos. |
| RN-ING-001 | Ingresos mensuales entre 0 y 1.000.000.000 COP. |
| RN-EGR-001 | Egresos mensuales entre 0 y 1.000.000.000 COP. |
| RN-CAR-001 | Personas a cargo: entero de 0 a 50. |
| RN-CRE-001 | Monto de crédito entre 1 y 10.000.000.000 COP. |
| RN-SOL-001 | Máximo una solicitud activa por persona, incluso ante peticiones concurrentes. |
| RN-SOL-002 | Toda solicitud nueva se crea con estado `ACTIVE`. |

## Límites explícitos

- Estados internos: `ACTIVE` y `COMPLETED`. No implementar transiciones a `COMPLETED`.
- No rechazar por egresos superiores a ingresos ni por capacidad económica insuficiente.
- Eliminar una solicitud no elimina su persona; esa persona puede registrar otra solicitud después.
- No eliminar una persona mientras tenga solicitudes asociadas; responder conflicto para preservar integridad referencial.
- No se habilita transición a `COMPLETED`; las solicitudes creadas son `ACTIVE`.

## Normalización

Los pasaportes se normalizan a mayúsculas antes de validar unicidad. Los documentos y códigos postales se almacenan como cadenas para conservar ceros iniciales.

## Catálogo territorial aprobado

La API expone únicamente filas clasificadas `Municipio` y rechaza cualquier otro código territorial tanto al crear como al actualizar una persona, incluso cuando la petición se envía directamente sin usar el catálogo. La fuente original y la revisión de integridad están documentadas en [DIVIPOLA_REVIEW.md](DIVIPOLA_REVIEW.md).
