/**
 * Fondo de papel de la aplicación.
 * Envuelve el contenido de login, registro y dashboard.
 */
import './PaperBackground.css'

function PaperBackground({ children }) {
  return <div className="paper-background">{children}</div>
}

export default PaperBackground
