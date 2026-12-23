/**
 * Llamadas de registros de tiempo.
 * En la API viven bajo /cards.
 */
import { api } from "./api.js"

/** Quita filtros vacíos para no mandarlos en la query. */
function definedParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  )
}

export async function getAll({ project_id_public, entry_status, search } = {}) {
  const { data } = await api.get("/cards", {
    params: definedParams({ project_id_public, entry_status, search }),
  })
  return data
}

export async function create(body) {
  const { data } = await api.post("/cards", body)
  return data
}

export async function update(entryIdPublic, body) {
  const { data } = await api.patch(`/cards/${encodeURIComponent(entryIdPublic)}`, body)
  return data
}

export async function remove(entryIdPublic) {
  const { data } = await api.delete(`/cards/${encodeURIComponent(entryIdPublic)}`)
  return data
}
