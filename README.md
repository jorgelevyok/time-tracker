# Time Tracker

Aplicación fullstack para registrar el tiempo dedicado a tareas y proyectos. Cada persona crea una cuenta, organiza su trabajo por proyecto y deja registros con título, descripción, fecha, duración y estado. El dashboard resume las horas del día y de la semana, y un temporizador permite medir una tarea en vivo antes de guardarla.

El repositorio está dividido en dos partes:

| Carpeta | Rol |
| --- | --- |
| [`backend`](./backend) | API REST en NestJS. Autenticación, persistencia y reglas de negocio. |
| [`frontend`](./frontend) | Interfaz web en React. Login, registro y dashboard. |

## Qué se puede hacer

- Registrarse e iniciar sesión con correo y contraseña.
- Crear proyectos y asociarles registros de tiempo.
- Crear, editar, filtrar, ordenar y eliminar registros.
- Marcar cada registro como **Hecho**, **Pendiente** o **No hecho**.
- Medir una tarea con el temporizador y guardarla como registro.
- Ver horas de hoy, horas de la semana y cantidad de proyectos.

## Tecnologías

### Backend

- Node.js y TypeScript
- NestJS 12
- TypeORM y PostgreSQL
- JWT (`@nestjs/jwt`) y bcrypt
- class-validator / class-transformer
- Swagger (`@nestjs/swagger`)
- Vitest

### Frontend

- React 19
- Vite 8
- React Router 7
- Axios
- Lucide React
- CSS por componente

## Módulos

### Backend

| Módulo | Responsabilidad |
| --- | --- |
| **Auth** | Registro, inicio de sesión y consulta del usuario autenticado. Emite un JWT con vigencia de 7 días. |
| **Projects** | Lista y crea proyectos visibles para el usuario. |
| **Cards** | Lista, crea, actualiza y elimina registros de tiempo. Permite filtrar por proyecto, estado y texto. |
| **Utils** | Hash de contraseñas y emisión/verificación de tokens. |
| **Datasource** | Conexión a PostgreSQL, entidades (`users`, `projects`, `time_entries`) y migraciones. |

La API usa el prefijo global `/time_tracker`. En desarrollo, la documentación interactiva queda en:

```text
http://localhost:3001/time_tracker/documentation
```

### Frontend

| Área | Responsabilidad |
| --- | --- |
| **Auth** | Contexto de sesión, rutas públicas (`/login`, `/register`) y ruta protegida (`/dashboard`). |
| **Dashboard** | Estadísticas, temporizador, filtros, listado paginado y formularios de proyecto y registro. |
| **Services** | Cliente HTTP hacia la API (`auth`, `users`, `projects`, `timeEntries`). |
| **UI** | Componentes de formulario, layout y piezas visuales reutilizables. |

## Requisitos

- Node.js 20 o superior
- npm
- PostgreSQL en ejecución (por defecto en `localhost:5432`)

## Cómo levantarlo

### 1. Base de datos

PostgreSQL tiene que estar disponible con un usuario que pueda conectarse. El backend crea la base `time_tracker` si no existe y ejecuta las migraciones al arrancar.

### 2. Backend

```bash
cd backend
copy .env.example .env
npm install
npm run start:dev
```

En macOS o Linux, reemplazá `copy` por `cp`.

Revisá `.env` y ajustá host, usuario, contraseña y `JWT_SECRET` si hace falta. La API queda en:

```text
http://localhost:3001/time_tracker
```

### 3. Frontend

En otra terminal:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

La interfaz queda en:

```text
http://localhost:5173
```

`VITE_API_URL` debe apuntar a la API, incluido el prefijo:

```text
VITE_API_URL=http://localhost:3001/time_tracker
```

### 4. Uso

1. Abrí `http://localhost:5173`.
2. Creá una cuenta en `/register` o iniciá sesión en `/login`.
3. En el dashboard, creá un proyecto y empezá a registrar tiempo.

## Documentación por parte

- [Backend](./backend/README.md): variables de entorno, endpoints, scripts y estructura.
- [Frontend](./frontend/README.md): variables de entorno, rutas, servicios y scripts.
