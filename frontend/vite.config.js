/**
 * Configuración de Vite.
 * Habilita el plugin de React y el Health Check del servidor.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { healthPlugin } from './health.plugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), healthPlugin()],
})
