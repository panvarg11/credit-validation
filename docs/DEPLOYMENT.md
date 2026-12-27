# Despliegue AWS

## Estado y alcance

TASK-005 está completada sobre una instancia EC2 existente. No se crearon recursos AWS adicionales, no se modificó la infraestructura y el usuario confirmó personalmente acceso mediante navegador y túnel SSH. El docente no accederá al servidor; la demostración se hará en video.

## Inventario

| Componente | Configuración verificada |
|---|---|
| Proveedor / región | Amazon Web Services, `us-east-1` (N. Virginia) |
| EC2 | `t3.small`, 2 vCPU, 2 GiB RAM, CPU credits Standard |
| Sistema | Ubuntu Server 24.04 LTS |
| Disco | 20 GiB gp3 cifrado |
| Web | Nginx, estáticos de React y proxy inverso a `/api` |
| API | Spring Boot/Java 21 como servicio systemd |
| Base de datos | MySQL 8.4 por Docker Compose y volumen persistente |
| Memoria auxiliar | Swap persistente de 1 GiB en disco de instancia |
| Acceso | SSH tunnel; puerto local 18080 hacia loopback remoto 80 |
| Recursos extra | Ninguno creado como parte del despliegue |

## Diagrama

```mermaid
flowchart LR
  B[Navegador local] -->|127.0.0.1:18080| T[Túnel SSH cifrado]
  T -->|loopback :80| N[Nginx: SPA y proxy /api]
  N -->|loopback :8080| S[Spring Boot / systemd]
  S -->|loopback :3306| M[(MySQL 8.4 / Compose)]
  N --> F[React build estático]
```

## Red, persistencia y credenciales

Los listeners de Nginx, Spring Boot y MySQL se restringen a loopback. Las verificaciones desde el cliente reportaron inaccesibles desde Internet los puertos 80, 3306 y 8080; el túnel SSH enlaza el puerto local `127.0.0.1:18080` con el Nginx remoto. El acceso depende de la regla SSH existente y de la clave privada conservada fuera del repositorio.

Spring Boot corre como usuario de sistema sin privilegios. El servicio mantiene releases y configuración en rutas de `/opt/credit-validation`; credenciales generadas en EC2 se encuentran en `/etc/credit-validation/`, separadas del código y con permisos restringidos. MySQL conserva datos en el volumen Docker `credit-validation-mysql-data`. La persistencia se comprobó al reiniciar MySQL y Spring Boot, consultar los registros sintéticos y eliminarlos.

## Ejecución de scripts

Los scripts de deploy y verificación no incluyen el host ni la clave privada. Defínelos en la sesión local:

```bash
export EC2_HOST='<hostname-o-ip-publica-de-ec2>'
export EC2_USER=ubuntu
export SSH_KEY='<ruta-local-a-clave-ssh>'
./deploy/aws/deploy-ec2.sh
./deploy/aws/verify-ec2.sh
```

Para abrir el túnel:

```bash
ssh -i "$SSH_KEY" -N -L 127.0.0.1:18080:127.0.0.1:80 \
  "$EC2_USER@$EC2_HOST"
```

La verificación remota de persistencia ejecuta reinicios de servicios; no se requiere volver a ejecutar para acreditar la evidencia existente. `verify-ec2.sh` consulta el estado de servicios, bindings, catálogo, OpenAPI y limpieza. `verify-public-ports.py` sondea 80/3306/8080. `verify-persistence.py` inserta y limpia exclusivamente datos ficticios.

## Evidencia

La evidencia de despliegue está indexada en [evidence/task005/README.md](evidence/task005/README.md): regresión previa, componentes, listeners, puertos, 22 aserciones Newman por túnel, pruebas de navegador, capturas desktop/móvil y persistencia después del reinicio. Esa evidencia se generó el 26 de diciembre de 2026. Se verificó también que el usuario pudo abrir la aplicación en un navegador por el túnel.

### Corrección CORS del túnel

La reproducción confirmó 403 en `OPTIONS /api/people`: el origen local del navegador no estaba permitido en Spring, Nginx pasaba `Host: $host` y perdía el puerto del túnel, y Spring no interpretaba encabezados reenviados. Ahora Nginx conserva `$http_host` y reenvía `X-Forwarded-Host`/`X-Forwarded-Proto`, Spring usa la estrategia `framework` y el entorno desplegado permite únicamente el origen documentado del túnel. El preflight válido pasó a HTTP 200 y un origen externo siguió rechazado con 403.

Con el túnel abierto, reproduce Chrome con `(cd frontend && node scripts/aws-cors-browser-smoke.mjs)`. La verificación de persistencia reinicia MySQL y Spring, consulta los registros sintéticos y los elimina: `EC2_HOST='<host>' EC2_USER=ubuntu SSH_KEY='<clave-local>' DEPLOYMENT_BASE_URL=http://127.0.0.1:18080 python3 deploy/aws/verify-persistence.py`. `verify-public-ports.py` prueba 80/3306/8080 desde el cliente y `verify-ec2.sh` valida listeners, servicios y conteos. Resultados: [`evidence/task005-fix001/README.md`](evidence/task005-fix001/README.md).

## Límite económico

AWS Free Plan y créditos promocionales tienen vencimientos diferentes. La observación de consola del 26 de diciembre de 2026 mostró USD 100.00 disponibles, Estimated grand total USD 0.00 y “No data” para diciembre de 2026. Esto no prueba uso cero ni cobertura efectiva. La estimación bruta es aproximadamente USD 20.43/mes con supuestos documentados en [CLOUD_COSTS.md](CLOUD_COSTS.md); no incluye tráfico ni impuestos.

## Referencia privada que falta

No se adjuntaron capturas administrativas anonimizadas de Billing/Free Plan, saldo de créditos y periodo de diciembre de 2026. El índice de evidencia enumera esos artefactos pendientes. El acceso y la evidencia de funcionamiento de la aplicación ya existen; no se requiere publicar datos de cuenta o infraestructura.
