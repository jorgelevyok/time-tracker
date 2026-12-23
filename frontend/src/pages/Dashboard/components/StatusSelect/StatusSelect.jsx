/**
 * Selector de estado de un registro.
 * Cambia entre Hecho, Pendiente y No hecho.
 */
import { CircleX, Clock, SquareCheck } from "lucide-react"
import { ENTRY_STATUS, STATUS_DETAILS } from "../../../../constants/entryStatus.js"
import Select from "../../../../components/form/Select/Select.jsx"
import "./StatusSelect.css"

const STATUS_ICONS = {
  [ENTRY_STATUS.DONE]: SquareCheck,
  [ENTRY_STATUS.PENDING]: Clock,
  [ENTRY_STATUS.NOT_DONE]: CircleX,
}

const STATUS_OPTIONS = Object.values(ENTRY_STATUS).map((status) => ({
  value: status,
  label: STATUS_DETAILS[status].label,
}))

function StatusSelect({ id, value, title, onChange }) {
  const Icon = STATUS_ICONS[value]

  return (
    <Select
      compact
      className="status-select"
      id={id}
      aria-label={`Cambiar estado de ${title}`}
      value={value}
      icon={<Icon aria-hidden="true" size={16} strokeWidth={2.25} />}
      options={STATUS_OPTIONS}
      onChange={onChange}
    />
  )
}

export default StatusSelect
