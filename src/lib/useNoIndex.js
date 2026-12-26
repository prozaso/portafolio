import { useEffect } from 'react'

// Agrega <meta name="robots" content="noindex, nofollow"> mientras el componente está montado.
// Se usa en páginas que no deben aparecer en buscadores (panel de administración, página 404).
export default function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
}
