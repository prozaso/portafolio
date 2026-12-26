import { Component } from 'react'

// Evita que un error en una parte de la página (por ejemplo la escena 3D en un navegador
// antiguo, o un chunk que no alcanzó a descargarse) deje toda la web en blanco.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack)
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
