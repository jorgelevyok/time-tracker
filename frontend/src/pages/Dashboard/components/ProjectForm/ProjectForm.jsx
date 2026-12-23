/**
 * Modal para crear un proyecto.
 * Pide nombre obligatorio y una descripción opcional.
 */
import { useEffect, useId, useRef, useState } from "react"
import Button from "../../../../components/form/Button/Button.jsx"
import Input from "../../../../components/form/Input/Input.jsx"
import "./ProjectForm.css"

function ProjectForm({ saving, error, onClose, onSubmit }) {
  const titleId = useId()
  const nameRef = useRef(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [nameError, setNameError] = useState("")

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setNameError("Ingresá un nombre.")
      nameRef.current?.focus()
      return
    }

    if (trimmedName.length > 80) {
      setNameError("El nombre puede tener hasta 80 caracteres.")
      nameRef.current?.focus()
      return
    }

    onSubmit({
      project_name: trimmedName,
      project_description: description.trim(),
    })
  }

  return (
    <div className="project-modal" role="presentation" onMouseDown={onClose}>
      <form
        className="project-modal__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2 className="project-modal__title" id={titleId}>
          Nuevo proyecto
        </h2>

        {error ? (
          <p className="project-modal__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="project-modal__fields">
          <Input
            inputRef={nameRef}
            id="project-form-name"
            name="project_name"
            label="Nombre"
            maxLength={80}
            value={name}
            disabled={saving}
            error={nameError}
            onChange={(event) => {
              setName(event.target.value)
              if (nameError) setNameError("")
            }}
          />

          <label className="project-modal__label" htmlFor="project-form-description">
            Descripción
          </label>
          <textarea
            id="project-form-description"
            className="project-modal__textarea"
            name="project_description"
            rows={3}
            maxLength={255}
            value={description}
            disabled={saving}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="project-modal__actions">
          <Button type="button" className="project-modal__cancel" disabled={saving} onClick={onClose}>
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

export default ProjectForm
