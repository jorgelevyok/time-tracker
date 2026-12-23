/**
 * Configuración de Vite.
 * Habilita el plugin de React para el servidor de desarrollo y el build.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})
