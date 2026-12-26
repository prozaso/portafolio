// Acepta solo enlaces http/https. Devuelve la URL normalizada o null si no es válida o no es segura
// (por ejemplo "javascript:..."). Se usa al guardar un proyecto y al mostrar su enlace.
export function safeHttpUrl(value) {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}
