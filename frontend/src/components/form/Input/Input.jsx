/**
 * Campo de texto reutilizable.
 * Incluye label, ícono opcional, mensaje de error y atributos de accesibilidad.
 */
import './Input.css'

function Input({
  inputRef,
  id,
  label,
  icon,
  error,
  endAdornment,
  className = '',
  inputClassName = '',
  disabled = false,
  required = true,
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined

  return (
    <div className={['field', className].filter(Boolean).join(' ')}>
      {label ? (
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
      ) : null}

      <div className={['field__control', error ? 'field__control--invalid' : ''].filter(Boolean).join(' ')}>
        {icon ? (
          <>
            <span className="field__icon">{icon}</span>
            <span className="field__divider" aria-hidden="true" />
          </>
        ) : null}

        <input
          {...props}
          ref={inputRef}
          id={id}
          className={['field__input', inputClassName].filter(Boolean).join(' ')}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          aria-required={required ? true : undefined}
        />

        {endAdornment}
      </div>

      {error ? (
        <p className="field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export default Input
