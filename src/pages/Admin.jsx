import { useEffect, useState } from 'react'
import { supabase, configured, compressImage } from '../lib/supabase'
import { BUCKET } from '../config'

const field =
  'mt-1 w-full border border-line bg-white px-3 py-2 text-base focus:border-accent focus:outline-none'
const primary =
  'bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-accent disabled:opacity-50'

export default function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!configured) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (!configured)
    return <Shell><p className="text-red-600">Falta conectar Supabase. Revisa el archivo .env (ver README).</p></Shell>
  if (session === undefined) return <Shell><p className="text-muted">Cargando…</p></Shell>
  return <Shell signedIn={!!session}>{session ? <Dashboard /> : <Login />}</Shell>
}

function Shell({ children, signedIn }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8">
      <header className="mb-10 flex items-center justify-between border-b border-line pb-4">
        <a href="/" className="text-sm text-muted hover:text-ink">← Volver a la web</a>
        {signedIn && (
          <button onClick={() => supabase.auth.signOut()} className="text-sm text-muted hover:text-ink">
            Cerrar sesión
          </button>
        )}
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
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={busy} className={primary}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  )
}

const empty = { title: '', description: '', link: '' }

function Dashboard() {
  const [projects, setProjects] = useState([])
  const [editing, setEditing] = useState(null) // proyecto en edición o null
  const [form, setForm] = useState(empty)
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data } = await supabase.from('projects').select('*').order('created_at', { ascending: false })
    setProjects(data ?? [])
  }
  useEffect(() => { load() }, [])

  function startEdit(p) {
    setEditing(p)
    setForm({ title: p.title, description: p.description ?? '', link: p.link ?? '' })
    setFile(null)
    setMsg('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function reset() {
    setEditing(null)
    setForm(empty)
    setFile(null)
    document.getElementById('file')?.value && (document.getElementById('file').value = '')
  }

  async function removeImage(path) {
    if (path) await supabase.storage.from(BUCKET).remove([path])
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    try {
      if (!editing && !file) throw new Error('Agrega una imagen del proyecto.')

      let image_path = editing?.image_path ?? null
      let image_url = editing?.image_url ?? null

      if (file) {
        const blob = await compressImage(file)
        const path = `${crypto.randomUUID()}.webp`
        const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/webp' })
        if (up.error) throw new Error('No se pudo subir la imagen.')
        await removeImage(image_path) // borra la anterior si se reemplazó
        image_path = path
        image_url = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      }

      const row = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        link: form.link.trim() || null,
        image_path,
        image_url,
      }
      const res = editing
        ? await supabase.from('projects').update(row).eq('id', editing.id)
        : await supabase.from('projects').insert(row)
      if (res.error) throw new Error('No se pudo guardar. ¿Tu sesión sigue activa?')

      setMsg(editing ? 'Cambios guardados.' : 'Proyecto publicado.')
      reset()
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(p) {
    if (!window.confirm(`¿Eliminar "${p.title}"? No se puede deshacer.`)) return
    await removeImage(p.image_path)
    const { error } = await supabase.from('projects').delete().eq('id', p.id)
    if (error) return setError('No se pudo eliminar.')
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
        <label className="block text-sm font-medium">
          Imagen {editing && <span className="font-normal text-muted">(deja vacío para mantener la actual)</span>}
          <input id="file" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0] ?? null)} className={field} />
        </label>

        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
        {msg && <p className="text-sm text-green-700" role="status">{msg}</p>}

        <div className="flex gap-3">
          <button disabled={busy} className={primary}>
            {busy ? 'Guardando…' : editing ? 'Guardar cambios' : 'Publicar proyecto'}
          </button>
          {editing && (
            <button type="button" onClick={reset} className="border border-line px-4 py-2 text-sm hover:border-ink">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <section>
        <h2 className="mb-4 border-t border-line pt-6 text-sm font-semibold">Proyectos publicados ({projects.length})</h2>
        {projects.length === 0 && <p className="text-muted">Todavía no has publicado nada.</p>}
        <ul className="divide-y divide-line">
          {projects.map((p) => (
            <li key={p.id} className="flex items-center gap-4 py-3">
              {p.image_url && <img src={p.image_url} alt="" className="h-14 w-20 bg-line object-cover" />}
              <span className="flex-1 font-medium">{p.title}</span>
              <button onClick={() => startEdit(p)} className="text-sm text-accent hover:underline">Editar</button>
              <button onClick={() => remove(p)} className="text-sm text-red-600 hover:underline">Eliminar</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
