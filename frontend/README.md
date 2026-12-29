# Time Tracker — Frontend

Interfaz web de Time Tracker. Permite registrarse, iniciar sesión y gestionar proyectos y registros de tiempo desde un dashboard.

La documentación general del proyecto está en [`../README.md`](../README.md). El backend está en [`../backend`](../backend). Los archivos de la raíz, fuera de `src`, están explicados en [`ARCHIVOS.md`](./ARCHIVOS.md).

## Tecnologías

- React 19
- Vite 8
- React Router 7
- Axios
- Lucide React
- CSS por componente
- Tipografías Space Grotesk e Instrument Serif (`@fontsource`)

## Requisitos

- Node.js 20 o superior
- npm
- La API del backend en ejecución

## Configuración

Copiá el archivo de ejemplo:

```bash
copy .env.example .env
```

En macOS o Linux, usá `cp .env.example .env`.

| Variable | Descripción | Valor de ejemplo |
| --- | --- | --- |
| `VITE_API_URL` | URL base de la API, con el prefijo del backend | `http://localhost:3001/time_tracker` |

Vite lee esta variable al arrancar. Si la cambiás, reiniciá el servidor de desarrollo.

## Cómo levantarlo

Con el backend ya corriendo:

```bash
npm install
npm run dev
```

La app queda en:

```text
http://localhost:5173
```

Para generar y previsualizar el build de producción:

```bash
npm run build
npm run preview
```

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción en `dist` |
| `npm run preview` | Sirve el build localmente |
| `npm run lint` | Ejecuta ESLint |

## Health Check

El frontend expone un endpoint público para comprobar que **su propio servidor** está levantado. No consulta el backend ni PostgreSQL, y no pide autenticación.

Este proyecto usa React con Vite, no Next.js. El endpoint lo sirve un plugin de Vite en `npm run dev` y en `npm run preview`. React Router no interviene: la autenticación de la app es solo de pantallas, no de este HTTP.

```bash
curl -i http://localhost:5173/health
```

Si usás el preview del build:

```bash
npm run build
npm run preview
curl -i http://localhost:4173/health
```

Respuesta esperada (`200 OK`):

```json
{
  "status": "ok",
  "service": "frontend"
}
```

La respuesta incluye `Cache-Control: no-store` para que monitores y proxies no guarden el resultado.

En Uptime Kuma, creá un monitor HTTP(s) a `http://<host>:5173/health` (o el puerto de preview/producción) y aceptá solo `200`. En Docker, un healthcheck puede usar `curl -f http://localhost:5173/health`.

## Rutas

| Ruta | Acceso | Pantalla |
| --- | --- | --- |
| `/` | Pública | Redirige a `/login` |
| `/health` | Pública | Health Check del servidor del frontend |
| `/login` | Invitado | Inicio de sesión |
| `/register` | Invitado | Creación de cuenta |
| `/dashboard` | Autenticado | Panel principal |

Si hay sesión, `/login` y `/register` redirigen al dashboard. Si no hay sesión, `/dashboard` redirige al login.

## Módulos

### Autenticación

`AuthProvider` guarda el usuario en contexto, persiste el JWT en `localStorage` y consulta `/auth/me` al cargar la app. El cliente Axios agrega el token en cada request y cierra la sesión si la API responde `401`.

### Dashboard

Pantalla principal después del login:

- Estadísticas de horas de hoy, horas de la semana y cantidad de proyectos.
- Temporizador para medir una tarea y guardarla como registro.
- Filtros por texto, proyecto y estado.
- Orden por estado, fecha o duración.
- Listado paginado de registros.
- Alta y edición de registros.
- Alta de proyectos.
- Cambio de estado: Hecho, Pendiente o No hecho.
- Eliminación con confirmación.

### Servicios

| Archivo | API |
| --- | --- |
| `src/services/api.js` | Cliente Axios, token y manejo de errores |
| `src/services/auth.service.js` | `POST /auth/register`, `POST /auth/login` |
| `src/services/users.service.js` | `GET /auth/me` |
| `src/services/projects.service.js` | `GET /projects`, `POST /projects` |
| `src/services/timeEntries.service.js` | `GET/POST /cards`, `PATCH/DELETE /cards/:id` |

### Componentes

- `pages/`: Login, Register y Dashboard.
- `pages/Dashboard/components/`: Timer, filtros, listado, formularios y estadísticas.
- `components/form/`: Input, PasswordInput, Select y Button.
- `components/layout/`: Header.
- `components/ui/`: Loader, Pagination, ConfirmDialog, Logo y piezas visuales.
- `context/`: sesión de autenticación.
- `utils/`: validación, formato de tiempo y filtros de registros.

## Estructura

```text
health.plugin.js
vite.config.js
src/
  main.jsx
  App.jsx
  routes/AppRouter.jsx
  context/
  pages/
    Login/
    Register/
    Dashboard/
  services/
  components/
    form/
    layout/
    ui/
  constants/
  utils/
  assets/
```
