import { ENTRY_STATUS, STATUS_FILTER_ALL, STATUS_SORT_RANK } from "../constants/entryStatus.js"
import { ENTRY_SORT } from "../constants/entrySort.js"
import { endOfWeek, startOfWeek, toDateKey } from "./time.js"

export function countByStatus(entries) {
  const counts = {
    [ENTRY_STATUS.DONE]: 0,
    [ENTRY_STATUS.PENDING]: 0,
    [ENTRY_STATUS.NOT_DONE]: 0,
  }

  entries.forEach((entry) => {
    if (Object.hasOwn(counts, entry.status)) {
      counts[entry.status] += 1
    }
  })

  return counts
}

export function minutesOnDate(entries, date) {
  const key = toDateKey(date)
  return entries.reduce(
    (total, entry) => (entry.date === key ? total + entry.duration_minutes : total),
    0,
  )
}

export function minutesInWeek(entries, date) {
  const start = toDateKey(startOfWeek(date))
  const end = toDateKey(endOfWeek(date))
  return entries.reduce(
    (total, entry) =>
      entry.date >= start && entry.date <= end ? total + entry.duration_minutes : total,
    0,
  )
}

function fold(value) {
  return value
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

export function filterEntries(entries, { query, projectId, status }) {
  const needle = fold(query.trim())

  return entries.filter((entry) => {
    if (projectId && entry.project_public_id !== projectId) return false
    if (status && status !== STATUS_FILTER_ALL && entry.status !== status) return false
    if (!needle) return true
    return fold(`${entry.title} ${entry.description}`).includes(needle)
  })
}

function byRecent(left, right) {
  if (left.date !== right.date) return left.date < right.date ? 1 : -1
  if (left.created_at !== right.created_at) return left.created_at < right.created_at ? 1 : -1
  return left.public_id < right.public_id ? 1 : -1
}

export function sortEntries(entries, sort) {
  const list = [...entries]

  list.sort((left, right) => {
    if (sort === ENTRY_SORT.RECENT) return byRecent(left, right)
    if (sort === ENTRY_SORT.OLDEST) return byRecent(right, left)

    if (sort === ENTRY_SORT.LONGEST || sort === ENTRY_SORT.SHORTEST) {
      if (left.duration_minutes !== right.duration_minutes) {
        const direction = sort === ENTRY_SORT.LONGEST ? -1 : 1
        return (left.duration_minutes - right.duration_minutes) * direction
      }
      return byRecent(left, right)
    }

    const rank = STATUS_SORT_RANK[left.status] - STATUS_SORT_RANK[right.status]
    if (rank !== 0) return rank
    return byRecent(left, right)
  })

  return list
}
