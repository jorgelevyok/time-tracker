# Archivos fuera de `src` — Frontend

Este documento explica para qué sirve cada archivo y carpeta de la raíz del frontend. El código de la interfaz vive en `src/` y no se detalla acá.

## Configuración de entorno

### `.env`

Variables de entorno locales. En este proyecto define `VITE_API_URL`, la URL base de la API. Vite la expone al código como `import.meta.env.VITE_API_URL`. No se sube al repositorio.

### `.env.example`

Plantilla de `.env`. Muestra que la URL debe incluir el prefijo del backend:

```text
VITE_API_URL=http://localhost:3001/time_tracker
```

Se copia al preparar el proyecto:

```bash
copy .env.example .env
```

## Dependencias y scripts

### `package.json`

Define el proyecto Node: nombre, dependencias (React, Vite, Axios, etc.), scripts (`dev`, `build`, `lint`, `preview`) y que el frontend usa módulos ES.

### `package-lock.json`

Fija las versiones exactas de cada paquete instalado. Así `npm install` reproduce el mismo árbol de dependencias en otra máquina.

### `node_modules/`

Carpeta generada por `npm install`. Contiene las librerías del proyecto. No se edita a mano y no forma parte del código fuente.

## Entrada de la aplicación

### `index.html`

Página HTML que abre el navegador. Contiene el título, el `div#root` donde React monta la app y el script que carga `src/main.jsx`.

### `vite.config.js`

Configuración de Vite. Activa el plugin de React para el servidor de desarrollo (`npm run dev`) y para el build de producción (`npm run build`).

### `dist/`

Resultado de `npm run build`: HTML, CSS, JavaScript e imágenes listos para publicar. `npm run preview` sirve esta carpeta en local.

## Calidad de código y Git

### `eslint.config.js`

Configuración de ESLint. Revisa archivos `.js` y `.jsx`, aplica reglas recomendadas, reglas de hooks de React y de Fast Refresh, e ignora `dist`.

### `.gitignore`

Lista lo que Git no debe versionar: `node_modules`, `dist`, logs, archivos locales y `.env`. Deja versionado `.env.example`.

## Documentación

### `README.md`

Documentación del frontend: cómo levantarlo, variable `VITE_API_URL`, rutas, módulos, servicios y scripts.

## Resumen

| Archivo o carpeta | Para qué sirve |
| --- | --- |
| `.env` | URL de la API en esta máquina |
| `.env.example` | Plantilla de configuración |
| `package.json` | Dependencias y scripts |
| `package-lock.json` | Versiones exactas de paquetes |
| `node_modules/` | Librerías instaladas |
| `index.html` | Página HTML de entrada |
| `vite.config.js` | Configuración de Vite |
| `dist/` | Build de producción |
| `eslint.config.js` | Linter |
| `.gitignore` | Archivos que Git ignora |
| `README.md` | Documentación del frontend |
