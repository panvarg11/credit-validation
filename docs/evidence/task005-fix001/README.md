# Evidencia TASK-005-FIX-001 — AWS CORS

Fecha de ejecución: 26–27 de diciembre de 2026 (America/Bogota). Se usó la EC2 existente, el túnel SSH documentado y exclusivamente información ficticia. La evidencia omite IP pública, host, identificador AWS, clave y credenciales.

## Causa raíz confirmada

Antes del cambio, el preflight real del navegador por el túnel respondió `403 Invalid CORS request`:

```http
OPTIONS /api/people
Origin: http://127.0.0.1:18080
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type
HTTP/1.1 403
Invalid CORS request
```

La configuración activa de Spring no tenía `CORS_ALLOWED_ORIGINS`, así que usaba el valor predeterminado de desarrollo `http://localhost:5173`. En Nginx, las ubicaciones `/api` usaban `proxy_set_header Host $host` y solo reenviaban `X-Forwarded-Proto`/`X-Forwarded-For`; `$host` omitía el puerto local `18080` que identifica el origen visible al navegador. Spring no tenía una estrategia de manejo de encabezados reenviados configurada. El Backend veía un origen diferente al contexto reconstruible desde el proxy y lo rechazaba.

## Corrección aplicada

- Nginx conserva el valor recibido en `Host` usando `$http_host`, incluido el puerto del túnel, y reenvía `X-Forwarded-Host` y `X-Forwarded-Proto` en las ubicaciones API y Swagger.
- Spring Boot usa `server.forward-headers-strategy: framework`.
- El script de activación preserva el archivo de entorno privado y fija `CORS_ALLOWED_ORIGINS` a `http://127.0.0.1:18080`. No se admite `*`.
- `setup-ec2.sh` inicializa el mismo origen. El despliegue versionado aplica y reinicia la configuración en la instancia existente.

Después del despliegue, el preflight válido respondió `200` y un origen externo de prueba respondió `403 Invalid CORS request`. El navegador de origen mismo no necesita `Access-Control-Allow-Origin` en la respuesta; Chrome completó las operaciones sin rechazo CORS.

## Verificaciones ejecutadas

| Verificación | Resultado |
|---|---|
| Reproducción anterior por túnel | 403, reproducido antes del cambio |
| Preflight del túnel después del cambio | HTTP 200 |
| Preflight de `https://unapproved.example` | HTTP 403 |
| Maven | 13 pruebas, 0 fallos, 0 errores |
| Vitest | 26 pruebas, 0 fallos |
| ESLint y build Vite | Aprobados |
| Chrome real por túnel | Inicio, registro, listado, detalle persona, detalle solicitud y Swagger: HTTP 200 |
| Catálogos desde navegador | 33 departamentos, municipios de Bogotá, 6 estados civiles y 4 tipos de documento cargados |
| Escrituras desde Chrome | Registro y actualización de persona/solicitud aprobados; duplicidad activa rechazada con 409; edad menor de 18 rechazada |
| Borrado sintético | Solicitud y persona eliminadas; limpieza aprobada |
| Persistencia | Tras reiniciar MySQL y Spring, persona y solicitud se consultaron con HTTP 200; limpieza aprobada |
| Red | Nginx `127.0.0.1:80`, Backend `127.0.0.1:8080`, MySQL `127.0.0.1:3306`; sondeos públicos 80/3306/8080 bloqueados |
| Limpieza final | Cero personas y cero solicitudes de prueba en MySQL |

Chrome capturó el resultado resumido en [browser-cors-smoke.json](browser-cors-smoke.json). Los sondeos de CORS están en [cors-probes.txt](cors-probes.txt), la lectura después del reinicio en [persistence-after-restart.json](persistence-after-restart.json) y los listeners/sondeos públicos en [network-check.txt](network-check.txt). El script de Chrome está en `frontend/scripts/aws-cors-browser-smoke.mjs`; la prueba automatizada Spring de permitir/rechazar está en `backend/src/test/java/co/edu/cun/creditvalidation/config/WebConfigurationTest.java`.

## Estado

Sin defectos abiertos de esta corrección. Se conserva la exposición de red existente y no se modificaron Security Groups, datos persistentes fuera de los registros sintéticos creados/limpiados ni recursos AWS.
