/**
 * Estados de un registro de tiempo y textos/colores para mostrarlos en la UI.
 */

export const ENTRY_STATUS = {
  DONE: "DONE",
  PENDING: "PENDING",
  NOT_DONE: "NOT_DONE",
}

/** Valor del filtro cuando se muestran todos los estados. */
export const STATUS_FILTER_ALL = "ALL"

export const STATUS_DETAILS = {
  [ENTRY_STATUS.DONE]: {
    label: "Hecho",
    summary: "Hechos",
    tone: "mint",
  },
  [ENTRY_STATUS.PENDING]: {
    label: "Pendiente",
    summary: "Pendientes",
    tone: "yellow",
  },
  [ENTRY_STATUS.NOT_DONE]: {
    label: "No hecho",
    summary: "No hechos",
    tone: "pink",
  },
}

/** Orden por defecto: primero pendientes, después no hechos, al final hechos. */
export const STATUS_SORT_RANK = {
  [ENTRY_STATUS.PENDING]: 0,
  [ENTRY_STATUS.NOT_DONE]: 1,
  [ENTRY_STATUS.DONE]: 2,
}
