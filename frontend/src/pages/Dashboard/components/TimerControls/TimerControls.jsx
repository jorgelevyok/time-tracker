/**
 * Botones del temporizador.
 * Cada acción se habilita según el estado: idle, running o paused.
 */
import { Pause, Play, Square } from "lucide-react"
import Button from "../../../../components/form/Button/Button.jsx"
import "./TimerControls.css"

function TimerControls({ status, disabled, onStart, onPause, onResume, onStop }) {
  return (
    <div className="timer-controls" role="group" aria-label="Controles del cronómetro">
      <Button
        className="timer-controls__button timer-controls__button--start"
        type="button"
        disabled={disabled || status !== "idle"}
        onClick={onStart}
      >
        <Play aria-hidden="true" size={18} strokeWidth={2.4} />
        Iniciar
      </Button>
      <Button
        className="timer-controls__button timer-controls__button--pause"
        type="button"
        disabled={disabled || status !== "running"}
        onClick={onPause}
      >
        <Pause aria-hidden="true" size={18} strokeWidth={2.4} />
        Pausar
      </Button>
      <Button
        className="timer-controls__button timer-controls__button--resume"
        type="button"
        disabled={disabled || status !== "paused"}
        onClick={onResume}
      >
        <Play aria-hidden="true" size={18} strokeWidth={2.4} />
        Reanudar
      </Button>
      <Button
        className="timer-controls__button timer-controls__button--stop"
        type="button"
        disabled={disabled || (status !== "running" && status !== "paused")}
        onClick={onStop}
      >
        <Square aria-hidden="true" size={16} strokeWidth={2.4} />
        Finalizar
      </Button>
    </div>
  )
}

export default TimerControls
