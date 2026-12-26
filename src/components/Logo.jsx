import { useId } from 'react'
import { site } from '../config'

// Logo de Heliox reconstruido en vectores a partir del tablero de marca:
//  - símbolo "H" (4 barras + destello cobre) como SVG, sin dependencias de imágenes;
//  - wordmark "HELIOX" como texto (Montserrat ExtraBold), con la X bicolor.
// Los colores cambian solos con el tema (ver clases .logo* en src/index.css).
// Con `reverse` se usa la versión para fondos oscuros (hero, pie de página, 404).

const BARS_TOP = [
  '102.5,12.5 68.17,24.5 68.5,65.33 102.67,50.67',
  '162.67,10.5 162.5,42.83 175.67,43.5 195.5,46.83 195.33,10',
]
const BARS_BOTTOM = [
  '102.5,80.33 80.33,88.33 68,94.17 68.5,129.83 85.83,123.67 102.17,116.33',
  '195.17,65.67 180,65.5 162.17,67.33 162.67,125 167,123.83 195.5,110.5',
]
const SWOOSH = 'M220,60.8 L219.5,60.3 L216.8,59 L214.2,58.2 L212.7,58 L210.3,56.8 L205.2,56 L200,54.2 L196.5,53.5 L194.8,52.8 L192.8,52.8 L188.2,52.2 L183,51 L180.8,50.8 L179,50.2 L164.7,50 L162.5,49.5 L153.2,49.3 L132.2,50.3 L131.3,50.7 L124.8,51.7 L123.5,52.2 L120.3,52.5 L118.5,53 L117.2,53 L115.2,53.7 L113.7,53.8 L110.5,55 L105.8,56 L99.8,58.3 L95.7,59.5 L91.5,61.3 L90.2,61.7 L87.2,63.2 L80.8,65.5 L74.8,68.5 L71.2,71 L68,72.2 L65.8,73.7 L61.5,75.8 L55.5,79.7 L53.5,80.5 L51,82.7 L47.7,84.5 L45.2,86.5 L41.3,88.8 L39.7,90.5 L37.7,92 L36.8,92.3 L35,94 L32.8,95.3 L30.7,97.3 L28.5,98.8 L25.5,101.5 L23.5,103.7 L21,105.5 L19.5,107.2 L17.5,108.7 L15.2,111.7 L12.2,114.3 L11,116.2 L11,116.8 L12.3,116.7 L15,115.3 L17.5,113.5 L19.5,112.5 L20.2,111.8 L22,111.2 L26,108.3 L30.5,106.2 L32.7,104.5 L34.2,103.7 L35,103.5 L37,102 L39.3,101.2 L44.2,98.3 L48.8,96 L50.5,95.5 L54.5,93.2 L59.3,91.3 L61.7,90.2 L63.3,89 L64.7,88.7 L66.3,87.8 L67.7,87.7 L69,86.7 L71,86 L74.3,84.3 L78.5,82.8 L80,82 L82.3,81.3 L84.8,80 L90.5,78.3 L95.8,76.2 L98.5,75.5 L100.8,74.5 L102,74.3 L106,72.7 L108.7,71.8 L110.8,71.5 L116.7,69.3 L119.3,69 L122.8,68.2 L124.5,67.3 L128,66.3 L131.2,66 L132.8,65.3 L135.8,65 L145.3,63 L146.7,63 L148.5,62.3 L154.8,61.8 L159,61.2 L163.3,61 L164.5,60.5 L171.3,60.3 L175.3,59.8 L195.7,60 L202.5,60.5 L208,61.3 L215.5,61.8 L218.3,61.8 L220,61.5Z'

export function LogoMark({ className = '' }) {
  // Cada instancia usa su propio id de degradado (el logo aparece varias veces en la página).
  const gradientId = `heliox-cobre-${useId().replace(/:/g, '')}`
  return (
    <svg viewBox="9 8 213 124" className={`logo-mark ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5b450" />
          <stop offset="1" stopColor="#d06f1f" />
        </linearGradient>
      </defs>
      {BARS_TOP.map((points) => (
        <polygon key={points} points={points} className="logo-bar-a" />
      ))}
      {BARS_BOTTOM.map((points) => (
        <polygon key={points} points={points} className="logo-bar-b" />
      ))}
      <path d={SWOOSH} fill={`url(#${gradientId})`} />
    </svg>
  )
}

export default function Logo({ reverse = false, tagline = false, divider = false, className = '' }) {
  return (
    <span className={`logo ${reverse ? 'logo-reverse' : ''} ${className}`} role="img" aria-label={site.name}>
      <LogoMark />
      {divider && <span className="logo-divider" aria-hidden="true" />}
      <span className="logo-text" aria-hidden="true">
        <span className="logo-word">
          HELIO<span className="logo-x">X</span>
        </span>
        {tagline && (
          <span className="logo-tag">
            ENERGÍA <i>•</i> INGENIERÍA <i>•</i> ELECTROMOVILIDAD
          </span>
        )}
      </span>
    </span>
  )
}
