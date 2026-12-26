import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { supabase, configured } from '../lib/supabase'
import { getProjectImages, imageSrcSet } from '../lib/images'
import { safeHttpUrl } from '../lib/url'
import ErrorBoundary from '../components/ErrorBoundary'
import ThemeToggle from '../components/ThemeToggle'
import Logo from '../components/Logo'
import { site } from '../config'

// La escena 3D (three.js) se carga en un chunk aparte para no frenar la carga inicial.
const SolarScene = lazy(() => import('../components/SolarScene'))

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'h-7 w-7',
  'aria-hidden': true,
}

const icons = {
  solar: (
    <svg {...iconProps}>
      <circle cx="12" cy="5" r="2.1" />
      <path d="M12 0.8v1.1M6.4 2.6l0.8 0.8M17.6 2.6l-0.8 0.8" />
      <path d="M4 21l2.5-9.5h11L20 21z" />
      <path d="M5.3 16.2h13.4M12 11.5V21M9.2 11.5L8.3 21M14.8 11.5l0.9 9.5" />
    </svg>
  ),
  ev: (
    <svg {...iconProps}>
      <rect x="6.5" y="4.5" width="11" height="17" rx="2.4" />
      <path d="M10 2.2h4" />
      <path d="M12.7 8.6l-2.7 5h4l-2.7 5" />
    </svg>
  ),
  engineering: (
    <svg {...iconProps}>
      <path d="M10.32,5.00 L10.75,2.68 L13.25,2.68 L13.68,5.00 L15.76,5.86 L17.70,4.53 L19.47,6.30 L18.14,8.24 L19.00,10.32 L21.32,10.75 L21.32,13.25 L19.00,13.68 L18.14,15.76 L19.47,17.70 L17.70,19.47 L15.76,18.14 L13.68,19.00 L13.25,21.32 L10.75,21.32 L10.32,19.00 L8.24,18.14 L6.30,19.47 L4.53,17.70 L5.86,15.76 L5.00,13.68 L2.68,13.25 L2.68,10.75 L5.00,10.32 L5.86,8.24 L4.53,6.30 L6.30,4.53 L8.24,5.86Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  ),
  clean: (
    <svg {...iconProps}>
      <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
      <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
    </svg>
  ),
}

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Sin IntersectionObserver (navegadores muy antiguos) el contenido se muestra de inmediato.
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }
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
        shown
          ? 'translate-y-0 opacity-100'
          : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100 print:translate-y-0 print:opacity-100'
      }`}
    >
      {children}
    </div>
  )
}

const navLinks = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#proyectos', label: 'Proyectos' },
  { href: '#contacto', label: 'Contacto' },
]

// Titular del hero: "Soluciones energéticas" / "para un futuro sostenible" (la segunda línea con degradado).
const taglineParts = site.tagline.split(/ (?=para )/)

// Ancho aproximado con que se muestra cada foto: el navegador usa esto para elegir miniatura o imagen completa.
const GALLERY_SIZES = '(min-width: 640px) 540px, 100vw'

const whatsappUrl = site.whatsapp
  ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(site.whatsappMessage ?? '')}`
  : null

const galleryBtn =
  'absolute top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/90 text-lg leading-none text-night shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md'

function ProjectGallery({ project }) {
  const images = getProjectImages(project)
  const total = images.length
  const [index, setIndex] = useState(0)
  const swipeStart = useRef(null)

  const safeIndex = Math.min(index, Math.max(total - 1, 0))
  const go = (delta) => setIndex((safeIndex + delta + total) % total)

  // Precarga la imagen siguiente (con el mismo srcset) para que el carrusel no parpadee al avanzar.
  useEffect(() => {
    if (total < 2) return
    const next = images[(safeIndex + 1) % total]
    if (!next?.url) return
    const preload = new Image()
    preload.sizes = GALLERY_SIZES
    const srcSet = imageSrcSet(next)
    if (srcSet) preload.srcset = srcSet
    preload.src = next.url
  }, [safeIndex, total]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!total) return null
  const current = images[safeIndex]

  // Carrusel accesible: teclado (← →) y deslizar con el dedo.
  const carouselProps =
    total > 1
      ? {
          role: 'group',
          'aria-roledescription': 'carrusel',
          'aria-label': `Fotos de ${project.title}`,
          tabIndex: 0,
          onKeyDown: (e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault()
              go(-1)
            } else if (e.key === 'ArrowRight') {
              e.preventDefault()
              go(1)
            }
          },
          onPointerDown: (e) => {
            swipeStart.current = e.clientX
          },
          onPointerUp: (e) => {
            if (swipeStart.current == null) return
            const dx = e.clientX - swipeStart.current
            swipeStart.current = null
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          },
          onPointerCancel: () => {
            swipeStart.current = null
          },
          style: { touchAction: 'pan-y' },
        }
      : {}

  return (
    <div {...carouselProps} className="relative overflow-hidden rounded-2xl border border-line bg-line">
      <img
        src={current.url}
        srcSet={imageSrcSet(current)}
        sizes={GALLERY_SIZES}
        alt={images.length > 1 ? `${project.title} - imagen ${safeIndex + 1} de ${images.length}` : project.title}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="aspect-[4/3] w-full select-none object-cover transition duration-700 hover:scale-[1.02]"
      />
      {images.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Imagen anterior" className={`${galleryBtn} left-3`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Imagen siguiente" className={`${galleryBtn} right-3`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full bg-night/55 px-2 py-0.5 backdrop-blur">
            {images.length <= 8 &&
              images.map((img, i) => (
                <button
                  key={img.path ?? `${img.url}-${i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ver imagen ${i + 1} de ${images.length}`}
                  aria-current={i === safeIndex ? 'true' : undefined}
                  className="group flex h-6 w-6 items-center justify-center"
                >
                  <span
                    className={`block h-2.5 w-2.5 rounded-full transition ${i === safeIndex ? 'bg-white' : 'bg-white/40 group-hover:bg-white/70'}`}
                  />
                </button>
              ))}
            <span className={`text-xs font-medium text-white ${images.length <= 8 ? 'ml-1 pr-1' : 'px-1'}`}>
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
  const [menuOpen, setMenuOpen] = useState(false)
  const sceneSlotRef = useRef(null)

  // El menú móvil se cierra con la tecla Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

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
    <div className="min-h-screen bg-surface text-ink">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        Saltar al contenido
      </a>

      {/* Navbar siempre visible */}
      <header className="sticky top-0 z-50 border-b border-line/80 bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <a href="#inicio" aria-label={`${site.name} - inicio`} className="shrink-0">
            <Logo className="text-[1.3rem] sm:text-[1.5rem]" />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex" aria-label="Navegación principal">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="transition hover:text-ink">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href="#contacto"
              className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-hover sm:inline-flex"
            >
              Cotiza gratis
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-ink md:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-line/80 bg-surface md:hidden">
            <div className="mx-auto flex max-w-6xl flex-col px-5 py-2 sm:px-8">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-3 text-base font-medium text-ink"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#contacto"
                onClick={() => setMenuOpen(false)}
                className="my-3 inline-flex items-center justify-center rounded-full bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
              >
                Cotiza gratis
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="contenido">
        {/* Hero con escena 3D interactiva */}
        <section id="inicio" className="relative overflow-hidden bg-night text-white">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-leaf/25 blur-3xl" />
            <div className="absolute -top-24 right-[-8%] h-[520px] w-[520px] rounded-full bg-copper/20 blur-3xl" />
            <div className="absolute bottom-[-35%] left-1/3 h-[420px] w-[420px] rounded-full bg-steel/20 blur-3xl" />
          </div>

          {/* La escena 3D llena todo el hero (sin recuadro ni bordes visibles). */}
          <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <SolarScene anchorRef={sceneSlotRef} />
              </Suspense>
            </ErrorBoundary>
          </div>

          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-20 lg:pt-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/90">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-copper opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-copper" />
                </span>
                {site.slogan}
              </span>

              <h1 className="mt-6 text-[2.1rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.25rem]">
                {taglineParts[0]}
                {taglineParts[1] && (
                  <>
                    <br />
                    <span className="bg-gradient-to-r from-copper via-[#f1c9a0] to-[#9ccfae] bg-clip-text text-transparent">
                      {taglineParts[1]}
                    </span>
                  </>
                )}
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{site.bio}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#contacto"
                  className="inline-flex items-center gap-2 rounded-full bg-copper px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-copper/20 transition hover:-translate-y-0.5 hover:bg-copper-hover"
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

              <ul className="mt-10 flex max-w-xl flex-wrap gap-x-7 gap-y-2 border-t border-white/10 pt-6 text-sm font-semibold">
                {site.values.map((value) => (
                  <li key={value} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-copper" aria-hidden="true" />
                    {value}
                  </li>
                ))}
              </ul>
            </div>

            {/* Espacio reservado para la escena 3D: marca dónde y de qué tamaño se dibuja. */}
            <div
              ref={sceneSlotRef}
              aria-hidden="true"
              className="pointer-events-none relative h-[320px] w-full sm:h-[400px] lg:h-[520px]"
            >
              <p className="absolute bottom-0 right-1 hidden text-[11px] uppercase tracking-[0.18em] text-white/45 lg:block">
                Mueve el mouse para inclinar
              </p>
            </div>
          </div>

          {/* Ola de marca: verde natural, cobre y el color de fondo de la página. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] block h-9 w-full sm:h-14"
          >
            <path d="M0,38 C240,8 520,64 820,36 C1080,12 1280,40 1440,24 L1440,80 L0,80Z" className="fill-leaf" />
            <path d="M0,50 C260,22 540,74 840,48 C1100,26 1290,52 1440,38 L1440,80 L0,80Z" className="fill-copper" />
            <path d="M0,62 C280,38 560,84 860,60 C1110,40 1300,64 1440,52 L1440,80 L0,80Z" className="fill-surface" />
          </svg>
        </section>

        {/* Servicios: las cuatro áreas de Heliox */}
        <section id="servicios" className="scroll-mt-20 bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper-fg">Servicios</p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Energía, ingeniería y electromovilidad en un solo equipo
                </h2>
                <p className="max-w-sm text-muted">
                  Soluciones integrales para hogares y empresas, desde el diseño hasta la puesta en marcha.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {site.services.map((service, i) => (
                <Reveal key={service.title} delay={i * 80}>
                  <article className="group h-full rounded-2xl border border-line bg-card p-6 transition duration-300 hover:-translate-y-1.5 hover:border-copper/50 hover:shadow-xl hover:shadow-night/10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-ink transition group-hover:bg-copper group-hover:text-night">
                      {icons[service.icon] ?? icons.solar}
                    </div>
                    <h3 className="mt-5 text-lg font-bold leading-snug">{service.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Proyectos (desde Supabase) */}
        <section id="proyectos" className="scroll-mt-20 bg-surface py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper-fg">Proyectos</p>
              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">Trabajos realizados</h2>
                <p className="max-w-sm text-muted">
                  Una selección de instalaciones y proyectos. Cada trabajo puede incluir varias fotografías.
                </p>
              </div>
            </Reveal>

            <div className="mt-12">
              {projects === null && <p className="text-muted">Cargando proyectos…</p>}
              {import.meta.env.DEV && unavailable && (
                <p className="mb-4 text-sm text-danger">
                  [Solo en desarrollo] No se pudieron cargar los proyectos: revisa la consola y el archivo .env.
                </p>
              )}
              {projects?.length === 0 && (
                <div className="rounded-2xl border border-dashed border-line bg-soft p-10 text-center">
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
                      {safeHttpUrl(project.link) && (
                        <a
                          href={safeHttpUrl(project.link)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-copper-fg underline underline-offset-4"
                        >
                          Ver proyecto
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
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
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
            <div className="absolute -right-20 top-0 h-[360px] w-[360px] rounded-full bg-copper/15 blur-3xl" />
            <div className="absolute -bottom-32 left-[-5%] h-[360px] w-[360px] rounded-full bg-leaf/25 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-copper">Contacto</p>
                  <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Conversemos sobre tu proyecto energético
                  </h2>
                  <p className="mt-4 text-white/75">
                    Cuéntanos qué necesitas y te ayudamos a evaluar la mejor solución para tu hogar o empresa. Sin compromiso.
                  </p>
                </div>

                <div className="flex w-full flex-col items-start gap-3 lg:w-auto lg:items-end">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-copper px-6 py-3 text-sm font-semibold text-night shadow-lg shadow-copper/20 transition hover:-translate-y-0.5 hover:bg-copper-hover"
                    >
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
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      Escribir por WhatsApp
                    </a>
                  )}
                  <a
                    href={`mailto:${site.email}?subject=${encodeURIComponent('Cotización de proyecto')}`}
                    className={`inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition ${
                      whatsappUrl
                        ? 'border border-white/25 text-white hover:border-white/60 hover:bg-white/5'
                        : 'bg-copper text-night shadow-lg shadow-copper/20 hover:-translate-y-0.5 hover:bg-copper-hover'
                    }`}
                  >
                    Solicitar cotización
                  </a>
                  <p className="text-sm text-white/70">
                    o escríbenos a{' '}
                    <a href={`mailto:${site.email}`} className="font-medium text-white underline underline-offset-4">
                      {site.email}
                    </a>
                  </p>
                  {site.links.length > 0 && (
                    <div className="flex gap-5 text-sm text-white/70">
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
            <Logo reverse tagline divider className="text-[2.1rem]" />
          </a>
          <p className="text-xs text-white/60">
            © {new Date().getFullYear()} {site.name}
          </p>
          <nav className="flex items-center gap-5 text-xs text-white/60" aria-label="Pie de página">
            <a href="#servicios" className="transition hover:text-white">Servicios</a>
            <a href="#proyectos" className="transition hover:text-white">Proyectos</a>
            <a href="/admin" className="transition hover:text-white">Administrar</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
