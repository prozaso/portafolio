import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { supabase, configured } from '../lib/supabase'
import { getProjectImages } from '../lib/images'
import { site } from '../config'

// La escena 3D (three.js) se carga en un chunk aparte para no frenar la carga inicial.
const SolarScene = lazy(() => import('../components/SolarScene'))

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'h-6 w-6',
  'aria-hidden': true,
}

const icons = {
  install: (
    <svg {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  ),
  design: (
    <svg {...iconProps}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18M9 21V9" />
    </svg>
  ),
  maintenance: (
    <svg {...iconProps}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  monitoring: (
    <svg {...iconProps}>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
    </svg>
  ),
}

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'
      }`}
    >
      {children}
    </div>
  )
}

const galleryBtn =
  'absolute top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/90 text-lg leading-none text-ink shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md'

function ProjectGallery({ project }) {
  const images = getProjectImages(project)
  const [index, setIndex] = useState(0)
  if (!images.length) return null

  const safeIndex = Math.min(index, images.length - 1)
  const current = images[safeIndex]
  const go = (delta) => setIndex((safeIndex + delta + images.length) % images.length)

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-line">
      <img
        src={current.url}
        alt={images.length > 1 ? `${project.title} - imagen ${safeIndex + 1} de ${images.length}` : project.title}
        loading="lazy"
        className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-[1.02]"
      />
      {images.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Imagen anterior" className={`${galleryBtn} left-3`}>
            ←
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Imagen siguiente" className={`${galleryBtn} right-3`}>
            →
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-night/55 px-2.5 py-1.5 backdrop-blur">
            {images.length <= 8 &&
              images.map((img, i) => (
                <button
                  key={img.path ?? `${img.url}-${i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ver imagen ${i + 1} de ${images.length}`}
                  aria-current={i === safeIndex ? 'true' : undefined}
                  className={`h-2.5 w-2.5 rounded-full transition ${i === safeIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/70'}`}
                />
              ))}
            <span className={`text-xs font-medium text-white ${images.length <= 8 ? 'ml-1' : ''}`}>
              {safeIndex + 1}/{images.length}
            </span>
          </div>
        </>
      )}
    </div>
  )
}

export default function Home() {
  const [projects, setProjects] = useState(null)
  const [unavailable, setUnavailable] = useState(false)
  const sceneSlotRef = useRef(null)

  useEffect(() => {
    // Los visitantes nunca ven mensajes técnicos: si algo falla se muestra un texto neutro,
    // el detalle va a la consola y solo en desarrollo aparece también en pantalla.
    const fail = (detail) => {
      console.error('[proyectos]', detail)
      setUnavailable(true)
      setProjects([])
    }
    if (!configured) return fail('Falta conectar Supabase. Revisa el archivo .env (ver README).')
    supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => (error ? fail(error.message) : setProjects(data ?? [])))
      .catch((err) => fail(err?.message ?? err))
  }, [])

  return (
    <div className="min-h-screen bg-white text-ink">
      {/* Navbar siempre visible */}
      <header className="sticky top-0 z-50 border-b border-line/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <a href="#inicio" className="flex items-center gap-2.5" aria-label={`${site.name} - inicio`}>
            <img
              src="/logo-icon.png"
              alt={`Logo de ${site.name}`}
              width="44"
              height="44"
              className="h-11 w-11 object-contain"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight">{site.name}</span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-muted sm:block">
                {site.slogan}
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex" aria-label="Navegación principal">
            <a href="#servicios" className="transition hover:text-ink">Servicios</a>
            <a href="#proceso" className="transition hover:text-ink">Cómo trabajamos</a>
            <a href="#proyectos" className="transition hover:text-ink">Proyectos</a>
            <a href="#contacto" className="transition hover:text-ink">Contacto</a>
          </nav>

          <a
            href="#contacto"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-ink"
          >
            Cotiza gratis
          </a>
        </div>
      </header>

      <main>
        {/* Hero con escena 3D interactiva */}
        <section id="inicio" className="relative overflow-hidden bg-night text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-accent/30 blur-3xl" />
            <div className="absolute -top-24 right-[-8%] h-[520px] w-[520px] rounded-full bg-sun/20 blur-3xl" />
            <div className="absolute bottom-[-35%] left-1/3 h-[420px] w-[420px] rounded-full bg-leaf/20 blur-3xl" />
          </div>

          {/* La escena 3D llena todo el hero (sin recuadro ni bordes visibles). */}
          <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
            <Suspense fallback={null}>
              <SolarScene anchorRef={sceneSlotRef} />
            </Suspense>
          </div>

          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-20 lg:pt-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-emerald-50">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sun opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-sun" />
                </span>
                Energía solar para hogares y empresas
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Energía del sol,
                <br />
                <span className="bg-gradient-to-r from-sun via-amber-100 to-emerald-300 bg-clip-text text-transparent">
                  resultados todo el año.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-emerald-50/75 sm:text-lg">{site.bio}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#contacto"
                  className="inline-flex items-center gap-2 rounded-full bg-sun px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-sun/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
                >
                  Cotiza tu proyecto
                </a>
                <a
                  href="#proyectos"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/5"
                >
                  Ver proyectos
                </a>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-emerald-50/50">Servicios</dt>
                  <dd className="mt-1 font-semibold">Instalación y mantención</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-emerald-50/50">Enfoque</dt>
                  <dd className="mt-1 font-semibold">Diseño a medida</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-emerald-50/50">Soporte</dt>
                  <dd className="mt-1 font-semibold">Monitoreo continuo</dd>
                </div>
              </dl>
            </div>

            {/* Espacio reservado para la escena 3D: marca dónde y de qué tamaño se dibuja. */}
            <div
              ref={sceneSlotRef}
              aria-hidden="true"
              className="pointer-events-none relative h-[320px] w-full sm:h-[400px] lg:h-[520px]"
            >
              <p className="absolute bottom-0 right-1 hidden text-[11px] uppercase tracking-[0.18em] text-white/35 lg:block">
                Mueve el mouse para inclinar
              </p>
            </div>
          </div>
        </section>

        {/* Servicios */}
        <section id="servicios" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Servicios</p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                  Todo lo que tu sistema solar necesita
                </h2>
                <p className="max-w-sm text-muted">
                  Desde el primer estudio hasta la mantención: un solo equipo para todo el ciclo de vida de tu instalación.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {site.services.map((service, i) => (
                <Reveal key={service.title} delay={i * 80}>
                  <article className="group h-full rounded-2xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-xl hover:shadow-emerald-900/5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-white">
                      {icons[service.icon] ?? icons.install}
                    </div>
                    <h3 className="mt-5 text-lg font-semibold leading-snug">{service.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Cómo trabajamos */}
        <section id="proceso" className="scroll-mt-20 bg-[#f4f8f6] py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Cómo trabajamos</p>
              <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                De la evaluación a la energía limpia en cuatro pasos
              </h2>
            </Reveal>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {site.process.map((step, i) => (
                <Reveal key={step.title} delay={i * 90}>
                  <article className="relative h-full rounded-2xl border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg hover:shadow-emerald-900/5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sun/15 text-sm font-bold text-amber-800">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Proyectos (desde Supabase) */}
        <section id="proyectos" className="scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Proyectos</p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Trabajos realizados</h2>
                <p className="max-w-sm text-muted">
                  Una selección de instalaciones y proyectos. Cada trabajo puede incluir varias fotografías.
                </p>
              </div>
            </Reveal>

            <div className="mt-12">
              {projects === null && <p className="text-muted">Cargando proyectos…</p>}
              {import.meta.env.DEV && unavailable && (
                <p className="mb-4 text-sm text-red-600">
                  [Solo en desarrollo] No se pudieron cargar los proyectos: revisa la consola y el archivo .env.
                </p>
              )}
              {projects?.length === 0 && (
                <div className="rounded-2xl border border-dashed border-line bg-[#f8fbfa] p-10 text-center">
                  <p className="font-medium">
                    {unavailable ? 'Estamos actualizando nuestra galería.' : 'Pronto publicaremos nuestros proyectos.'}
                  </p>
                  <p className="mt-1 text-sm text-muted">Mientras tanto, escríbenos para conocer instalaciones recientes.</p>
                </div>
              )}

              <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
                {projects?.map((project, i) => (
                  <Reveal key={project.id} delay={(i % 2) * 100}>
                    <article className={i % 2 === 1 ? 'sm:mt-12' : ''}>
                      <ProjectGallery project={project} />
                      <h3 className="mt-4 text-xl font-semibold">{project.title}</h3>
                      {project.description && (
                        <p className="mt-1.5 max-w-md leading-relaxed text-muted">{project.description}</p>
                      )}
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block text-sm font-medium text-accent underline underline-offset-4"
                        >
                          Ver proyecto →
                        </a>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contacto */}
        <section id="contacto" className="relative scroll-mt-20 overflow-hidden bg-night py-20 text-white sm:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-20 top-0 h-[360px] w-[360px] rounded-full bg-sun/15 blur-3xl" />
            <div className="absolute -bottom-32 left-[-5%] h-[360px] w-[360px] rounded-full bg-accent/25 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sun">Contacto</p>
                  <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                    ¿Listo para pasarte a la energía solar?
                  </h2>
                  <p className="mt-4 text-emerald-50/75">
                    Cuéntanos sobre tu hogar, negocio o proyecto y te ayudamos a dimensionar la solución ideal. Sin compromiso.
                  </p>
                </div>

                <div className="flex w-full flex-col items-start gap-3 lg:w-auto lg:items-end">
                  <a
                    href={`mailto:${site.email}?subject=${encodeURIComponent('Cotización de proyecto solar')}`}
                    className="inline-flex items-center justify-center rounded-full bg-sun px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-sun/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
                  >
                    Solicitar cotización
                  </a>
                  <p className="text-sm text-emerald-50/70">
                    o escríbenos a{' '}
                    <a href={`mailto:${site.email}`} className="font-medium text-white underline underline-offset-4">
                      {site.email}
                    </a>
                  </p>
                  {site.links.length > 0 && (
                    <div className="flex gap-5 text-sm text-emerald-50/70">
                      {site.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition hover:text-white"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-night pb-10 pt-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <a href="#inicio" aria-label={`${site.name} - inicio`}>
            <img
              src="/logo-light.png"
              alt={`${site.name} — ${site.slogan}`}
              width="478"
              height="321"
              className="h-16 w-auto"
            />
          </a>
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {site.name} · {site.slogan}
          </p>
          <nav className="flex items-center gap-5 text-xs text-white/50" aria-label="Pie de página">
            <a href="#servicios" className="transition hover:text-white">Servicios</a>
            <a href="#proyectos" className="transition hover:text-white">Proyectos</a>
            <a href="/admin" className="transition hover:text-white">Administrar</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
