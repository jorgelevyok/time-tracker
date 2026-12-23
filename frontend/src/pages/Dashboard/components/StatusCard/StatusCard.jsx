/**
 * Tarjeta clickeable de un estado.
 * Al seleccionarla, el dashboard filtra el listado por ese estado.
 */
import { CircleX, Clock, SquareCheck } from "lucide-react"
import { ENTRY_STATUS, STATUS_DETAILS } from "../../../../constants/entryStatus.js"
import "./StatusCard.css"

const STATUS_ICONS = {
  [ENTRY_STATUS.DONE]: SquareCheck,
  [ENTRY_STATUS.PENDING]: Clock,
  [ENTRY_STATUS.NOT_DONE]: CircleX,
}

function StatusCard({ status, count, selected, onSelect }) {
  const details = STATUS_DETAILS[status]
  const Icon = STATUS_ICONS[status]

  return (
    <button
      type="button"
      className={[
        "status-card",
        `status-card--${details.tone}`,
        selected ? "status-card--active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={selected}
      onClick={() => onSelect(status)}
    >
      <span className="status-card__label">
        <Icon aria-hidden="true" size={18} strokeWidth={2.25} />
        {details.summary}
      </span>
      <span className="status-card__value">{count}</span>
    </button>
  )
}

export default StatusCard
