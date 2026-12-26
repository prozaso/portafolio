// Modo claro / oscuro.
//
// El tema vive en el atributo data-theme de <html>. Un script en index.html lo fija antes de que
// la página se dibuje (para evitar un destello del tema equivocado): usa la elección guardada y,
// si la persona nunca eligió, el modo del sistema.

const STORAGE_KEY = 'theme'

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'dark' || saved === 'light' ? saved : null
  } catch {
    return null // sin acceso a localStorage (navegación privada, bloqueado...)
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* sin almacenamiento: la elección vale solo para esta visita */
  }
}

export function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  // En modo claro se declara "only light" para que el navegador no oscurezca la página por su cuenta.
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) meta.content = theme === 'dark' ? 'dark' : 'only light'
}
