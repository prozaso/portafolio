import { useEffect, useState } from 'react'
import { supabase, configured } from '../lib/supabase'
import { getProjectImages, imageStoragePaths, buildImageVariants } from '../lib/images'
import { safeHttpUrl } from '../lib/url'
import useNoIndex from '../lib/useNoIndex'
import ThemeToggle from '../components/ThemeToggle'
import Logo from '../components/Logo'
import { BUCKET } from '../config'

const field =
  'mt-1 w-full border border-line bg-card px-3 py-2 text-base focus:border-copper-fg focus:outline-none'
const primary =
  'bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-50'
const removeBtn =
  'absolute right-1 top-1 border border-line bg-card/90 px-2 py-0.5 text-xs font-medium text-danger hover:bg-card'

export default function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!configured) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // El panel no debe aparecer en buscadores (refuerza la cabecera X-Robots-Tag de public/_headers).
  useNoIndex()

  if (!configured)
    return <Shell><p className="text-danger">Falta conectar Supabase. Revisa el archivo .env (ver README).</p></Shell>
  if (session === undefined) return <Shell><p className="text-muted">Cargando…</p></Shell>
  return <Shell signedIn={!!session}>{session ? <Dashboard /> : <Login />}</Shell>
}

function Shell({ children, signedIn }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
      <header className="mb-10 flex items-center justify-between border-b border-line pb-4">
        <a href="/" aria-label="Volver a la web" className="flex items-center gap-4 text-sm text-muted hover:text-ink">
          <Logo className="text-[1.05rem]" />
          <span className="hidden items-center gap-1 sm:inline-flex">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Volver a la web
          </span>
        </a>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {signedIn && (
            <button onClick={() => supabase.auth.signOut()} className="text-sm text-muted hover:text-ink">
              Cerrar sesión
            </button>
          )}
        </div>
      </header>
      {children}
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Correo o contraseña incorrectos.')
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Ingresar</h1>
      <label className="block text-sm font-medium">
        Correo
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} autoComplete="email" />
      </label>
      <label className="block text-sm font-medium">
        Contraseña
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} autoComplete="current-password" />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className={primary}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}

const empty = { title: '', description: '', link: '' }

function Dashboard() {
  const [projects, setProjects] = useState([])
  const [editing, setEditing] = useState(null) // proyecto en edición o null
  const [form, setForm] = useState(empty)
  const [existingImages, setExistingImages] = useState([]) // imágenes ya guardadas: [{ path, url }]
  const [pending, setPending] = useState([]) // archivos nuevos por subir: [{ file, preview }]
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    setProjects(data ?? [])
  }
  useEffect(() => { load() }, [])

  function clearPending() {
    setPending((prev) => {
      prev.forEach((item) => URL.revokeObjectURL(item.preview))
      return []
    })
    const input = document.getElementById('file')
    if (input) input.value = ''
  }

  function startEdit(p) {
    setEditing(p)
    setForm({ title: p.title, description: p.description ?? '', link: p.link ?? '' })
    setExistingImages(getProjectImages(p))
    clearPending()
    setMsg('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function reset() {
    setEditing(null)
    setForm(empty)
    setExistingImages([])
    clearPending()
    setError('')
  }

  function addFiles(e) {
    const files = Array.from(e.target.files ?? [])
    if (files.length) {
      setPending((prev) => [
        ...prev,
        ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
      ])
    }
    e.target.value = '' // permite volver a elegir archivos en otra tanda
    setError('')
  }

  const totalImages = existingImages.length + pending.length

  function removeExisting(index) {
    if (totalImages <= 1) return setError('El proyecto debe tener al menos una imagen.')
    setError('')
    setExistingImages((prev) => prev.filter((_, i) => i !== index))
  }

  function removePending(index) {
    if (totalImages <= 1) return setError('El proyecto debe tener al menos una imagen.')
    setError('')
    setPending((prev) => {
      const item = prev[index]
      if (item) URL.revokeObjectURL(item.preview)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    const uploadedPaths = []
    try {
      if (totalImages === 0) throw new Error('Agrega al menos una imagen del proyecto.')

      // Enlace opcional: solo se aceptan direcciones http/https.
      const rawLink = form.link.trim()
      const link = rawLink ? safeHttpUrl(rawLink) : null
      if (rawLink && !link) throw new Error('El enlace debe comenzar con http:// o https://')

      // Sube un archivo a Storage. Los nombres son únicos (UUID), así que el navegador
      // puede guardarlos en caché por un año.
      const upload = async (variant, name) => {
        const path = `${name}.${variant.ext}`
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, variant.blob, { contentType: variant.type, cacheControl: '31536000' })
        if (uploadError) throw new Error('No se pudo subir una de las imágenes.')
        uploadedPaths.push(path)
        return { path, url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl }
      }

      const newImages = []
      for (const item of pending) {
        const { full, thumb } = await buildImageVariants(item.file)
        const id = crypto.randomUUID()
        const main = await upload(full, id)
        const image = { ...main, w: full.width, h: full.height }
        if (thumb) {
          const small = await upload(thumb, `${id}-w${thumb.width}`)
          Object.assign(image, { thumb_path: small.path, thumb_url: small.url, tw: thumb.width })
        }
        newImages.push(image)
      }

      const images = [...existingImages, ...newImages]
      const row = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        link,
        images,
        // Compatibilidad: se mantiene la primera imagen también en las columnas antiguas.
        image_path: images[0]?.path ?? null,
        image_url: images[0]?.url ?? null,
      }
      // .select('id') permite detectar que las políticas RLS rechazaron la escritura sin dar error.
      const res = editing
        ? await supabase.from('projects').update(row).eq('id', editing.id).select('id')
        : await supabase.from('projects').insert(row).select('id')
      if (res.error || !res.data?.length) throw new Error('No se pudo guardar. ¿Tu sesión sigue activa?')

      // Borra del storage las imágenes que se quitaron durante la edición.
      if (editing) {
        const keptPaths = new Set(imageStoragePaths(existingImages))
        const removedPaths = imageStoragePaths(getProjectImages(editing)).filter((path) => !keptPaths.has(path))
        if (removedPaths.length) await supabase.storage.from(BUCKET).remove(removedPaths)
      }

      setMsg(editing ? 'Cambios guardados.' : 'Proyecto publicado.')
      reset()
      await load()
    } catch (err) {
      if (uploadedPaths.length) await supabase.storage.from(BUCKET).remove(uploadedPaths)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(p) {
    if (!window.confirm(`¿Eliminar "${p.title}"? No se puede deshacer.`)) return
    setError('')
    setMsg('')
    const paths = imageStoragePaths(getProjectImages(p))

    // 1) Primero la fila: si esto falla, el proyecto queda intacto con todas sus imágenes.
    //    .select() devuelve las filas borradas: vacío significa que las políticas RLS no lo permitieron.
    const { data, error } = await supabase.from('projects').delete().eq('id', p.id).select('id')
    if (error || !data?.length) return setError('No se pudo eliminar. ¿Tu sesión sigue activa?')

    // 2) Después los archivos. Si esto falla, solo quedan archivos huérfanos (la web no se rompe).
    if (paths.length) {
      const { error: storageError } = await supabase.storage.from(BUCKET).remove(paths)
      if (storageError) console.error('No se pudieron borrar las imágenes de Storage:', storageError.message)
    }

    if (editing?.id === p.id) reset()
    setMsg('Proyecto eliminado.')
    load()
  }

  return (
    <div className="space-y-14">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="text-2xl font-bold">{editing ? 'Editar proyecto' : 'Nuevo proyecto'}</h1>

        <label className="block text-sm font-medium">
          Título
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Descripción <span className="font-normal text-muted">(opcional)</span>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Enlace <span className="font-normal text-muted">(opcional)</span>
          <input type="url" placeholder="https://" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className={field} />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">
            Imágenes <span className="font-normal text-muted">(mínimo 1, sin límite)</span>
          </legend>
          <p className="text-sm text-muted">
            Puedes seleccionar varias a la vez y agregar más tandas. Se optimizan a WebP automáticamente.
          </p>

          {totalImages > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {existingImages.map((img, i) => (
                <li key={img.path ?? `${img.url}-${i}`} className="relative border border-line">
                  <img src={img.thumb_url ?? img.url} alt="" className="aspect-[4/3] w-full bg-line object-cover" />
                  <button
                    type="button"
                    onClick={() => removeExisting(i)}
                    disabled={busy}
                    className={removeBtn}
                    aria-label={`Quitar imagen ${i + 1}`}
                  >
                    Quitar
                  </button>
                </li>
              ))}
              {pending.map((item, i) => (
                <li key={item.preview} className="relative border border-line">
                  <img src={item.preview} alt="" className="aspect-[4/3] w-full bg-line object-cover" />
                  <button
                    type="button"
                    onClick={() => removePending(i)}
                    disabled={busy}
                    className={removeBtn}
                    aria-label={`Quitar imagen nueva ${i + 1}`}
                  >
                    Quitar
                  </button>
                  <span className="absolute bottom-1 left-1 bg-card/90 px-1.5 py-0.5 text-xs text-muted">Nueva</span>
                </li>
              ))}
            </ul>
          )}

          <label className="block text-sm font-medium">
            {totalImages > 0 ? 'Agregar más imágenes' : 'Selecciona una o varias imágenes'}
            <input id="file" type="file" accept="image/*" multiple onChange={addFiles} className={field} />
          </label>
          {totalImages > 0 && (
            <p className="text-xs text-muted">{totalImages} {totalImages === 1 ? 'imagen seleccionada' : 'imágenes seleccionadas'}</p>
          )}
        </fieldset>

        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        {msg && <p className="text-sm text-success" role="status">{msg}</p>}

        <div className="flex gap-3">
          <button disabled={busy} className={primary}>
            {busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Publicar proyecto'}
          </button>
          {editing && (
            <button type="button" onClick={reset} disabled={busy} className="border border-line px-4 py-2 text-sm hover:border-ink">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <section>
        <h2 className="mb-4 border-t border-line pt-6 text-sm font-semibold">Proyectos publicados ({projects.length})</h2>
        {projects.length === 0 && <p className="text-muted">Todavía no has publicado nada.</p>}
        <ul className="divide-y divide-line">
          {projects.map((p) => {
            const imgs = getProjectImages(p)
            return (
              <li key={p.id} className="flex items-center gap-4 py-3">
                {imgs[0] && <img src={imgs[0].thumb_url ?? imgs[0].url} alt="" className="h-14 w-20 bg-line object-cover" />}
                <span className="flex-1 font-medium">
                  {p.title}
                  {imgs.length > 1 && <span className="ml-2 text-xs font-normal text-muted">{imgs.length} imágenes</span>}
                </span>
                <button onClick={() => startEdit(p)} className="text-sm text-copper-fg hover:underline">Editar</button>
                <button onClick={() => remove(p)} className="text-sm text-danger hover:underline">Eliminar</button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
