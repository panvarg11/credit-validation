# Guion de sustentación — máximo 5 minutos

**Proyecto:** Credit Validation · **Presenta:** Mario Pantoja Vargas · **Duración objetivo:** 4:50.  
Usar únicamente los datos sintéticos de este guion. No enseñar barras de dirección con host público, archivos de claves, terminales con secretos, correo de la cuenta ni identificadores administrativos.

| Tiempo | Narración | Acción concreta en pantalla |
|---|---|---|
| 00:00–00:20 | “Soy Mario Pantoja Vargas, estudiante de Ingeniería Web de la CUN. Presento Credit Validation, una aplicación académica para validar y almacenar datos de personas y solicitudes.” | Presentador en cámara con título del proyecto. |
| 00:20–00:45 | “La solución tiene un frontend React, una API Spring Boot y persistencia MySQL. Recibe datos y aplica reglas definidas; no evalúa riesgo ni aprueba créditos.” | Mostrar una lámina breve del diagrama de componentes y cambiar a la aplicación. |
| 00:45–01:10 | “En Inicio, los resúmenes se consultan dinámicamente en la API. La navegación conduce al registro y a los registros almacenados.” | Abrir Inicio, esperar carga de datos y navegar a Registro. |
| 01:10–01:35 | “Registro valida campos obligatorios y catálogos antes del envío. Primero mostraré un caso inválido: una fecha de nacimiento que no cumple la edad mínima.” | Ingresar una fecha equivalente a menor de 18 años, intentar continuar/guardar y mostrar el mensaje de validación. No crear ese registro. |
| 01:35–02:10 | “Ahora usaré una persona ficticia válida. El departamento y municipio se cargan desde el catálogo. La solicitud conserva estado activa y el monto se almacena sin decisión de aprobación.” | Completar datos de demostración de abajo, seleccionar Bogotá D.C., completar datos financieros y guardar. Mostrar confirmación real y el identificador creado sin revelar otros datos. |
| 02:10–02:45 | “En Listado consulto los registros persistidos. Desde Detalle puedo editar datos permitidos y eliminar con confirmación. La API impide más de una solicitud activa por persona.” | Abrir Listado, filtrar visualmente por el registro recién creado (sin simular búsqueda), entrar a Detalle, cambiar dirección o dependientes y guardar. Mostrar cambios y, si queda tiempo, borrar solicitud/persona sintéticas y mostrar confirmación. |
| 02:45–03:30 | “El Backend expone 15 operaciones REST para personas, solicitudes y catálogos. Swagger documenta los métodos, parámetros y esquemas. La unicidad de identificación y la regla de una solicitud activa tienen respaldo de persistencia.” | Abrir Swagger UI por el túnel. Mostrar brevemente secciones de `/api/people`, `/api/applications` y `/api/catalogs`; señalar una operación GET y POST sin enviar datos reales. |
| 03:30–04:10 | “La aplicación se ejecuta en una EC2 Ubuntu 24.04 de AWS. Nginx sirve React y conserva el host y origen del navegador al pasar las peticiones a Spring Boot; MySQL usa Docker Compose. Los servicios de aplicación están en loopback y se accede por túnel SSH al puerto local 18080. En Chrome verifiqué el CRUD por ese túnel. El 403 que recibe un origen web no autorizado es una política CORS del navegador, no autenticación de usuarios; la aplicación no implementa autorización.” | Mostrar la aplicación en el túnel, una captura auditada de listeners y la sección de evidencia CORS. Mantener clave, IP e identificadores ocultos. No ejecutar otra vez operaciones de borrado durante la grabación salvo que los datos sean sintéticos creados en esa toma. |
| 04:10–04:40 | “La calidad se verificó con 13 pruebas Maven, 26 Vitest, 235 comprobaciones MySQL, 22 aserciones Newman y 25 escenarios E2E. Además, una prueba real de navegador cubrió CRUD AWS y se comprobó persistencia tras reinicio. Responsive se revisó a 360, 768 y 1440 píxeles.” | Mostrar tabla resumida del informe QA y una captura mobile. Los resultados CORS están documentados en `evidence/task005-fix001`; no repetir suites para inflar conteos. |
| 04:40–05:00 | “El proyecto cumple su objetivo académico de validar y almacenar información ficticia. No evalúa ni aprueba créditos, no implementa autenticación y no está destinado a datos reales. Gracias.” | Cierre en cámara con título del proyecto y repositorio GitHub. |

## Datos ficticios válidos

**Persona**

- Tipo/número: `CC` / `1012345678` (si existe en el entorno de demo, cambiar por otro número sintético de 10 dígitos).
- Nombre/apellido: `Lucía Andrea` / `Ejemplo Sintético`.
- Nacimiento: `1990-04-12`.
- Dirección: `Calle 10 # 2-30`.
- Departamento/municipio: Bogotá D.C. / código `11001` (catálogo visible; elegirlo en UI).
- Estado civil: `SINGLE` (la UI lo muestra con etiqueta en español).
- Código postal: `110111`.

**Solicitud**

- Ingresos mensuales: `4200000` COP.
- Egresos mensuales: `1300000` COP.
- Personas a cargo: `1`.
- Monto solicitado: `8000000` COP.
- Debe crearse `ACTIVE`; no narrar que está aprobada.

## Caso inválido y operación CRUD

Para el caso inválido, usar una fecha que represente menos de 18 años respecto a la fecha de grabación, comprobar el mensaje y salir del flujo sin persistir. Para el CRUD exitoso, crear la persona/solicitud anterior, consultar en Listado/Detalle, editar un campo permitido y comprobar que el cambio aparece en una nueva lectura. La eliminación al cierre es opcional, pero recomendable para dejar el entorno sin registros sintéticos.

## Condiciones de grabación

- Mario Pantoja Vargas es el único integrante y debe aparecer en la sustentación.
- Mostrar realmente la aplicación desplegada en AWS; abrirla mediante el túnel SSH previamente preparado.
- Cerrar notificaciones, otras pestañas y gestores de claves; usar navegador de demostración sin datos personales.
- Mantener narración dentro de cinco minutos; dejar margen para transiciones.
- No mostrar comandos con secretos, claves, ID de cuenta/instancia, IP pública ni configuración privada.
- El enlace del video se agregará al canal de entrega correspondiente después de que el usuario lo publique; este informe académico no contiene un enlace ni marcador de YouTube.
