# Revisión y decisión final DIVIPOLA

## Fuente y versión

Fuente: DANE, archivo oficial [DIVIPOLA Municipios](https://geoportal.dane.gov.co/descargas/divipola/DIVIPOLA_Municipios.xlsx), versión octubre de 2026, actualizado al 30 de octubre de 2026. La copia original preservada para trazabilidad está en `backend/src/main/resources/catalogs/source/DIVIPOLA_Municipios_octubre_2026.xlsx`. El extracto procesable está en `backend/src/main/resources/catalogs/divipola-2026.csv` e incluye la clasificación exacta publicada por DANE.

SHA-256 de la copia original: `725eff7fa0dabf4c6f07399f37090aaa8fe3ea13015bebeffec76fc19a7a5f40`.

## Decisión aprobada

- Conservar los 33 departamentos del catálogo, incluyendo Bogotá D.C.
- Exponer exclusivamente los 1.103 registros clasificados `Municipio`.
- Excluir de los catálogos y de las validaciones de creación y actualización 18 `Área no municipalizada` y un registro `Isla`.
- Mantener las 1.122 filas de fuente y su clasificación en persistencia, sin borrar datos; filtrar las consultas y las validaciones mediante `division_type = 'Municipio'`.
- Rechazar por la API los códigos excluidos aunque se envíen directamente sin consultar el catálogo.

La exclusión de las 19 áreas es una limitación deliberada del alcance académico y no una regla de residencia ni una valoración sobre esos territorios. No se alteraron otras reglas de negocio.

## Las 19 áreas excluidas

Áreas no municipalizadas: `91263` El Encanto; `91405` La Chorrera; `91407` La Pedrera; `91430` La Victoria; `91460` Mirití-Paraná; `91530` Puerto Alegría; `91536` Puerto Arica; `91669` Puerto Santander; `91798` Tarapacá; `94883` San Felipe; `94884` Puerto Colombia; `94885` La Guadalupe; `94886` Cacahual; `94887` Pana Pana; `94888` Morichal; `97511` Pacoa; `97777` Papunahua; `97889` Yavaraté.

Isla: `88001` San Andrés. El propio archivo del DANE indica en nota que San Andrés no se cataloga como municipio.

## Verificación

- Archivo de fuente: 1.122 filas territoriales, de las cuales 1.103 `Municipio`, 18 `Área no municipalizada` y una `Isla`.
- API contra MySQL: 33 departamentos; 1.103 municipios expuestos; Bogotá `11001` incluida; códigos de municipios de cinco dígitos con prefijo de su departamento.
- Las 19 divisiones excluidas se intentaron enviar mediante POST y PUT directo de persona; los 38 intentos se rechazaron con HTTP 400.
- Auditoría MySQL: 1.122 filas persistidas con clasificación, cero códigos malformados y cero referencias a departamentos inexistentes.
- Newman: petición de municipios de San Andrés verifica que `88001` no se exponga y que `88564` (Providencia) permanezca como Municipio.

Los resultados reproducibles están en [`evidence/task002_mysql_api.log`](evidence/task002_mysql_api.log), [`evidence/task002_mysql_schema.txt`](evidence/task002_mysql_schema.txt), [`evidence/task002_mysql_divipola_migration.log`](evidence/task002_mysql_divipola_migration.log) y [`evidence/task002_postman_mysql.json`](evidence/task002_postman_mysql.json).
