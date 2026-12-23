/**
 * Datos de ejemplo de proyectos.
 * Coinciden con los proyectos compartidos que inserta la migración del backend.
 */
export const PROJECT_IDS = {
  frontend: "4f8c2a10-6d3b-4e91-8a27-1b6c9d0e5f42",
  backend: "9a1e7c33-2b84-4f06-9d58-7e3a1c6b0d19",
  devops: "c5d0e8a2-71f4-4b3c-a6e9-2f8b4d1a7c60",
}

export const projects = [
  {
    public_id: PROJECT_IDS.frontend,
    name: "Frontend",
    description: "Interfaz y experiencia de Time Tracker.",
  },
  {
    public_id: PROJECT_IDS.backend,
    name: "Backend",
    description: "API y lógica de negocio del registro de horas.",
  },
  {
    public_id: PROJECT_IDS.devops,
    name: "DevOps",
    description: "Infraestructura, contenedores y despliegue.",
  },
]
