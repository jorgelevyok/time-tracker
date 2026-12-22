import axios from "axios"

const TOKEN_KEY = "time_tracker_token"
export const AUTH_CHANGE_EVENT = "time_tracker_auth"

export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.details = details
  }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }

  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

function readMessage(payload) {
  if (!payload) return "No se pudo completar la solicitud."
  if (typeof payload === "string") return payload
  if (Array.isArray(payload)) {
    const text = payload.filter((item) => typeof item === "string" && item).join(" ")
    return text || "No se pudo completar la solicitud."
  }
  if (typeof payload === "object") {
    if (typeof payload.es === "string" && payload.es) return payload.es
    if (payload.message) return readMessage(payload.message)
    if (typeof payload.en === "string" && payload.en) return payload.en
  }
  return "No se pudo completar la solicitud."
}

function toApiError(error) {
  if (error instanceof ApiError) return error

  if (!error.response) {
    return new ApiError("No se pudo conectar con el servidor.")
  }

  const { status, data } = error.response
  return new ApiError(readMessage(data?.message ?? data), {
    status,
    details: data ?? null,
  })
}

api.interceptors.request.use((config) => {
  if (!config.baseURL) {
    return Promise.reject(new ApiError("Falta la variable de entorno VITE_API_URL."))
  }

  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === "object" && body.success === true && "data" in body) {
      response.data = body.data
    }
    return response
  },
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ""
    const isCredentialRequest = url.includes("/auth/login") || url.includes("/auth/register")

    if (status === 401 && !isCredentialRequest) {
      setToken(null)
    }

    return Promise.reject(toApiError(error))
  },
)
