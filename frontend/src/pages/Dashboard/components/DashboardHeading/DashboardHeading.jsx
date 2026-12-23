/**
 * Encabezado del dashboard.
 * Muestra la fecha de hoy, el título y un subtítulo.
 */
import { formatHeadingDate } from "../../../../utils/time.js"
import "./DashboardHeading.css"

function DashboardHeading({ date }) {
  return (
    <div className="dashboard-heading">
      <p className="dashboard-heading__date">{formatHeadingDate(date)}</p>
      <div className="dashboard-heading__title-row">
        <h1 className="dashboard-heading__title">
          <span className="dashboard-heading__mark" aria-hidden="true" />
          <span className="dashboard-heading__title-text">Mi jornada.</span>
        </h1>
        <svg className="dashboard-heading__sparks" viewBox="0 0 28 26" aria-hidden="true">
          <path d="M7 20 L12 6" />
          <path d="M16 18 L21 4" />
        </svg>
      </div>
      <p className="dashboard-heading__subtitle">Organizá tus proyectos y registrá tu tiempo.</p>
    </div>
  )
}

export default DashboardHeading
