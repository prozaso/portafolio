import { useEffect } from 'react'
import useNoIndex from '../lib/useNoIndex'
import Logo from '../components/Logo'
import { site } from '../config'

export default function NotFound() {
  useNoIndex()

  useEffect(() => {
    const previous = document.title
    document.title = `Página no encontrada | ${site.name}`
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-night px-6 text-center text-white">
      <Logo reverse className="text-[2.4rem]" />
      <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Página no encontrada</h1>
      <p className="mt-3 max-w-md text-white/75">La dirección que buscas no existe o fue movida.</p>
      <a
        href="/"
        className="mt-8 inline-flex rounded-full bg-copper px-6 py-3 text-sm font-semibold text-night transition hover:bg-copper-hover"
      >
        Volver al inicio
      </a>
    </main>
  )
}
