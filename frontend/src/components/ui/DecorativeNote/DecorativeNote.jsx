/**
 * Ilustración decorativa de una nota, usada en login y registro.
 */
import noteUrl from '../../../assets/images/decorations/time-note.png'
import './DecorativeNote.css'

function DecorativeNote({ className = '' }) {
  return (
    <img
      className={['decorative-note', className].filter(Boolean).join(' ')}
      src={noteUrl}
      alt=""
      width="1448"
      height="1086"
    />
  )
}

export default DecorativeNote
