import { Layers, Pencil } from "lucide-react"
import { useState } from "react"
import Input from "../../../../components/form/Input/Input.jsx"
import Select from "../../../../components/form/Select/Select.jsx"
import TimerControls from "../TimerControls/TimerControls.jsx"
import "./Timer.css"

function Timer({ projects }) {
  const [projectId, setProjectId] = useState("")
  const [task, setTask] = useState("")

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
        <p className="timer__clock-value">00:00:00</p>
      </div>

      <div className="timer__fields">
        <Select
          id="timer-project"
          label="Proyecto"
          value={projectId}
          icon={<Layers aria-hidden="true" size={18} strokeWidth={2.25} />}
          options={[
            { value: "", label: "Seleccionar proyecto" },
            ...projects.map((project) => ({
              value: project.public_id,
              label: project.name,
            })),
          ]}
          onChange={setProjectId}
        />

        <Input
          id="timer-task"
          name="task"
          label="Tarea"
          placeholder="¿En qué estás trabajando?"
          value={task}
          required={false}
          icon={<Pencil aria-hidden="true" size={18} strokeWidth={2.25} />}
          onChange={(event) => setTask(event.target.value)}
        />
      </div>

      <TimerControls />

      <p className="timer__motto">
        <span className="timer__motto-line" aria-hidden="true" />
        Cada minuto cuenta.
        <span className="timer__motto-line" aria-hidden="true" />
      </p>
    </section>
  )
}

export default Timer
