/**
 * Llamadas de autenticación.
 * Tras login o registro guarda el token de sesión.
 */
import { api, setToken } from "./api.js"

export async function register({ user_email, user_password, user_display_name }) {
  const { data } = await api.post("/auth/register", {
    user_email,
    user_password,
    user_display_name,
  })

  if (data?.token) setToken(data.token)
  return data
}

export async function login({ user_email, user_password }) {
  const { data } = await api.post("/auth/login", {
    user_email,
    user_password,
  })

  if (data?.token) setToken(data.token)
  return data
}

/** Borra el token local. El backend no tiene endpoint de logout. */
export function logout() {
  setToken(null)
}
