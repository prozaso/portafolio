// Utilidades de imágenes del portafolio.
//
// Cada imagen guardada en la columna `images` (jsonb) puede tener estas formas:
//   { path, url }                                       proyectos antiguos (una sola versión)
//   { path, url, w, h, thumb_path, thumb_url, tw }      versión completa (≤ 1600 px) + miniatura (≤ 800 px)

const FULL_MAX = 1600
const THUMB_MAX = 800

// Devuelve siempre una lista de imágenes para un proyecto.
// Soporta la columna `images` y proyectos antiguos con `image_url`.
export function getProjectImages(project) {
  if (!project) return []
  const images = Array.isArray(project.images) ? project.images : []
  const valid = images.filter((img) => img && typeof img.url === 'string' && img.url)
  if (valid.length) return valid
  if (project.image_url) return [{ path: project.image_path ?? null, url: project.image_url }]
  return []
}

// Rutas de Storage (imagen completa + miniatura) de una lista de imágenes.
export function imageStoragePaths(images) {
  return images.flatMap((img) => [img.path, img.thumb_path]).filter(Boolean)
}

// Valor de `srcset` para <img>: el navegador elige la miniatura en pantallas pequeñas
// y la imagen completa en las grandes. Sin miniatura (proyectos antiguos) devuelve undefined.
export function imageSrcSet(img) {
  if (img.thumb_url && img.tw && img.w) return `${img.thumb_url} ${img.tw}w, ${img.url} ${img.w}w`
  return undefined
}

async function encode(bitmap, max, quality) {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)

  const toBlob = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, quality))
  let blob = await toBlob('image/webp')
  // Algunos navegadores (Safari antiguo) no saben codificar WebP y devuelven PNG, que pesa mucho más.
  if (!blob || blob.type !== 'image/webp') blob = await toBlob('image/jpeg')
  if (!blob) throw new Error('No se pudo procesar la imagen.')
  return { blob, width, height, type: blob.type, ext: blob.type === 'image/webp' ? 'webp' : 'jpg' }
}

// Prepara una foto para subirla: versión completa y, si la foto es grande, una miniatura.
// Cuida el espacio gratuito de Storage y acelera la carga en celulares.
export async function buildImageVariants(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`No se pudo leer "${file.name}". Usa una imagen JPG, PNG o WebP.`)
  }
  try {
    const full = await encode(bitmap, FULL_MAX, 0.85)
    const thumb = Math.max(bitmap.width, bitmap.height) > THUMB_MAX ? await encode(bitmap, THUMB_MAX, 0.8) : null
    return { full, thumb }
  } finally {
    bitmap.close?.()
  }
}
