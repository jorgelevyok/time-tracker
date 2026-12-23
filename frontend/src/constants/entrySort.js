/**
 * Opciones de orden del listado de registros.
 */

export const ENTRY_SORT = {
  STATUS: "status",
  RECENT: "recent",
  OLDEST: "oldest",
  LONGEST: "longest",
  SHORTEST: "shortest",
}

export const SORT_OPTIONS = [
  { value: ENTRY_SORT.STATUS, label: "Ordenar por: Estado" },
  { value: ENTRY_SORT.RECENT, label: "Fecha más reciente" },
  { value: ENTRY_SORT.OLDEST, label: "Fecha más antigua" },
  { value: ENTRY_SORT.LONGEST, label: "Mayor duración" },
  { value: ENTRY_SORT.SHORTEST, label: "Menor duración" },
]
