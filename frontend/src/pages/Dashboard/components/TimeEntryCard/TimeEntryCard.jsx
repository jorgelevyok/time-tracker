import { Calendar, Pencil, Trash } from "lucide-react"
import { ENTRY_STATUS } from "../../../../constants/entryStatus.js"
import { formatEntryDate, formatMinutes } from "../../../../utils/time.js"
import StatusSelect from "../StatusSelect/StatusSelect.jsx"
import "./TimeEntryCard.css"

const CARD_TONE = {
  [ENTRY_STATUS.DONE]: "done",
  [ENTRY_STATUS.PENDING]: "pending",
  [ENTRY_STATUS.NOT_DONE]: "not-done",
}

function TimeEntryCard({ entry, project, onStatusChange }) {
  return (
    <li className={`entry-card entry-card--${CARD_TONE[entry.status]}`}>
      <div className="entry-card__body">
        <p className="entry-card__project">{project?.name ?? "Proyecto"}</p>
        <h3 className="entry-card__title">{entry.title}</h3>
        <p className="entry-card__description">{entry.description}</p>
        <p className="entry-card__date">
          <Calendar aria-hidden="true" size={14} strokeWidth={2.25} />
          <time dateTime={entry.date}>{formatEntryDate(entry.date)}</time>
        </p>
      </div>

      <div className="entry-card__tools">
        <StatusSelect
          id={`status-${entry.public_id}`}
          value={entry.status}
          title={entry.title}
          onChange={(status) => onStatusChange(entry.public_id, status)}
        />
        <span className="entry-card__divider" aria-hidden="true" />
        <p className="entry-card__duration">{formatMinutes(entry.duration_minutes)}</p>
        <div className="entry-card__actions">
          <button type="button" className="entry-card__action" aria-label={`Editar ${entry.title}`}>
            <Pencil aria-hidden="true" size={18} strokeWidth={2.15} />
          </button>
          <button type="button" className="entry-card__action" aria-label={`Eliminar ${entry.title}`}>
            <Trash aria-hidden="true" size={18} strokeWidth={2.15} />
          </button>
        </div>
      </div>
    </li>
  )
}

export default TimeEntryCard
