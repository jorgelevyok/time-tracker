/**
 * Select personalizado con menú en portal.
 * Soporta teclado, click afuera y reposicionamiento al hacer scroll o resize.
 */
import { ChevronDown } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import "./Select.css"

/** Busca la siguiente opción habilitada, dando la vuelta al llegar al final. */
function nextEnabledIndex(options, current, step) {
  if (options.length === 0) return -1

  let index = current
  for (let count = 0; count < options.length; count += 1) {
    index = (index + step + options.length) % options.length
    if (!options[index].disabled) return index
  }

  return current
}

/** Calcula si el menú abre hacia abajo o hacia arriba según el espacio disponible. */
function readMenuPosition(control) {
  const rect = control.getBoundingClientRect()
  const estimatedHeight = 220
  const spaceBelow = window.innerHeight - rect.bottom
  const placement = spaceBelow < estimatedHeight && rect.top > spaceBelow ? "up" : "down"

  return {
    top: placement === "down" ? rect.bottom + 6 : rect.top - 6,
    left: rect.left,
    width: rect.width,
    placement,
  }
}

function Select({
  id,
  label,
  icon,
  className = "",
  value,
  onChange,
  options,
  compact = false,
  disabled = false,
  placeholder = "",
  "aria-label": ariaLabel,
}) {
  const generatedId = useId()
  const buttonId = id || generatedId
  const listId = `${buttonId}-listbox`
  const labelId = `${buttonId}-label`
  const nameId = `${buttonId}-name`
  const valueId = `${buttonId}-value`
  const rootRef = useRef(null)
  const controlRef = useRef(null)
  const menuRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [menuPosition, setMenuPosition] = useState(null)

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  function closeMenu() {
    setOpen(false)
  }

  function updateMenuPosition() {
    if (!controlRef.current) return
    setMenuPosition(readMenuPosition(controlRef.current))
  }

  function openMenu() {
    if (disabled) return
    const initial = selectedIndex >= 0 ? selectedIndex : nextEnabledIndex(options, -1, 1)
    setActiveIndex(initial)
    updateMenuPosition()
    setOpen(true)
  }

  function choose(index) {
    const option = options[index]
    if (!option || option.disabled) return
    onChange(option.value)
    closeMenu()
  }

  useEffect(() => {
    if (!open) return undefined

    function handlePointerDown(event) {
      const target = event.target
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return
      closeMenu()
    }

    function handleKeyDown(event) {
      if (event.key !== "Escape") return
      event.preventDefault()
      closeMenu()
    }

    function handleLayout() {
      updateMenuPosition()
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    window.addEventListener("resize", handleLayout)
    window.addEventListener("scroll", handleLayout, true)

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("resize", handleLayout)
      window.removeEventListener("scroll", handleLayout, true)
    }
  }, [open])

  function handleTriggerKeyDown(event) {
    if (disabled) return

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        openMenu()
        return
      }
      const step = event.key === "ArrowDown" ? 1 : -1
      setActiveIndex((current) => nextEnabledIndex(options, current, step))
      return
    }

    if (!open) return

    if (event.key === "Home") {
      event.preventDefault()
      setActiveIndex(nextEnabledIndex(options, -1, 1))
    }

    if (event.key === "End") {
      event.preventDefault()
      setActiveIndex(nextEnabledIndex(options, 0, -1))
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      choose(activeIndex)
    }

    if (event.key === "Tab") closeMenu()
  }

  const classes = [
    "select-field",
    compact ? "select-field--compact" : "",
    disabled ? "select-field--disabled" : "",
    open ? "select-field--open" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const menu =
    open && menuPosition
      ? createPortal(
          <ul
            ref={menuRef}
            id={listId}
            className={[
              "select-field__menu",
              menuPosition.placement === "up" ? "select-field__menu--up" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            role="listbox"
            aria-labelledby={buttonId}
            style={{
              top: `${menuPosition.top}px`,
              left: `${menuPosition.left}px`,
              width: `${menuPosition.width}px`,
            }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === activeIndex
              return (
                <li key={`${option.value}`} role="presentation">
                  <div
                    id={`${listId}-option-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={option.disabled || undefined}
                    className={[
                      "select-field__option",
                      isSelected ? "select-field__option--selected" : "",
                      isActive ? "select-field__option--active" : "",
                      option.disabled ? "select-field__option--disabled" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onMouseEnter={() => {
                      if (!option.disabled) setActiveIndex(index)
                    }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(index)}
                  >
                    {option.label}
                  </div>
                </li>
              )
            })}
          </ul>,
          document.body,
        )
      : null

  return (
    <div className={classes} ref={rootRef}>
      {label ? (
        <label className="select-field__label" id={labelId} htmlFor={buttonId}>
          {label}
        </label>
      ) : null}
      {!label && ariaLabel ? (
        <span className="select-field__name" id={nameId} aria-hidden="true">
          {ariaLabel}
        </span>
      ) : null}

      <div className="select-field__control" ref={controlRef}>
        {icon ? <span className="select-field__icon">{icon}</span> : null}
        {icon && !compact ? <span className="select-field__divider" aria-hidden="true" /> : null}
        <button
          id={buttonId}
          type="button"
          className="select-field__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined}
          aria-labelledby={label ? `${labelId} ${valueId}` : ariaLabel ? `${nameId} ${valueId}` : valueId}
          disabled={disabled}
          onClick={() => (open ? closeMenu() : openMenu())}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className="select-field__value" id={valueId}>
            {selected ? selected.label : placeholder}
          </span>
        </button>
        <ChevronDown
          className={["select-field__chevron", open ? "select-field__chevron--open" : ""].filter(Boolean).join(" ")}
          aria-hidden="true"
          size={compact ? 16 : 18}
          strokeWidth={2.25}
        />
      </div>
      {menu}
    </div>
  )
}

export default Select
