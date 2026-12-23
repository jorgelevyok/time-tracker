/**
 * Utilidades de fecha y duración.
 * Convierten fechas a claves YYYY-MM-DD y formatean relojes, minutos y textos.
 */

/** Fecha local en YYYY-MM-DD, el mismo formato que usa la API. */
export function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

/** Interpreta YYYY-MM-DD como fecha local, sin corrimiento de zona horaria. */
export function parseDateKey(value) {
  const [year, month, day] = value.split("-").map(Number)
  return new Date(year, month - 1, day)
}

/** Lunes de la semana de la fecha dada. */
export function startOfWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const weekday = start.getDay()
  const offset = weekday === 0 ? -6 : 1 - weekday
  start.setDate(start.getDate() + offset)
  return start
}

/** Domingo de la semana de la fecha dada. */
export function endOfWeek(date) {
  const end = startOfWeek(date)
  end.setDate(end.getDate() + 6)
  return end
}

/** Segundos a HH:MM:SS, usado por el temporizador. */
export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.trunc(Number(totalSeconds) || 0))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
}

/** Minutos a HH:MM, usado en tarjetas y estadísticas. */
export function formatMinutes(totalMinutes) {
  const minutes = Math.max(0, Math.trunc(Number(totalMinutes) || 0))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${String(hours).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
}

/** Número con dos dígitos, por ejemplo 03. */
export function formatCount(value) {
  return String(Math.max(0, Math.trunc(Number(value) || 0))).padStart(2, "0")
}

/** Fecha larga para el encabezado del dashboard. */
export function formatHeadingDate(date) {
  const weekday = new Intl.DateTimeFormat("es-AR", { weekday: "long" }).format(date)
  const day = new Intl.DateTimeFormat("es-AR", { day: "numeric" }).format(date)
  const month = new Intl.DateTimeFormat("es-AR", { month: "long" }).format(date)
  return `${weekday}, ${day} de ${month}`.toLocaleUpperCase("es-AR")
}

/** Fecha larga para una tarjeta de registro. */
export function formatEntryDate(dateKey) {
  const date = parseDateKey(dateKey)
  const month = new Intl.DateTimeFormat("es-AR", { month: "long" }).format(date)
  return `${date.getDate()} de ${month} de ${date.getFullYear()}`
}
