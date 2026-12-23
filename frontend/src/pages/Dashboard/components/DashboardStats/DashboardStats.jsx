/**
 * Estadísticas del dashboard: horas de hoy, horas de la semana y cantidad de proyectos.
 */
import { Calendar, Clock, Layers } from "lucide-react"
import StatCard from "../../../../components/ui/StatCard/StatCard.jsx"
import "./DashboardStats.css"

function DashboardStats({ hoursToday, hoursWeek, projectCount }) {
  return (
    <div className="dashboard-stats">
      <StatCard
        tone="yellow"
        label="Horas hoy"
        value={hoursToday}
        icon={<Clock aria-hidden="true" size={18} strokeWidth={2.25} />}
      />
      <StatCard
        tone="mint"
        label="Esta semana"
        value={hoursWeek}
        icon={<Calendar aria-hidden="true" size={18} strokeWidth={2.25} />}
      />
      <StatCard
        tone="blue"
        label="Proyectos"
        value={projectCount}
        icon={<Layers aria-hidden="true" size={18} strokeWidth={2.25} />}
      />
    </div>
  )
}

export default DashboardStats
