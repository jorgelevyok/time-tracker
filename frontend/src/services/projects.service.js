import { api } from "./api.js"

export async function getAll() {
  const { data } = await api.get("/projects")
  return data
}
