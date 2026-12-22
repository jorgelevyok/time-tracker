import { useCallback, useEffect, useMemo, useState } from "react"
import { login as loginRequest, logout as logoutRequest, register as registerRequest } from "../services/auth.service.js"
import { AUTH_CHANGE_EVENT, getToken, setToken } from "../services/api.js"
import { getCurrentUser } from "../services/users.service.js"
import { AuthContext } from "./auth-context.js"

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    Promise.resolve()
      .then(() => (getToken() ? getCurrentUser() : null))
      .then((current) => {
        if (cancelled) return
        setUser(current)
        setReady(true)
      })
      .catch(() => {
        if (cancelled) return
        setToken(null)
        setUser(null)
        setReady(true)
      })

    function handleAuthChange() {
      if (!getToken()) setUser(null)
    }

    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange)
    return () => {
      cancelled = true
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange)
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await loginRequest(credentials)
    setUser(session.user)
    return session
  }, [])

  const register = useCallback(async (payload) => {
    const session = await registerRequest(payload)
    setUser(session.user)
    return session
  }, [])

  const logout = useCallback(() => {
    logoutRequest()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, ready, login, register, logout }),
    [user, ready, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
