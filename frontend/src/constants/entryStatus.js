export const ENTRY_STATUS = {
  DONE: "DONE",
  PENDING: "PENDING",
  NOT_DONE: "NOT_DONE",
}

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

export const STATUS_SORT_RANK = {
  [ENTRY_STATUS.PENDING]: 0,
  [ENTRY_STATUS.NOT_DONE]: 1,
  [ENTRY_STATUS.DONE]: 2,
}
