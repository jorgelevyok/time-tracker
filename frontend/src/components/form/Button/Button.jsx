/**
 * Botón reutilizable.
 * Mientras isLoading es true se deshabilita y muestra loadingLabel.
 */
import './Button.css'

function Button({
  children,
  type = 'button',
  isLoading = false,
  loadingLabel = 'Ingresando',
  disabled = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || isLoading

  return (
    <button
      type={type}
      className={['button', className].filter(Boolean).join(' ')}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      {...props}
    >
      <span className="button__content" aria-live="polite">
        {isLoading ? loadingLabel : children}
      </span>
    </button>
  )
}

export default Button
