/**
 * Tarjeta de un registro.
 * Muestra proyecto, título, fecha, duración, estado y acciones de editar/eliminar.
 */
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

function TimeEntryCard({ entry, project, onStatusChange, onEdit, onDelete }) {
  const title = entry.entry_title
  const description = entry.entry_description

  return (
    <li className={`entry-card entry-card--${CARD_TONE[entry.entry_status]}`}>
      <div className="entry-card__body">
        <p className="entry-card__project">{project?.project_name ?? "Proyecto"}</p>
        <h3 className="entry-card__title">{title}</h3>
        {description ? <p className="entry-card__description">{description}</p> : null}
        <p className="entry-card__date">
          <Calendar aria-hidden="true" size={14} strokeWidth={2.25} />
          <time dateTime={entry.entry_date}>{formatEntryDate(entry.entry_date)}</time>
        </p>
      </div>

      <div className="entry-card__tools">
        <StatusSelect
          id={`status-${entry.entry_id_public}`}
          value={entry.entry_status}
          title={title}
          onChange={(status) => onStatusChange(entry.entry_id_public, status)}
        />
        <span className="entry-card__divider" aria-hidden="true" />
        <p className="entry-card__duration">{formatMinutes(entry.entry_duration_minutes)}</p>
        <div className="entry-card__actions">
          <button
            type="button"
            className="entry-card__action"
            aria-label={`Editar ${title}`}
            onClick={() => onEdit(entry)}
          >
            <Pencil aria-hidden="true" size={18} strokeWidth={2.15} />
          </button>
          <button
            type="button"
            className="entry-card__action"
            aria-label={`Eliminar ${title}`}
            onClick={() => onDelete(entry)}
          >
            <Trash aria-hidden="true" size={18} strokeWidth={2.15} />
          </button>
        </div>
      </div>
    </li>
  )
}

export default TimeEntryCard
