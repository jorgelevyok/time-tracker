/**
 * Contexto de autenticación y hook para leerlo.
 */
import { createContext, useContext } from "react"

export const AuthContext = createContext(null)

/** Devuelve user, ready, login, register y logout. Falla si se usa fuera de AuthProvider. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.")
  }
  return context
}
