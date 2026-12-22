import { api } from "./api.js"

export async function getCurrentUser() {
  const { data } = await api.get("/auth/me")
  return data
}
