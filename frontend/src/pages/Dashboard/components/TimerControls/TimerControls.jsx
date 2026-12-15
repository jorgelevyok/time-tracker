import { Pause, Play, Square } from "lucide-react"
import Button from "../../../../components/form/Button/Button.jsx"
import "./TimerControls.css"

const controls = [
  { label: "Iniciar", tone: "start", icon: Play },
  { label: "Pausar", tone: "pause", icon: Pause },
  { label: "Reanudar", tone: "resume", icon: Play },
  { label: "Finalizar", tone: "stop", icon: Square },
]

function TimerControls() {
  return (
    <div className="timer-controls" role="group" aria-label="Controles del cronómetro">
      {controls.map((control) => {
        const Icon = control.icon
        return (
          <Button
            key={control.tone}
            className={`timer-controls__button timer-controls__button--${control.tone}`}
            type="button"
          >
            <Icon aria-hidden="true" size={control.tone === "stop" ? 16 : 18} strokeWidth={2.4} />
            {control.label}
          </Button>
        )
      })}
    </div>
  )
}

export default TimerControls
