# Archivos fuera de `src` — Backend

Este documento explica para qué sirve cada archivo y carpeta de la raíz del backend. El código de la API vive en `src/` y no se detalla acá.

## Configuración de entorno

### `.env`

Variables de entorno locales: puerto, nombre del servicio, datos de PostgreSQL y `JWT_SECRET`. La API las lee al arrancar. No se sube al repositorio porque puede contener secretos.

### `.env.example`

Plantilla de `.env` con valores de ejemplo. Sirve para copiarla y completar la configuración en una máquina nueva:

```bash
copy .env.example .env
```

## Dependencias y scripts

### `package.json`

Define el proyecto Node: nombre, dependencias, scripts (`start:dev`, `build`, `test`, `lint`, etc.) y que el backend usa módulos ES (`"type": "module"`).

### `package-lock.json`

Fija las versiones exactas de cada paquete instalado. Así `npm install` reproduce el mismo árbol de dependencias en otra máquina.

### `node_modules/`

Carpeta generada por `npm install`. Contiene las librerías del proyecto. No se edita a mano y no forma parte del código fuente.

## NestJS y TypeScript

### `nest-cli.json`

Configuración de la CLI de Nest. Indica que el código fuente está en `src`, borra `dist` en cada build y activa el plugin de Swagger.

### `tsconfig.json`

Configuración general de TypeScript: módulos NodeNext, modo estricto, decoradores, source maps y salida en `dist`.

### `tsconfig.build.json`

Configuración usada al compilar para producción. Extiende `tsconfig.json`, limita la compilación a `src` y excluye tests, `dist` y `node_modules`.

### `tsconfig.build.tsbuildinfo`

Caché incremental de TypeScript. Acelera compilaciones posteriores. Se genera sola y se puede borrar sin problema.

### `dist/`

Resultado de `npm run build`: JavaScript compilado, declaraciones `.d.ts` y source maps. `npm run start:prod` ejecuta `dist/main`.

## Calidad de código

### `.oxlintrc.json`

Reglas del linter oxlint. Por ejemplo, marca como error las promesas que no se esperan (`no-floating-promises`).

### `.prettierrc`

Reglas de formato de Prettier: comillas simples y coma final. Lo usa `npm run format`.

### `.gitattributes`

Indica a Git que trate los archivos de texto con finales de línea LF, para que el repo se comporte igual en Windows, macOS y Linux.

## Tests

### `vitest.config.ts`

Configuración de Vitest para tests unitarios. Busca archivos `*.spec.ts` (en este proyecto están junto al código, dentro de `src`).

### `vitest.config.e2e.ts`

Configuración de Vitest para tests de punta a punta. Busca archivos `*.e2e-spec.ts`. Se usa con `npm run test:e2e`.

### `test/`

Carpeta reservada para tests e2e. Hoy está vacía: los tests unitarios viven en `src` como `*.spec.ts`.

## Documentación y herramientas

### `README.md`

Documentación del backend: cómo levantarlo, variables de entorno, módulos, endpoints y scripts.

### `AGENTS.md`

Guía para agentes de IA que trabajan en este proyecto NestJS: versión del framework, convenciones ESM, tests y skills instaladas.

### `.cursor/`

Skills de NestJS para Cursor (`nestjs`, `nestjs-auth`, `nestjs-data`, `nestjs-feature`, `nestjs-testing`, `nestjs-production`). Orientan a la IA al crear módulos, autenticación, datos o tests.

## Resumen

| Archivo o carpeta | Para qué sirve |
| --- | --- |
| `.env` | Configuración local y secretos |
| `.env.example` | Plantilla de configuración |
| `package.json` | Dependencias y scripts |
| `package-lock.json` | Versiones exactas de paquetes |
| `node_modules/` | Librerías instaladas |
| `nest-cli.json` | Configuración de Nest CLI |
| `tsconfig.json` | TypeScript general |
| `tsconfig.build.json` | TypeScript para el build |
| `tsconfig.build.tsbuildinfo` | Caché de compilación |
| `dist/` | Código compilado |
| `.oxlintrc.json` | Linter |
| `.prettierrc` | Formato de código |
| `.gitattributes` | Finales de línea en Git |
| `vitest.config.ts` | Tests unitarios |
| `vitest.config.e2e.ts` | Tests e2e |
| `test/` | Carpeta de tests e2e |
| `README.md` | Documentación del backend |
| `AGENTS.md` | Guía para agentes de IA |
| `.cursor/` | Skills de NestJS para Cursor |
