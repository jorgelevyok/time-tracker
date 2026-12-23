# Time Tracker — Backend

API REST de Time Tracker. Expone autenticación, proyectos y registros de tiempo. Está construida con NestJS, TypeORM y PostgreSQL.

La documentación general del proyecto está en [`../README.md`](../README.md). Los archivos de la raíz, fuera de `src`, están explicados en [`ARCHIVOS.md`](./ARCHIVOS.md).

## Tecnologías

- Node.js y TypeScript
- NestJS 12 (`@nestjs/common`, `@nestjs/core`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/typeorm`, `@nestjs/swagger`)
- TypeORM y PostgreSQL (`pg`)
- bcrypt para el hash de contraseñas
- class-validator y class-transformer
- nestjs-cls para el usuario autenticado en el request
- Vitest y oxlint

## Requisitos

- Node.js 20 o superior
- npm
- PostgreSQL en ejecución

## Configuración

Copiá el archivo de ejemplo y ajustá los valores:

```bash
copy .env.example .env
```

En macOS o Linux, usá `cp .env.example .env`.

| Variable | Descripción | Valor de ejemplo |
| --- | --- | --- |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `PORT` | Puerto HTTP | `3001` |
| `SERVICE_NAME` | Prefijo global de la API | `time_tracker` |
| `DEBUG` | Logs detallados y SQL | `true` |
| `TIME_TRACKER_DATABASE_HOST` | Host de PostgreSQL | `localhost` |
| `TIME_TRACKER_DATABASE_PORT` | Puerto de PostgreSQL | `5432` |
| `TIME_TRACKER_DATABASE_USERNAME` | Usuario de PostgreSQL | `postgres` |
| `TIME_TRACKER_DATABASE_PASSWORD` | Contraseña de PostgreSQL | `postgres` |
| `TIME_TRACKER_DATABASE_NAME` | Nombre de la base | `time_tracker` |
| `JWT_SECRET` | Secreto para firmar tokens | `change-me-in-development` |

Al iniciar, la API se conecta a la base `postgres`, crea `TIME_TRACKER_DATABASE_NAME` si no existe y ejecuta las migraciones pendientes.

## Cómo levantarlo

```bash
npm install
npm run start:dev
```

La API queda disponible en:

```text
http://localhost:3001/time_tracker
```

En desarrollo, Swagger queda en:

```text
http://localhost:3001/time_tracker/documentation
```

Para producción:

```bash
npm run build
npm run start:prod
```

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run start:dev` | Arranca en modo watch |
| `npm run start` | Arranca una vez |
| `npm run start:prod` | Ejecuta el build de `dist` |
| `npm run build` | Compila el proyecto |
| `npm run lint` | Ejecuta oxlint |
| `npm run test` | Tests unitarios |
| `npm run test:watch` | Tests en modo watch |
| `npm run test:cov` | Tests con cobertura |
| `npm run test:e2e` | Tests e2e |
| `npm run format` | Formatea con Prettier |

## Módulos

| Módulo | Ruta base | Qué hace |
| --- | --- | --- |
| **Auth** | `/auth` | Registro, login y perfil del usuario autenticado. |
| **Projects** | `/projects` | Lista y crea proyectos del usuario. También expone proyectos sin dueño. |
| **Cards** | `/cards` | CRUD de registros de tiempo. Filtra por proyecto, estado y búsqueda de texto. |
| **Utils** | — | `HashService` (bcrypt) y `TokensService` (JWT, 7 días). |
| **Datasource** | — | Conexión TypeORM, entidades y migraciones. |

Además hay piezas transversales:

- `AuthGuard`: exige `Authorization: Bearer <token>` salvo en rutas marcadas como públicas.
- `LoggingMiddleware`: registra cada request.
- `ResponseFormatInterceptor`: envuelve las respuestas exitosas en `{ success, status, error, data }`.
- `HttpExceptionFilter`: unifica los errores HTTP.

## Endpoints

Todas las rutas usan el prefijo `/time_tracker`. Las rutas protegidas requieren el header:

```text
Authorization: Bearer <token>
```

### Auth

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Crea la cuenta y devuelve token + usuario |
| `POST` | `/auth/login` | No | Inicia sesión y devuelve token + usuario |
| `GET` | `/auth/me` | Sí | Devuelve el usuario autenticado |

Registro:

```json
{
  "user_email": "ana@example.com",
  "user_password": "secreto12",
  "user_display_name": "Ana"
}
```

La contraseña debe tener al menos 8 caracteres.

### Projects

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/projects` | Sí | Lista los proyectos visibles |
| `POST` | `/projects` | Sí | Crea un proyecto |

```json
{
  "project_name": "Sitio web",
  "project_description": "Rediseño del home"
}
```

### Cards

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/cards` | Sí | Lista registros. Query opcional: `project_id_public`, `entry_status`, `search` |
| `POST` | `/cards` | Sí | Crea un registro |
| `PATCH` | `/cards/:entry_id_public` | Sí | Actualiza un registro |
| `DELETE` | `/cards/:entry_id_public` | Sí | Elimina un registro (soft delete) |

Estados válidos: `DONE`, `PENDING`, `NOT_DONE`.

```json
{
  "project_id_public": "uuid-del-proyecto",
  "entry_title": "Maquetar dashboard",
  "entry_description": "Ajustar filtros y paginación",
  "entry_duration_minutes": 45,
  "entry_date": "2026-12-23",
  "entry_status": "PENDING"
}
```

## Modelo de datos

| Tabla | Contenido |
| --- | --- |
| `users` | Cuentas: email, hash de contraseña, nombre visible y estado. |
| `projects` | Proyectos con nombre, descripción y orden. Pueden pertenecer a un usuario. |
| `time_entries` | Registros de tiempo asociados a un usuario y un proyecto. |

Las entidades usan identificadores públicos UUID. El borrado es lógico (`deleted_at`).

## Estructura

```text
src/
  main.ts
  app.module.ts
  config/
  common/
  datasources/time_tracker/
    entities/
    migrations/
  modules/
    auth/
    projects/
    cards/
  guards/
  middlewares/
  interceptors/
  filters/
  utils/
```
