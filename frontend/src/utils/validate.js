/**
 * Validación de formularios.
 * Cada regla devuelve un mensaje de error o null si el valor es válido.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function textValue(value) {
  if (typeof value === "string") return value.trim()
  if (value === undefined || value === null) return ""
  return String(value).trim()
}

export function required(message = "Completá este campo.") {
  return (value) => (textValue(value) ? null : message)
}

export function email(message = "Ingresá un correo electrónico válido.") {
  return (value) => {
    const text = textValue(value)
    if (!text || EMAIL_PATTERN.test(text)) return null
    return message
  }
}

export function minLength(length, message) {
  return (value) => {
    const text = textValue(value)
    if (!text || text.length >= length) return null
    return message ?? `Ingresá al menos ${length} caracteres.`
  }
}

export function maxLength(length, message) {
  return (value) => {
    const text = textValue(value)
    if (!text || text.length <= length) return null
    return message ?? `Ingresá hasta ${length} caracteres.`
  }
}

export function pattern(expression, message = "El valor no tiene el formato esperado.") {
  return (value) => {
    const text = textValue(value)
    if (!text || expression.test(text)) return null
    return message
  }
}

/** Corre el esquema campo por campo y se queda con el primer error de cada uno. */
export function validate(values, schema) {
  const errors = {}

  for (const field of Object.keys(schema)) {
    for (const check of schema[field]) {
      const message = check(values[field], values)
      if (message) {
        errors[field] = message
        break
      }
    }
  }

  return errors
}

export function isValid(errors) {
  return Object.keys(errors).length === 0
}

/** Pone el foco en el primer campo inválido. */
export function focusFirstInvalid(errors, fields) {
  const name = Object.keys(errors)[0]
  if (!name) return null
  fields[name]?.current?.focus()
  return name
}
