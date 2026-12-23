/**
 * Modal para crear o editar un registro de tiempo.
 * Si recibe entry, precarga los datos; si no, arranca vacío.
 */
import { useEffect, useId, useRef, useState } from "react"
import Button from "../../../../components/form/Button/Button.jsx"
import Input from "../../../../components/form/Input/Input.jsx"
import Select from "../../../../components/form/Select/Select.jsx"
import { ENTRY_STATUS, STATUS_DETAILS } from "../../../../constants/entryStatus.js"
import { toDateKey } from "../../../../utils/time.js"
import "./EntryForm.css"

const STATUS_OPTIONS = Object.values(ENTRY_STATUS).map((status) => ({
  value: status,
  label: STATUS_DETAILS[status].label,
}))

function emptyForm() {
  return {
    project_id_public: "",
    entry_title: "",
    entry_description: "",
    entry_duration_minutes: "0",
    entry_date: toDateKey(new Date()),
    entry_status: ENTRY_STATUS.PENDING,
  }
}

function formFromEntry(entry) {
  if (!entry) return emptyForm()
  return {
    project_id_public: entry.project?.project_id_public ?? "",
    entry_title: entry.entry_title ?? "",
    entry_description: entry.entry_description ?? "",
    entry_duration_minutes: String(entry.entry_duration_minutes ?? 0),
    entry_date: entry.entry_date ?? toDateKey(new Date()),
    entry_status: entry.entry_status ?? ENTRY_STATUS.PENDING,
  }
}

function EntryForm({ projects, entry, saving, error, onClose, onSubmit }) {
  const titleId = useId()
  const titleRef = useRef(null)
  const [form, setForm] = useState(() => formFromEntry(entry))
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const title = form.entry_title.trim()
    const minutes = Number(form.entry_duration_minutes)

    if (!form.project_id_public) nextErrors.project_id_public = "Elegí un proyecto."
    if (!title) nextErrors.entry_title = "Ingresá un título."
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) {
      nextErrors.entry_duration_minutes = "Ingresá minutos entre 0 y 1440."
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.entry_date)) {
      nextErrors.entry_date = "Ingresá una fecha válida."
    }

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      project_id_public: form.project_id_public,
      entry_title: title,
      entry_description: form.entry_description.trim(),
      entry_duration_minutes: minutes,
      entry_date: form.entry_date,
      entry_status: form.entry_status,
    })
  }

  return (
    <div className="entry-modal" role="presentation" onMouseDown={onClose}>
      <form
        className="entry-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 className="entry-modal__title" id={titleId}>
          {entry ? "Editar registro" : "Nuevo registro"}
        </h2>

        {error ? (
          <p className="entry-modal__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="entry-modal__fields">
          <Select
            id="entry-form-project"
            label="Proyecto"
            value={form.project_id_public}
            disabled={saving}
            options={[
              { value: "", label: "Seleccionar proyecto" },
              ...projects.map((project) => ({
                value: project.project_id_public,
                label: project.project_name,
              })),
            ]}
            onChange={(value) => updateField("project_id_public", value)}
          />
          {fieldErrors.project_id_public ? (
            <p className="entry-modal__field-error">{fieldErrors.project_id_public}</p>
          ) : null}

          <Input
            inputRef={titleRef}
            id="entry-form-title"
            name="entry_title"
            label="Título"
            value={form.entry_title}
            disabled={saving}
            error={fieldErrors.entry_title}
            onChange={(event) => updateField("entry_title", event.target.value)}
          />

          <label className="entry-modal__label" htmlFor="entry-form-description">
            Descripción
          </label>
          <textarea
            id="entry-form-description"
            className="entry-modal__textarea"
            name="entry_description"
            rows={3}
            maxLength={500}
            value={form.entry_description}
            disabled={saving}
            onChange={(event) => updateField("entry_description", event.target.value)}
          />

          <div className="entry-modal__row">
            <Input
              id="entry-form-duration"
              name="entry_duration_minutes"
              type="number"
              min="0"
              max="1440"
              label="Minutos"
              value={form.entry_duration_minutes}
              disabled={saving}
              error={fieldErrors.entry_duration_minutes}
              onChange={(event) => updateField("entry_duration_minutes", event.target.value)}
            />
            <Input
              id="entry-form-date"
              name="entry_date"
              type="date"
              label="Fecha"
              value={form.entry_date}
              disabled={saving}
              error={fieldErrors.entry_date}
              onChange={(event) => updateField("entry_date", event.target.value)}
            />
          </div>

          <Select
            id="entry-form-status"
            label="Estado"
            value={form.entry_status}
            disabled={saving}
            options={STATUS_OPTIONS}
            onChange={(value) => updateField("entry_status", value)}
          />
        </div>

        <div className="entry-modal__actions">
          <Button type="button" className="entry-modal__cancel" disabled={saving} onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={saving} loadingLabel="Guardando">
            Guardar
          </Button>
        </div>
      </form>
    </div>
  )
}

export default EntryForm
