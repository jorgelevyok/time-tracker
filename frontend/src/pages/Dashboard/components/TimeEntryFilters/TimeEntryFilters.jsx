/**
 * Barra de filtros del listado.
 * Busca por texto y filtra por proyecto, estado y orden.
 */
import { ArrowUpDown, Funnel, Layers, Search } from "lucide-react"
import { ENTRY_STATUS, STATUS_DETAILS, STATUS_FILTER_ALL } from "../../../../constants/entryStatus.js"
import { SORT_OPTIONS } from "../../../../constants/entrySort.js"
import Input from "../../../../components/form/Input/Input.jsx"
import Select from "../../../../components/form/Select/Select.jsx"
import "./TimeEntryFilters.css"

const iconProps = { "aria-hidden": true, size: 16, strokeWidth: 2.25 }

function TimeEntryFilters({
  projects,
  query,
  projectId,
  status,
  sort,
  onQueryChange,
  onProjectChange,
  onStatusChange,
  onSortChange,
}) {
  return (
    <div className="entry-filters">
      <Input
        id="entry-search"
        className="entry-filters__search"
        type="text"
        placeholder="Buscar tarea..."
        value={query}
        required={false}
        aria-label="Buscar tarea"
        autoComplete="off"
        icon={<Search {...iconProps} />}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <Select
        compact
        id="entry-project"
        aria-label="Filtrar por proyecto"
        value={projectId}
        icon={<Layers {...iconProps} />}
        options={[
          { value: "", label: "Todos los proyectos" },
          ...projects.map((project) => ({
            value: project.project_id_public,
            label: project.project_name,
          })),
        ]}
        onChange={onProjectChange}
      />

      <Select
        compact
        id="entry-status"
        aria-label="Filtrar por estado"
        value={status}
        icon={<Funnel {...iconProps} />}
        options={[
          { value: STATUS_FILTER_ALL, label: "Todos los estados" },
          { value: ENTRY_STATUS.DONE, label: STATUS_DETAILS[ENTRY_STATUS.DONE].label },
          { value: ENTRY_STATUS.PENDING, label: STATUS_DETAILS[ENTRY_STATUS.PENDING].label },
          { value: ENTRY_STATUS.NOT_DONE, label: STATUS_DETAILS[ENTRY_STATUS.NOT_DONE].label },
        ]}
        onChange={onStatusChange}
      />

      <Select
        compact
        id="entry-sort"
        aria-label="Ordenar registros"
        value={sort}
        icon={<ArrowUpDown {...iconProps} />}
        options={SORT_OPTIONS}
        onChange={onSortChange}
      />
    </div>
  )
}

export default TimeEntryFilters
