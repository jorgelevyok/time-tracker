/**
 * Paginación del listado de registros.
 * Muestra hasta 5 números de página alrededor de la actual.
 */
import { ChevronLeft, ChevronRight } from "lucide-react"
import "./Pagination.css"

function pageCountFor(total, pageSize) {
  if (pageSize < 1) return 1
  return Math.max(1, Math.ceil(total / pageSize))
}

function visiblePages(current, count) {
  const windowSize = 5
  if (count <= windowSize) {
    return Array.from({ length: count }, (_, index) => index + 1)
  }

  const half = Math.floor(windowSize / 2)
  let start = Math.max(1, current - half)
  let end = start + windowSize - 1

  if (end > count) {
    end = count
    start = end - windowSize + 1
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

function Pagination({ page, total, pageSize, onPageChange }) {
  const pageCount = pageCountFor(total, pageSize)
  const current = Math.min(Math.max(page, 1), pageCount)
  const pages = visiblePages(current, pageCount)
  const atStart = current <= 1
  const atEnd = current >= pageCount || total === 0

  return (
    <nav className="pagination" aria-label="Paginación de registros">
      <button
        type="button"
        className="pagination__button"
        aria-label="Página anterior"
        disabled={atStart}
        onClick={() => onPageChange(current - 1)}
      >
        <ChevronLeft aria-hidden="true" size={16} strokeWidth={2.4} />
      </button>

      {pages.map((pageNumber) => {
        const isCurrent = pageNumber === current
        return (
          <button
            key={pageNumber}
            type="button"
            className={["pagination__button", isCurrent ? "pagination__button--active" : ""]
              .filter(Boolean)
              .join(" ")}
            aria-label={`Página ${pageNumber}`}
            aria-current={isCurrent ? "page" : undefined}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </button>
        )
      })}

      <button
        type="button"
        className="pagination__button"
        aria-label="Página siguiente"
        disabled={atEnd}
        onClick={() => onPageChange(current + 1)}
      >
        <ChevronRight aria-hidden="true" size={16} strokeWidth={2.4} />
      </button>
    </nav>
  )
}

export default Pagination
