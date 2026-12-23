/**
 * Ilustración decorativa de un checklist, usada en login y registro.
 */
import checklistUrl from '../../../assets/images/decorations/time-checklist.png'
import './DecorativeChecklist.css'

function DecorativeChecklist({ className = '' }) {
  return (
    <img
      className={['decorative-checklist', className].filter(Boolean).join(' ')}
      src={checklistUrl}
      alt=""
      width="1448"
      height="1086"
    />
  )
}

export default DecorativeChecklist
