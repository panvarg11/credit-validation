# Credit Validation Frontend

Frontend académico de Credit Validation. Consume la API REST Spring Boot del proyecto mediante Fetch API. El desarrollo usa el proxy de Vite para `/api` y no requiere CORS local adicional.

## Requisitos

- Node.js 20.19+ o 22.12+; validado en Node 24.
- npm.
- Backend accesible en `http://localhost:8080` (y MySQL en ejecución).

## Ejecución

```bash
npm ci
npm run dev
```

Vite abre en `http://localhost:5173`. Si el Backend está en otro origen, configura `VITE_API_PROXY_TARGET` antes de iniciar Vite. En un build estático, configura `VITE_API_BASE_URL` con el origen del Backend; deja el valor sin `/api` al final. `.env.example` contiene valores de desarrollo, sin credenciales.

## Verificación

```bash
npm test
npm run lint
npm run build
```

Vitest y React Testing Library cubren reglas de validación, contrato Fetch, resumen dinámico, creación con persona nueva o existente, no modificación de identidad y campos inmutables. Resultado registrado: 26 pruebas aprobadas en 3 archivos; `npm run lint` y `npm run build` completados; `npm audit` reportó cero vulnerabilidades.

## Rutas

- `/`: inicio y contadores de personas y solicitudes.
- `/register`: registro independiente de persona o solicitud.
- `/records`: pestañas de personas y solicitudes.
- `/records/:entityType/:id`: detalle, edición permitida y eliminación controlada (`person` o `application`).

El cliente usa únicamente los DTOs existentes del Backend. Para una solicitud nueva puede crear una persona y luego asociar la solicitud, o elegir una persona existente cuyos datos permanecen de solo lectura.

## End-to-end con servicios reales

Con MySQL y el Backend ya iniciados, ejecuta `npm run test:e2e`. Playwright usa Chrome del sistema, inicia Vite y opera contra la API/MySQL reales. Para E2E-025, primero ejecuta la suite funcional, reinicia el proceso Backend conservando el mismo esquema y luego ejecuta `E2E_PERSISTENCE_AFTER_RESTART=true npx playwright test tests/e2e/persistence.spec.js`. Las pruebas usan identificaciones ficticias reservadas para QA.
