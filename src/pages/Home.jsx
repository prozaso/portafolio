import { useEffect, useState } from 'react'
import { supabase, configured } from '../lib/supabase'
import { site } from '../config'

export default function Home() {
  const [projects, setProjects] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!configured) {
      setError('Falta conectar Supabase. Revisa el archivo .env (ver README).')
      setProjects([])
      return
    }
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError('No se pudieron cargar los proyectos.')
        setProjects(data ?? [])
      })
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      <header className="flex items-center justify-between py-6">
        <span className="font-semibold">{site.name}</span>
        <nav className="flex gap-6 text-sm text-muted">
          <a href="#portafolio" className="hover:text-ink">Portafolio</a>
          <a href="#contacto" className="hover:text-ink">Contacto</a>
        </nav>
      </header>

      <section className="pt-16 pb-24 sm:pt-28 sm:pb-32">
        <p className="text-muted">{site.title}</p>
        <h1 className="mt-3 max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
          {site.name}
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted">{site.bio}</p>
      </section>

      <section id="portafolio" className="scroll-mt-8 pb-24">
        <h2 className="mb-8 border-t border-line pt-6 text-sm font-semibold">Portafolio</h2>

        {projects === null && <p className="text-muted">Cargando…</p>}
        {error && <p className="text-red-600">{error}</p>}
        {projects?.length === 0 && !error && (
          <p className="text-muted">Aún no hay proyectos publicados.</p>
        )}

        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
          {projects?.map((p, i) => (
            <article key={p.id} className={i % 2 === 1 ? 'sm:mt-16' : ''}>
              {p.image_url && (
                <img
                  src={p.image_url}
                  alt={p.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full bg-line object-cover"
                />
              )}
              <h3 className="mt-4 text-xl font-semibold">{p.title}</h3>
              {p.description && (
                <p className="mt-1 max-w-md leading-relaxed text-muted">{p.description}</p>
              )}
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-sm font-medium text-accent underline underline-offset-4"
                >
                  Ver proyecto
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <footer id="contacto" className="scroll-mt-8 border-t border-line py-16">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">¿Trabajamos juntos?</h2>
        <a href={`mailto:${site.email}`} className="mt-4 inline-block text-lg text-accent underline underline-offset-4">
          {site.email}
        </a>
        {site.links.length > 0 && (
          <div className="mt-6 flex gap-6 text-sm text-muted">
            {site.links.map((l) => (
              <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                {l.label}
              </a>
            ))}
          </div>
        )}
        <p className="mt-12 text-xs text-muted">
          © {new Date().getFullYear()} {site.name}
          {' · '}
          <a href="/admin" className="hover:text-ink">Administrar</a>
        </p>
      </footer>
    </div>
  )
}
