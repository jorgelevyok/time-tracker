/**
 * Operaciones sobre la lista de registros: conteos, minutos, filtros y orden.
 */
import { ENTRY_STATUS, STATUS_FILTER_ALL, STATUS_SORT_RANK } from "../constants/entryStatus.js"
import { ENTRY_SORT } from "../constants/entrySort.js"
import { endOfWeek, startOfWeek, toDateKey } from "./time.js"

/** Cuenta cuántos registros hay en cada estado. */
export function countByStatus(entries) {
  const counts = {
    [ENTRY_STATUS.DONE]: 0,
    [ENTRY_STATUS.PENDING]: 0,
    [ENTRY_STATUS.NOT_DONE]: 0,
  }

  entries.forEach((entry) => {
    if (Object.hasOwn(counts, entry.entry_status)) {
      counts[entry.entry_status] += 1
    }
  })

  return counts
}

/** Suma los minutos de los registros de una fecha. */
export function minutesOnDate(entries, date) {
  const key = toDateKey(date)
  return entries.reduce(
    (total, entry) =>
      entry.entry_date === key ? total + (Number(entry.entry_duration_minutes) || 0) : total,
    0,
  )
}

/** Suma los minutos de la semana (lunes a domingo) de la fecha dada. */
export function minutesInWeek(entries, date) {
  const start = toDateKey(startOfWeek(date))
  const end = toDateKey(endOfWeek(date))
  return entries.reduce(
    (total, entry) =>
      entry.entry_date >= start && entry.entry_date <= end
        ? total + (Number(entry.entry_duration_minutes) || 0)
        : total,
    0,
  )
}

/** Pasa el texto a minúsculas y saca tildes para buscar sin distinguir acentos. */
function fold(value) {
  return String(value ?? "")
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

/** Filtra por proyecto, estado y texto en título o descripción. */
export function filterEntries(entries, { query, projectId, status }) {
  const needle = fold(query.trim())

  return entries.filter((entry) => {
    if (projectId && entry.project?.project_id_public !== projectId) return false
    if (status && status !== STATUS_FILTER_ALL && entry.entry_status !== status) return false
    if (!needle) return true
    return fold(`${entry.entry_title} ${entry.entry_description ?? ""}`).includes(needle)
  })
}

/** Ordena del más reciente al más antiguo. */
function byRecent(left, right) {
  if (left.entry_date !== right.entry_date) return left.entry_date < right.entry_date ? 1 : -1
  if (left.entry_created_at !== right.entry_created_at) {
    return left.entry_created_at < right.entry_created_at ? 1 : -1
  }
  return left.entry_id_public < right.entry_id_public ? 1 : -1
}

/** Ordena una copia de la lista según la opción elegida. */
export function sortEntries(entries, sort) {
  const list = [...entries]

  list.sort((left, right) => {
    if (sort === ENTRY_SORT.RECENT) return byRecent(left, right)
    if (sort === ENTRY_SORT.OLDEST) return byRecent(right, left)

    if (sort === ENTRY_SORT.LONGEST || sort === ENTRY_SORT.SHORTEST) {
      const leftMinutes = Number(left.entry_duration_minutes) || 0
      const rightMinutes = Number(right.entry_duration_minutes) || 0
      if (leftMinutes !== rightMinutes) {
        const direction = sort === ENTRY_SORT.LONGEST ? -1 : 1
        return (leftMinutes - rightMinutes) * direction
      }
      return byRecent(left, right)
    }

    const rank = STATUS_SORT_RANK[left.entry_status] - STATUS_SORT_RANK[right.entry_status]
    if (rank !== 0) return rank
    return byRecent(left, right)
  })

  return list
}
