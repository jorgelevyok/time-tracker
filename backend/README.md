# Time Tracker — Backend

API REST de Time Tracker. Expone autenticación, proyectos y registros de tiempo. Está construida con NestJS, TypeORM y PostgreSQL.

La documentación general del proyecto está en [`../README.md`](../README.md). Los archivos de la raíz, fuera de `src`, están explicados en [`ARCHIVOS.md`](./ARCHIVOS.md).

## Tecnologías

- Node.js y TypeScript
- NestJS 12 (`@nestjs/common`, `@nestjs/core`, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/typeorm`, `@nestjs/swagger`, `@nestjs/terminus`)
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
| **Health** | `/health` | Comprueba con Terminus que la API y PostgreSQL responden. Es público. |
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

### Health

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Informa si el backend y PostgreSQL están operativos |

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

## Health Check

El Health Check es un endpoint público que indica si la API puede atender tráfico. Sirve para desarrollo, Docker, pipelines de CI/CD y monitores como Uptime Kuma.

### Qué es y cómo funciona Terminus

`@nestjs/terminus` es el paquete oficial de NestJS para health checks. En este proyecto:

- `HealthCheckService` ejecuta las verificaciones y arma la respuesta.
- `@HealthCheck()` marca el endpoint y documenta los códigos 200 y 503 en Swagger.
- `TypeOrmHealthIndicator.pingCheck()` reutiliza la conexión TypeORM `TIME_TRACKER` y ejecuta `SELECT 1` contra PostgreSQL.

Todas las comprobaciones viven en un único endpoint: `GET /health`. No hay rutas extra como `/health/db`.

El ping a PostgreSQL tiene un timeout de 3 segundos. Si la base no responde a tiempo, Terminus marca `database` como `down` y el endpoint no queda bloqueado.

No crea una conexión nueva por request y no expone credenciales, variables de entorno ni stack traces. El filtro global de excepciones deja pasar el cuerpo nativo de Terminus y conserva el `503`.

### Cómo consultarlo

La ruta real incluye el prefijo global de la API:

```bash
curl -i http://localhost:3001/time_tracker/health
```

No hace falta enviar `Authorization`.

### Cómo interpretar la respuesta

Este endpoint usa el formato nativo de Terminus, no el envoltorio `{ success, status, error, data }` del resto de la API.

| Campo | Significado |
| --- | --- |
| `status` | `ok` si todas las verificaciones pasan; `error` si alguna falla. |
| `info` | Indicadores que están `up`. |
| `error` | Indicadores que están `down`. Vacío cuando todo funciona. |
| `details` | Resultado de cada indicador, esté `up` o `down`. |

Códigos HTTP:

- **200 OK**: la API y PostgreSQL funcionan.
- **503 Service Unavailable**: la base no responde, la consulta falló o superó el timeout.

Ejemplo de respuesta exitosa (`200`):

```json
{
  "status": "ok",
  "info": {
    "database": {
      "status": "up"
    }
  },
  "error": {},
  "details": {
    "database": {
      "status": "up"
    }
  }
}
```

Terminus también puede incluir `responseTime` en milisegundos dentro de cada indicador.

Ejemplo de respuesta fallida (`503`):

```json
{
  "status": "error",
  "info": {},
  "error": {
    "database": {
      "status": "down",
      "message": "timeout of 3000ms exceeded"
    }
  },
  "details": {
    "database": {
      "status": "down",
      "message": "timeout of 3000ms exceeded"
    }
  }
}
```

### Cómo simular una caída de la base

La API necesita PostgreSQL al arrancar: si la base no está disponible en el boot, el proceso no llega a escuchar. Para probar el `503` en local:

1. Levantá el backend con PostgreSQL en ejecución.
2. Detené PostgreSQL (servicio de Windows, `docker stop` del contenedor, o equivalente).
3. Consultá de nuevo `GET /time_tracker/health`.
4. Volvé a iniciar PostgreSQL y confirmá que el endpoint vuelve a `200`.

Si PostgreSQL se detiene, el ping falla y Terminus responde `503` con `details.database.status = "down"`.

### Uso con Uptime Kuma y otros monitores

En Uptime Kuma (u otro monitor HTTP):

1. Creá un monitor de tipo HTTP(s).
2. URL: `http://<host>:3001/time_tracker/health`.
3. Método: `GET`.
4. Códigos aceptados: `200`.
5. Intervalo sugerido: 30–60 segundos.

Mientras reciba `200`, el servicio se considera disponible. Un `503`, un timeout o un proceso caído disparan la alerta.

También se puede usar en Docker o CI/CD con `curl -f http://localhost:3001/time_tracker/health`: cualquier código distinto de 2xx cuenta como fallo.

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
    health/
  guards/
  middlewares/
  interceptors/
  filters/
  utils/
```
