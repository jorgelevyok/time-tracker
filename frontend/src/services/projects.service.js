/**
 * Llamadas de proyectos.
 */
import { api } from "./api.js"

export async function getAll() {
  const { data } = await api.get("/projects")
  return data
}

export async function create(body) {
  const { data } = await api.post("/projects", body)
  return data
}
