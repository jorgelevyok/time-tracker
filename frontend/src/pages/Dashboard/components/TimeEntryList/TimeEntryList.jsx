import TimeEntryCard from "../TimeEntryCard/TimeEntryCard.jsx"
import "./TimeEntryList.css"

function TimeEntryList({ entries, projectsById, onStatusChange }) {
  if (entries.length === 0) {
    return <p className="entry-list__empty">No hay registros para estos filtros.</p>
  }

  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <TimeEntryCard
          key={entry.public_id}
          entry={entry}
          project={projectsById.get(entry.project_public_id)}
          onStatusChange={onStatusChange}
        />
      ))}
    </ul>
  )
}

export default TimeEntryList
