SELECT 'catalog_counts' AS check_name,
       (SELECT COUNT(*) FROM departments) AS departments,
       (SELECT COUNT(*) FROM municipalities) AS divipola_records,
       (SELECT COUNT(*) FROM municipalities WHERE division_type='Municipio') AS exposed_municipality_records,
       (SELECT COUNT(*) FROM municipalities WHERE division_type='Área no municipalizada') AS excluded_non_municipalized_areas,
       (SELECT COUNT(*) FROM municipalities WHERE division_type='Isla') AS excluded_islands,
       (SELECT COUNT(*) FROM municipalities WHERE department_code='11' AND code='11001') AS bogota_record,
       (SELECT COUNT(*) FROM municipalities m LEFT JOIN departments d ON d.code=m.department_code WHERE d.code IS NULL) AS orphan_municipalities,
       (SELECT COUNT(*) FROM municipalities WHERE code NOT REGEXP '^[0-9]{5}$' OR department_code NOT REGEXP '^[0-9]{2}$' OR LEFT(code,2)<>department_code) AS malformed_divipola_codes;

SHOW CREATE TABLE departments;
SHOW CREATE TABLE municipalities;
SHOW CREATE TABLE people;
SHOW CREATE TABLE credit_applications;

SELECT TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX, COLUMN_NAME, NON_UNIQUE
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA=DATABASE()
ORDER BY TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM information_schema.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA=DATABASE()
ORDER BY TABLE_NAME, CONSTRAINT_TYPE, CONSTRAINT_NAME;

SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;
