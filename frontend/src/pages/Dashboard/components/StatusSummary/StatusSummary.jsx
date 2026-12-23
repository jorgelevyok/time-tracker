/**
 * Resumen de estados.
 * Muestra cuántos registros hay en Hecho, Pendiente y No hecho, y permite filtrar al hacer click.
 */
import { ENTRY_STATUS } from "../../../../constants/entryStatus.js"
import { formatCount } from "../../../../utils/time.js"
import StatusCard from "../StatusCard/StatusCard.jsx"
import "./StatusSummary.css"

const SUMMARY_STATUSES = [ENTRY_STATUS.DONE, ENTRY_STATUS.PENDING, ENTRY_STATUS.NOT_DONE]

function StatusSummary({ counts, activeStatus, onToggle }) {
  return (
    <div className="status-summary">
      {SUMMARY_STATUSES.map((status) => (
        <StatusCard
          key={status}
          status={status}
          count={formatCount(counts[status])}
          selected={activeStatus === status}
          onSelect={onToggle}
        />
      ))}
    </div>
  )
}

export default StatusSummary
