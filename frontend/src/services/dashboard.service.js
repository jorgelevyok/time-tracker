/**
 * Calcula estadísticas del dashboard a partir de registros y proyectos.
 * Hoy el Dashboard arma estos números en el cliente con utils/entries.js.
 */
import { ENTRY_STATUS } from "../constants/entryStatus.js"
import { endOfWeek, startOfWeek, toDateKey } from "../utils/time.js"
import { getAll as getProjects } from "./projects.service.js"
import { getAll as getTimeEntries } from "./timeEntries.service.js"

function emptyCounts() {
  return {
    [ENTRY_STATUS.DONE]: 0,
    [ENTRY_STATUS.PENDING]: 0,
    [ENTRY_STATUS.NOT_DONE]: 0,
  }
}

/** Suma minutos de hoy, de la semana, cantidad de proyectos y conteo por estado. */
export async function getStats(date = new Date()) {
  const [entries, projects] = await Promise.all([getTimeEntries(), getProjects()])
  const list = Array.isArray(entries) ? entries : []
  const today = toDateKey(date)
  const weekStart = toDateKey(startOfWeek(date))
  const weekEnd = toDateKey(endOfWeek(date))
  const counts = emptyCounts()
  let minutesToday = 0
  let minutesWeek = 0

  list.forEach((entry) => {
    if (Object.hasOwn(counts, entry.entry_status)) {
      counts[entry.entry_status] += 1
    }

    const minutes = Number(entry.entry_duration_minutes) || 0
    if (entry.entry_date === today) minutesToday += minutes
    if (entry.entry_date >= weekStart && entry.entry_date <= weekEnd) minutesWeek += minutes
  })

  return {
    minutes_today: minutesToday,
    minutes_week: minutesWeek,
    project_count: Array.isArray(projects) ? projects.length : 0,
    counts,
  }
}
