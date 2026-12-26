# Hoja de ruta

El contrato REST y las reglas del backend quedaron fijados en TASK-002. Las tareas posteriores avanzan según las dependencias y criterios de aceptación de esta tabla.

| Fase | Trabajo | Dependencias | Criterios de aceptación |
|---|---|---|---|
| 1. Fundación documental (TASK-001) | Registrar alcance, reglas, arquitectura, modelo, pruebas, decisiones y fases. | Ninguna. | Archivos documentales verificados. **Completada.** |
| 2. Backend y persistencia (TASK-002 + FIX-001 + FIX-002) | Spring Boot/Maven, CRUD, validaciones, OpenAPI, DIVIPOLA y MySQL. | Fase 1 y alcance definitivo. | **Completada.** Once pruebas Maven, 235 comprobaciones API/MySQL, 2 de persistencia tras reinicio, catálogo DIVIPOLA decidido y auditado. |
| 3. Postman | Mantener y ejecutar colección con aserciones. | Fase 2 y servicio disponible. | **Completada para TASK-002.** Newman: 22 peticiones y 22 aserciones; repetir al cambiar contratos. |
| 4. Frontend (TASK-003) | Crear React/Vite/Bootstrap, cuatro vistas responsivas integradas con la API. | Fase 2. | **Completada.** Inicio, registro, listado/consulta y detalle/edición/eliminación; 26 pruebas Vitest, build y capturas de escritorio/móvil en `evidence/task003/`. |
| 5. Integración y QA (TASK-004) | Conectar componentes, revisar flujos/persistencia y auditar calidad antes del despliegue. | Fases 2, 3 y 4. | **Completada.** Maven 11/11, Vitest 26/26, lint/build/audit, MySQL 235 + 2 tras reinicio, Newman 22/22, Playwright E2E-001..025 y responsive a 360/768/1440. Ver `QA_REPORT.md`. |
| 6. Despliegue académico (TASK-005) | Reutilizar EC2 existente; desplegar Frontend, Backend, MySQL y Nginx con acceso por túnel SSH. | Fase 5. | **Completada.** Rutas UI/API, persistencia tras reinicio, bindings loopback y bloqueo público comprobados. No se crearon recursos AWS adicionales. Evidencias en `evidence/task005/`. |
| 7. Evidencias e informe (TASK-006) | Auditar información publicable, organizar evidencia y generar informe editable/PDF. | Fases 3, 4, 5 y 6. | **Documentación y primera publicación completadas.** Rama `main` está publicada y sincronizada en el repositorio público. FIX-003 corrige portada, estado GitHub, paginación y legibilidad del PDF. Video pendiente; capturas administrativas de Billing opcionales y no inventadas. |
| 8. Sustentación (TASK-006) | Grabar y publicar video con demostración AWS, flujos y QA. | Preparación del informe. | **Pendiente de intervención del estudiante.** Guion y checklist están creados; duración máxima cinco minutos. |

## Secuencia recomendada

Frontend y ejecución Postman avanzaron en paralelo. Integración de entrega usa resultados ya ejecutados. Despliegue quedó completado sobre AWS existente. TASK-006 permanece `IN PROGRESS` hasta grabar/publicar el video y verificar los entregables finales. GitHub está publicado y sincronizado; el informe no incorpora el enlace del video por instrucción.
