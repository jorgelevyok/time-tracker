/**
 * Ilustración decorativa de un gráfico, usada en login y registro.
 */
import chartUrl from '../../../assets/images/decorations/bar-chart.png'
import './DecorativeChart.css'

function DecorativeChart({ className = '' }) {
  return (
    <img
      className={['decorative-chart', className].filter(Boolean).join(' ')}
      src={chartUrl}
      alt=""
      width="1448"
      height="1086"
    />
  )
}

export default DecorativeChart
