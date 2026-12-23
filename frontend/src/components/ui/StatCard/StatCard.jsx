/**
 * Tarjeta de una métrica: ícono, etiqueta y valor.
 */
import "./StatCard.css"

function StatCard({ icon, label, value, tone }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <p className="stat-card__label">
        {icon}
        <span>{label}</span>
      </p>
      <p className="stat-card__value">{value}</p>
    </article>
  )
}

export default StatCard
