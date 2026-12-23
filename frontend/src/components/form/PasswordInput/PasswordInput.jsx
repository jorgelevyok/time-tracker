/**
 * Campo de contraseña.
 * Permite mostrar u ocultar el texto con un botón.
 */
import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import Input from '../Input/Input.jsx'
import './PasswordInput.css'

function PasswordInput({ id, label, error, disabled, inputRef, autoComplete = "current-password", ...props }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <Input
      {...props}
      id={id}
      label={label}
      error={error}
      disabled={disabled}
      inputRef={inputRef}
      type={isVisible ? 'text' : 'password'}
      icon={<Lock aria-hidden="true" size={20} strokeWidth={2} />}
      inputClassName={isVisible ? undefined : 'field__input--secret'}
      autoComplete={autoComplete}
      endAdornment={
        <>
          <span className="field__divider" aria-hidden="true" />
          <button
            type="button"
            className="password-input__toggle"
            onClick={() => setIsVisible((current) => !current)}
            onMouseDown={(event) => event.preventDefault()}
            disabled={disabled}
            aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={isVisible}
          >
            {isVisible ? (
              <EyeOff aria-hidden="true" size={20} strokeWidth={2} />
            ) : (
              <Eye aria-hidden="true" size={20} strokeWidth={2} />
            )}
          </button>
        </>
      }
    />
  )
}

export default PasswordInput
