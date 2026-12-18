// Devuelve siempre una lista de imágenes [{ path, url }] para un proyecto.
// Soporta la columna nueva `images` y proyectos antiguos con `image_url`.
export function getProjectImages(project) {
  if (!project) return []
  const images = Array.isArray(project.images) ? project.images : []
  const valid = images.filter((img) => img && typeof img.url === 'string' && img.url)
  if (valid.length) return valid
  if (project.image_url) return [{ path: project.image_path ?? null, url: project.image_url }]
  return []
}
