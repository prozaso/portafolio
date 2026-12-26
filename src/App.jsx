import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

function CrashScreen() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-2xl font-bold">Algo salió mal</h1>
      <p className="mt-2 text-muted">Recarga la página para intentarlo de nuevo.</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
      >
        Recargar
      </button>
    </main>
  )
}

// Rutas: "/" (web pública), "/admin" (panel). Cualquier otra dirección muestra la página 404.
function Page() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/index.html') return <Home />
  if (path === '/admin' || path.startsWith('/admin/')) return <Admin />
  return <NotFound />
}

export default function App() {
  return (
    <ErrorBoundary fallback={<CrashScreen />}>
      <Page />
    </ErrorBoundary>
  )
}
