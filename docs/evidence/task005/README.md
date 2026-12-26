# Evidencias TASK-005 — despliegue AWS

**Fecha de ejecución:** 26 de diciembre de 2026 (America/Bogota).  
**Instancia existente:** identificador omitido de la copia publicable, us-east-1, Ubuntu Server 24.04 LTS, x86_64, t3.small.  
**Resultado:** Frontend, Backend, MySQL y Nginx desplegados y comprobados por SSH. No se crearon recursos AWS adicionales.

## Arquitectura y acceso

- Nginx sirve frontend/dist y hace proxy /api a Spring Boot.
- Spring Boot 3.5.6 corre con Java 21 como usuario de sistema credit-validation y escucha en loopback :8080.
- MySQL 8.4 corre en Docker Compose; volumen persistente credit-validation-mysql-data; publicación 127.0.0.1:3306.
- Nginx escucha exclusivamente 127.0.0.1:80. Se accede desde el equipo local con un túnel SSH; no se expusieron HTTP, Spring ni MySQL a Internet.
- Las credenciales se generaron dentro de EC2 con OpenSSL, no se copiaron al cliente ni al repositorio. mysql.env es root:root 0600; backend.env es root:credit-validation 0640. Backend se conecta como credit_user.
- Directorios remotos: releases /opt/credit-validation/releases/, enlace activo /opt/credit-validation/current, configuración /opt/credit-validation/infra/, secretos /etc/credit-validation/ y logs /var/log/credit-validation/.

## Resultados ejecutados

| Área | Resultado | Evidencia |
|---|---|---|
| Backend y artefacto | Maven Wrapper/JDK 21: 11 pruebas, 0 fallos/errores; build SUCCESS. | [maven-verify.log](maven-verify.log) |
| Dependencias Frontend | npm ci: 228 paquetes instalados desde el lockfile. | [npm-ci.log](npm-ci.log) |
| Frontend | Vitest 26/26; build Vite completo con API relativa /api. | [frontend-tests.log](frontend-tests.log), [frontend-build.log](frontend-build.log) |
| Servicios EC2 | Java 21, Docker Engine, Compose, Nginx y MySQL saludables; todos activos. | [ec2-component-verification.txt](ec2-component-verification.txt) |
| Red | Nginx 127.0.0.1:80, Backend [::ffff:127.0.0.1]:8080, MySQL 127.0.0.1:3306. Puertos públicos 80/3306/8080 bloqueados desde el cliente. | [ec2-component-verification.txt](ec2-component-verification.txt), [public-port-check.txt](public-port-check.txt) |
| Contrato y catálogo | 15 operaciones OpenAPI; 33 departamentos. Home, registro, listado, API y OpenAPI respondieron 200. | [ec2-component-verification.txt](ec2-component-verification.txt) |
| API AWS + MySQL | Newman: 22 requests, 22 aserciones, 0 fallos. Incluye alta/edición/eliminación sintéticas y validaciones/conflictos. | [newman-aws.log](newman-aws.log), [newman-aws.json](newman-aws.json) |
| Navegador | Chrome probó inicio, registro, listado y detalle de las dos entidades; 0 errores JS. 1440 y 360 px sin overflow. | [browser-smoke.json](browser-smoke.json), [browser-smoke.log](browser-smoke.log) y capturas abajo |
| Persistencia real | Se crearon Person y CreditApplication sintéticas, se reinició el contenedor MySQL y luego credit-validation.service; ambas consultas dieron HTTP 200 y las filas se eliminaron. | [persistence-after-restart.json](persistence-after-restart.json) |
| Limpieza | Conteo MySQL final: 0 personas y 0 solicitudes de prueba. | [ec2-component-verification.txt](ec2-component-verification.txt) |

Capturas de navegador con datos sintéticos: [home-1440px.png](home-1440px.png), [register-1440px.png](register-1440px.png), [register-360px.png](register-360px.png), [person-detail-1440px.png](person-detail-1440px.png), [application-detail-1440px.png](application-detail-1440px.png).

## Recursos y capacidad

En la comprobación final, free reportó 1.9 GiB de RAM y 918 MiB disponibles, disco raíz de 19 GiB con 14 GiB libres, y swap persistente de 1 GiB con menos de 1 MiB usado. Spring Boot se limitó a heap 512 MiB y memoria systemd 900 MiB; MySQL usa 512 MiB como límite y 256 MiB de buffer pool. El swap moderado se agregó para reducir riesgo de OOM durante picos, no para aumentar el rendimiento.

No se cambió el tipo de instancia ni el volumen EBS. apt-get upgrade aplicó actualizaciones disponibles de Ubuntu 24.04; no se hizo upgrade de release ni se reinició la instancia.

## Costo y alcance

Los datos reportados de AWS Free Plan, USD 100.00 de créditos disponibles, USD 0.00 de facturación estimada y “No data” corresponden a lo que el usuario observó el 26 de diciembre de 2026. No son una lectura independiente de consumo real ni prueban que los cargos de infraestructura fueran nulos. La estimación pública bruta (EC2, gp3 y IPv4) es aproximadamente USD 20.43/mes, antes de créditos, tráfico e impuestos. Detalles, fechas y supuestos están en [`../../CLOUD_COSTS.md`](../../CLOUD_COSTS.md).

## Reproducción

Desde la raíz del repositorio, con JDK 21, Node/npm y la clave SSH local ya disponible:

~~~bash
export EC2_HOST='<hostname-o-ip-publica-de-ec2>'
export EC2_USER=ubuntu
export SSH_KEY='<ruta-local-a-clave-ssh>'
export JAVA_HOME=/ruta/al/jdk-21
export PATH="$JAVA_HOME/bin:$PATH"
./deploy/aws/deploy-ec2.sh
./deploy/aws/verify-ec2.sh
~~~

En una terminal aparte, abrir el túnel:

~~~bash
ssh -i "$SSH_KEY" -N \
  -L 127.0.0.1:18080:127.0.0.1:80 "$EC2_USER@$EC2_HOST"
~~~

Con el túnel arriba:

~~~bash
npx --yes newman run backend/postman/credit-validation.postman_collection.json \
  --env-var 'baseUrl=http://127.0.0.1:18080' \
  --reporters cli,json --reporter-json-export docs/evidence/task005/newman-aws.json

(cd frontend && node scripts/deployment-smoke.mjs)
python3 deploy/aws/verify-persistence.py
python3 deploy/aws/verify-public-ports.py
~~~

deployment-smoke.mjs y verify-persistence.py crean únicamente datos sintéticos y limpian sus registros. La prueba de persistencia reinicia el contenedor MySQL y el servicio Spring Boot, no la instancia EC2. verify-ec2.sh es de solo lectura.
