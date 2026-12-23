/**
 * Lista de registros de la página actual.
 * Si no hay resultados, muestra el mensaje vacío.
 */
import TimeEntryCard from "../TimeEntryCard/TimeEntryCard.jsx"
import "./TimeEntryList.css"

function TimeEntryList({ entries, projectsById, emptyMessage, onStatusChange, onEdit, onDelete }) {
  if (entries.length === 0) {
    return <p className="entry-list__empty">{emptyMessage}</p>
  }

  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <TimeEntryCard
          key={entry.entry_id_public}
          entry={entry}
          project={entry.project ?? projectsById.get(entry.project?.project_id_public)}
          onStatusChange={onStatusChange}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TimeEntryList
