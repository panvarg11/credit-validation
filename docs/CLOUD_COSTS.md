# Costos Cloud — TASK-006

**Corte de información de cuenta:** 26 de diciembre de 2026. Los valores de cuenta corresponden a observaciones de consola de esa fecha; no se consultó AWS Billing desde esta sesión.

## Estado reportado de la cuenta

| Dato | Observación reportada |
|---|---|
| Plan | AWS Free Plan activo |
| Créditos iniciales | USD 100.00 |
| Créditos disponibles observados | USD 100.00 |
| Vencimiento del Free Plan | 26 de junio de 2027 |
| Vencimiento de créditos promocionales | 26 de diciembre de 2027 |
| Periodo de facturación observado | Diciembre de 2026 |
| Estimated grand total | USD 0.00 |
| Mensaje visible en la consola | “No data” |

Estos datos describen una vista observada de facturación estimada, no un medidor completo de uso de recursos. `USD 0.00` y “No data” no prueban consumo real nulo. Los créditos disponibles reportados tampoco prueban que ya se hayan aplicado a todos los recursos, que cubran cualquier cargo o que la aplicación permanezca gratuita indefinidamente. El consumo efectivo y el detalle de créditos deben contrastarse en Billing/Cost Explorer de la cuenta.

## Configuración desplegada

AWS, región `us-east-1` (N. Virginia); una EC2 `t3.small`, Linux/Ubuntu Server 24.04 LTS, 2 vCPU y 2 GiB RAM; almacenamiento raíz de 20 GiB gp3 cifrado; CPU credits Standard. Nginx sirve la aplicación y hace proxy inverso; Spring Boot corre bajo systemd; MySQL corre mediante Docker Compose. El acceso administrativo y de navegador se hace por SSH. Nginx, Spring y MySQL escuchan en loopback. Swap de 1 GiB es almacenamiento local de la instancia, no un recurso AWS adicional facturable por separado. No se crearon otros recursos AWS.

## Estimación bruta mensual indicativa

Las tarifas siguientes son precios públicos On-Demand/almacenamiento consultados en las fuentes oficiales citadas, no una factura observada. Se excluyen tráfico, impuestos y cargos no sustentados por evidencia. Se supone un mes de 730 horas y el almacenamiento provisionado durante un mes.

| Componente | Cálculo | Estimación |
|---|---:|---:|
| EC2 t3.small | 730 h × USD 0.0208/h | USD 15.184 |
| EBS gp3 | 20 GiB × USD 0.08/GiB-mes | USD 1.60 |
| IPv4 pública en uso | 730 h × USD 0.005/h | USD 3.65 |
| **Total aproximado** | **15.184 + 1.60 + 3.65** | **USD 20.434 ≈ USD 20.43/mes** |

AWS documenta el precio de t3.small para Linux en N. Virginia y el cobro por hora de IPv4 pública. La cifra EBS aplica a capacidad gp3 base; IOPS y throughput por encima de la base, snapshots y otros consumos no se agregan aquí. La estimación no descuenta créditos ni representa el “Estimated grand total” de diciembre.

## Cómo interpretar las tres cifras

1. **Facturación estimada observada:** la consola mostró USD 0.00 y “No data” para diciembre de 2026 al momento indicado. Es una observación de interfaz, no prueba independiente de consumo cero.
2. **Consumo de infraestructura:** el servicio estaba desplegado en una EC2 y un volumen EBS existentes. La actividad/hora facturable real de esos recursos no se obtuvo mediante Cost and Usage Report ni Billing en esta sesión.
3. **Cobertura con créditos:** la consola mostró USD 100.00 disponibles. No se calcula cuántos cargos fueron cubiertos ni el saldo posterior porque la evidencia disponible no incluye el desglose de créditos aplicados.

El plan gratuito termina en la fecha indicada por la cuenta o según sus condiciones; los créditos promocionales tienen otro vencimiento. Mantener recursos activos después de agotarse o vencerse la cobertura puede generar cargos. El costo indicativo bruto no debe presentarse como costo observado ni como garantía de gratuidad.

## Referencias oficiales consultadas

- [Amazon EC2 T3 Instances: On-Demand Linux prices for US East (N. Virginia)](https://aws.amazon.com/ec2/instance-types/t3/)
- [AWS Prescriptive Guidance: Amazon EBS gp3 capacity price](https://docs.aws.amazon.com/prescriptive-guidance/latest/optimize-costs-microsoft-workloads/ebs-migrate-gp2-gp3.html)
- [Amazon VPC Pricing: IPv4 pública](https://aws.amazon.com/vpc/pricing/)
- [AWS Billing: créditos para cuentas Free Plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans-activities.html)
- [AWS Free Tier: administración de créditos y plan](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html)

**Pendiente de evidencia administrativa:** capturas de AWS Billing que muestren plan, saldo/actividad de créditos y estimación/detalle del periodo diciembre de 2026. Antes de publicarlas, ocultar correo, account ID, método de pago, direcciones, identificadores de recursos y cualquier información personal.
