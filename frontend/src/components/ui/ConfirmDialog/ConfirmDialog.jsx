/**
 * Diálogo de confirmación.
 * Se usa, por ejemplo, antes de eliminar un registro. Atrapa el foco y se cierra con Escape.
 */
import { useEffect, useId, useRef } from "react"
import { createPortal } from "react-dom"
import Button from "../../form/Button/Button.jsx"
import "./ConfirmDialog.css"

const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

function ConfirmDialog({
  open = false,
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  confirming = false,
  confirmingLabel = "Confirmando",
  error = "",
  variant = "default",
  onConfirm,
  onCancel,
}) {
  const titleId = useId()
  const messageId = useId()
  const dialogRef = useRef(null)
  const previousFocusRef = useRef(null)
  const confirmingRef = useRef(confirming)
  const onCancelRef = useRef(onCancel)

  useEffect(() => {
    confirmingRef.current = confirming
  }, [confirming])

  useEffect(() => {
    onCancelRef.current = onCancel
  }, [onCancel])

  useEffect(() => {
    if (!open) return undefined

    previousFocusRef.current = document.activeElement
    dialogRef.current?.querySelector(".confirm-dialog__cancel")?.focus()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (!confirmingRef.current) onCancelRef.current()
        return
      }

      if (event.key !== "Tab") return

      const dialog = dialogRef.current
      if (!dialog) return

      const focusable = [...dialog.querySelectorAll(FOCUSABLE)]
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      // Mantiene el foco dentro del diálogo.
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  if (!open) return null

  function handleOverlayMouseDown() {
    if (!confirming) onCancel()
  }

  const confirmClass = [
    "confirm-dialog__confirm",
    variant === "danger" ? "confirm-dialog__confirm--danger" : "",
  ]
    .filter(Boolean)
    .join(" ")

  return createPortal(
    <div className="confirm-dialog" role="presentation" onMouseDown={handleOverlayMouseDown}>
      <div
        ref={dialogRef}
        className="confirm-dialog__card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 className="confirm-dialog__title" id={titleId}>
          {title}
        </h2>

        {message ? (
          <p className="confirm-dialog__message" id={messageId}>
            {message}
          </p>
        ) : null}

        {error ? (
          <p className="confirm-dialog__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="confirm-dialog__actions">
          <Button
            type="button"
            className="confirm-dialog__cancel"
            disabled={confirming}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            className={confirmClass}
            isLoading={confirming}
            loadingLabel={confirmingLabel}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ConfirmDialog
