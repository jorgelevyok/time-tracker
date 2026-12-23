/**
 * Temporizador del dashboard.
 * Mide una tarea, permite pausar/reanudar y al finalizar la guarda como registro hecho.
 */
import { Layers, Pencil } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import Input from "../../../../components/form/Input/Input.jsx"
import Select from "../../../../components/form/Select/Select.jsx"
import { formatClock } from "../../../../utils/time.js"
import TimerControls from "../TimerControls/TimerControls.jsx"
import "./Timer.css"

function Timer({ projects, disabled, onSave }) {
  const [projectId, setProjectId] = useState("")
  const [task, setTask] = useState("")
  // idle | running | paused
  const [status, setStatus] = useState("idle")
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const startedAtRef = useRef(0)
  const accumulatedRef = useRef(0)

  // Mientras corre, actualiza el reloj cada 250 ms.
  useEffect(() => {
    if (status !== "running") return undefined

    const tick = () => {
      const extra = Math.floor((Date.now() - startedAtRef.current) / 1000)
      setElapsed(accumulatedRef.current + extra)
    }

    tick()
    const timerId = window.setInterval(tick, 250)
    return () => window.clearInterval(timerId)
  }, [status])

  /** Segundos transcurridos, incluyendo el tramo actual si está corriendo. */
  function currentElapsed() {
    if (status !== "running") return accumulatedRef.current
    return accumulatedRef.current + Math.floor((Date.now() - startedAtRef.current) / 1000)
  }

  function handleStart() {
    if (!projectId) {
      setError("Elegí un proyecto para iniciar.")
      return
    }
    if (!task.trim()) {
      setError("Escribí en qué estás trabajando.")
      return
    }

    setError("")
    accumulatedRef.current = 0
    startedAtRef.current = Date.now()
    setElapsed(0)
    setStatus("running")
  }

  function handlePause() {
    accumulatedRef.current = currentElapsed()
    setElapsed(accumulatedRef.current)
    setStatus("paused")
  }

  function handleResume() {
    startedAtRef.current = Date.now()
    setStatus("running")
  }

  /** Detiene el reloj y guarda el registro. Redondea a minutos, con mínimo 1. */
  async function handleStop() {
    const seconds = currentElapsed()
    accumulatedRef.current = seconds
    setElapsed(seconds)
    setStatus("paused")

    const minutes = Math.max(1, Math.round(seconds / 60) || 0)
    setSaving(true)
    setError("")

    try {
      await onSave({
        project_id_public: projectId,
        entry_title: task.trim(),
        entry_duration_minutes: minutes,
        entry_status: "DONE",
      })
      accumulatedRef.current = 0
      setElapsed(0)
      setTask("")
      setStatus("idle")
    } catch (saveError) {
      setError(saveError.message || "No se pudo guardar el registro.")
    } finally {
      setSaving(false)
    }
  }

  // Proyecto y tarea no se pueden cambiar mientras el timer está activo.
  const locked = disabled || saving || status !== "idle"

  return (
    <section className="timer" aria-labelledby="timer-title">
      <div className="timer__heading">
        <h2 className="timer__title" id="timer-title">
          Registrá tu tiempo
        </h2>
        <svg className="timer__sparks" viewBox="0 0 28 26" aria-hidden="true">
          <path d="M7 20 L12 6" />
          <path d="M16 18 L21 4" />
        </svg>
      </div>

      <div className="timer__clock">
        <p className="timer__clock-value">{formatClock(elapsed)}</p>
      </div>

      {error ? (
        <p className="timer__error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="timer__fields">
        <Select
          id="timer-project"
          label="Proyecto"
          value={projectId}
          disabled={locked}
          icon={<Layers aria-hidden="true" size={18} strokeWidth={2.25} />}
          options={[
            { value: "", label: "Seleccionar proyecto" },
            ...projects.map((project) => ({
              value: project.project_id_public,
              label: project.project_name,
            })),
          ]}
          onChange={(value) => {
            setProjectId(value)
            setError("")
          }}
        />

        <Input
          id="timer-task"
          name="task"
          label="Tarea"
          placeholder="¿En qué estás trabajando?"
          value={task}
          disabled={locked}
          required={false}
          icon={<Pencil aria-hidden="true" size={18} strokeWidth={2.25} />}
          onChange={(event) => {
            setTask(event.target.value)
            setError("")
          }}
        />
      </div>

      <TimerControls
        status={status}
        disabled={disabled || saving}
        onStart={handleStart}
        onPause={handlePause}
        onResume={handleResume}
        onStop={handleStop}
      />

      <p className="timer__motto">
        <span className="timer__motto-line" aria-hidden="true" />
        Cada minuto cuenta.
        <span className="timer__motto-line" aria-hidden="true" />
      </p>
    </section>
  )
}

export default Timer
