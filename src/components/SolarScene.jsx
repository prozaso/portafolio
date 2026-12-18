import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function makePanelTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 640
  const ctx = canvas.getContext('2d')

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  bg.addColorStop(0, '#0a1e46')
  bg.addColorStop(1, '#10326e')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const cols = 6
  const rows = 4
  const pad = 26
  const gap = 10
  const cellW = (canvas.width - pad * 2 - gap * (cols - 1)) / cols
  const cellH = (canvas.height - pad * 2 - gap * (rows - 1)) / rows

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cellW + gap)
      const y = pad + r * (cellH + gap)

      const g = ctx.createLinearGradient(x, y, x + cellW, y + cellH)
      g.addColorStop(0, '#1a4aa0')
      g.addColorStop(0.5, '#0d2b66')
      g.addColorStop(1, '#0a2050')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.roundRect(x, y, cellW, cellH, 10)
      ctx.fill()

      ctx.strokeStyle = 'rgba(140, 185, 255, 0.35)'
      ctx.lineWidth = 1.5
      for (let i = 1; i < 4; i++) {
        const lx = x + (cellW / 4) * i
        ctx.beginPath()
        ctx.moveTo(lx, y + 6)
        ctx.lineTo(lx, y + cellH - 6)
        ctx.stroke()
      }
      ctx.strokeStyle = 'rgba(190, 215, 255, 0.55)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + 8, y + cellH / 2)
      ctx.lineTo(x + cellW - 8, y + cellH / 2)
      ctx.stroke()

      const shine = ctx.createLinearGradient(x, y, x + cellW, y + cellH * 0.6)
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.16)')
      shine.addColorStop(0.35, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = shine
      ctx.beginPath()
      ctx.roundRect(x, y, cellW, cellH, 10)
      ctx.fill()
    }
  }

  ctx.strokeStyle = 'rgba(200, 215, 230, 0.35)'
  ctx.lineWidth = 6
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255, 224, 140, 1)')
  g.addColorStop(0.35, 'rgba(255, 170, 60, 0.45)')
  g.addColorStop(1, 'rgba(255, 170, 60, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// Escena 3D interactiva: paneles solares, sol y partículas que siguen el mouse.
// El canvas ocupa todo el hero (sin bordes ni recuadros visibles) y la escena se
// coloca y escala según el rectángulo `anchorRef` reservado en el layout.
export default function SolarScene({ anchorRef }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      return // Sin WebGL: queda el fondo decorativo del hero.
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60)
    camera.position.set(0, 0.45, 9.6)
    camera.lookAt(0, 0.1, 0)

    const disposables = []
    const track = (item) => {
      disposables.push(item)
      return item
    }

    // Luces
    scene.add(new THREE.AmbientLight(0xffffff, 1.3))
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4)
    keyLight.position.set(-4, 5, 6)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight(0x5fe3c0, 1.4)
    rimLight.position.set(4, -2, -4)
    scene.add(rimLight)
    const sunLight = new THREE.PointLight(0xffc45e, 40, 16, 2)
    sunLight.position.set(2.1, 1.9, 1.4)
    scene.add(sunLight)

    const rig = new THREE.Group()
    scene.add(rig)

    // Paneles solares
    const frameGeo = track(new THREE.BoxGeometry(4.1, 2.55, 0.12))
    const frameMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc9d4d0, metalness: 0.85, roughness: 0.32 })
    )
    const panelTexture = track(makePanelTexture())
    const panelGeo = track(new THREE.PlaneGeometry(3.84, 2.3))
    const panelMat = track(
      new THREE.MeshStandardMaterial({
        map: panelTexture,
        roughness: 0.28,
        metalness: 0.25,
        emissive: 0x08204d,
        emissiveIntensity: 0.35,
      })
    )

    function buildPanel() {
      const group = new THREE.Group()
      const frame = new THREE.Mesh(frameGeo, frameMat)
      const surface = new THREE.Mesh(panelGeo, panelMat)
      surface.position.z = 0.065
      group.add(frame, surface)
      return group
    }

    const mainPanel = buildPanel()
    mainPanel.position.set(0, -0.1, 0.25)
    mainPanel.rotation.x = -0.5
    rig.add(mainPanel)

    const leftPanel = buildPanel()
    leftPanel.scale.setScalar(0.58)
    leftPanel.position.set(-2.35, -0.78, -1.25)
    leftPanel.rotation.set(-0.5, 0.55, 0.05)
    rig.add(leftPanel)

    const rightPanel = buildPanel()
    rightPanel.scale.setScalar(0.58)
    rightPanel.position.set(2.35, -0.84, -1.3)
    rightPanel.rotation.set(-0.5, -0.55, -0.05)
    rig.add(rightPanel)

    // Sol con brillo
    const sunGroup = new THREE.Group()
    sunGroup.position.set(1.65, 1.55, -0.9)
    rig.add(sunGroup)

    const sunGeo = track(new THREE.SphereGeometry(0.5, 32, 32))
    const sunMat = track(new THREE.MeshBasicMaterial({ color: 0xffc84a }))
    const sun = new THREE.Mesh(sunGeo, sunMat)
    sunGroup.add(sun)

    const glowTex = track(makeGlowTexture())
    const glowMat = track(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    const glow = new THREE.Sprite(glowMat)
    const glowBase = 2.9
    glow.scale.set(glowBase, glowBase, 1)
    sunGroup.add(glow)

    // Anillo orbital
    const ringGeo = track(new THREE.TorusGeometry(2.8, 0.015, 12, 128))
    const ringMat = track(new THREE.MeshBasicMaterial({ color: 0x4fd1b0, transparent: true, opacity: 0.35 }))
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.position.y = -0.2
    ring.rotation.set(1.15, 0.2, 0.25)
    rig.add(ring)

    // Partículas flotantes
    const count = 140
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1
    }
    const particlesGeo = track(new THREE.BufferGeometry())
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particlesMat = track(
      new THREE.PointsMaterial({
        color: 0xffe2a0,
        size: 0.045,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    const particles = new THREE.Points(particlesGeo, particlesMat)
    rig.add(particles)

    // Seguimiento del mouse en toda la ventana
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    const onPointerMove = (event) => {
      target.x = (event.clientX / window.innerWidth - 0.5) * 2
      target.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Punto del plano z = 0 que se ve bajo un píxel dado del canvas.
    const planePointAt = (px, py, width, height) => {
      const ray = new THREE.Vector3((px / width) * 2 - 1, -(py / height) * 2 + 1, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize()
      const distance = -camera.position.z / ray.z
      return camera.position.clone().addScaledVector(ray, distance)
    }

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()

      const mountRect = mount.getBoundingClientRect()
      const anchor = anchorRef?.current
      let cx = width / 2
      let cy = height / 2
      let anchorW = width * 0.55
      let anchorH = height * 0.7
      if (anchor) {
        const rect = anchor.getBoundingClientRect()
        cx = rect.left - mountRect.left + rect.width / 2
        cy = rect.top - mountRect.top + rect.height / 2
        anchorW = rect.width
        anchorH = rect.height
      }

      // Coloca y escala el rig para que quepa completo dentro del espacio reservado.
      const center = planePointAt(cx, cy, width, height)
      const left = planePointAt(cx - anchorW / 2, cy, width, height)
      const right = planePointAt(cx + anchorW / 2, cy, width, height)
      const top = planePointAt(cx, cy - anchorH / 2, width, height)
      const bottom = planePointAt(cx, cy + anchorH / 2, width, height)
      const anchorWorldW = Math.abs(right.x - left.x)
      const anchorWorldH = Math.abs(bottom.y - top.y)
      const SCENE_WIDTH = 7.25
      const SCENE_HEIGHT = 5.0
      const scale = Math.min((anchorWorldW * 0.94) / SCENE_WIDTH, (anchorWorldH * 0.86) / SCENE_HEIGHT)

      rig.scale.setScalar(scale)
      // El contenido del rig está ligeramente por encima de su origen: se compensa.
      rig.position.set(center.x, center.y - 0.35 * scale, 0)

      renderer.render(scene, camera)
    }
    resize()
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)
    if (anchorRef?.current) resizeObserver.observe(anchorRef.current)

    let raf = 0
    let inView = true
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
      },
      { threshold: 0.02 }
    )
    intersectionObserver.observe(mount)

    const startTime = performance.now()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      if (!inView) return

      const t = (performance.now() - startTime) / 1000
      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06

      rig.rotation.y = current.x * 0.35 + Math.sin(t * 0.35) * 0.07
      rig.rotation.x = current.y * 0.2 + Math.sin(t * 0.5) * 0.03

      mainPanel.position.y = -0.1 + Math.sin(t * 1.1) * 0.07
      leftPanel.position.y = -0.78 + Math.sin(t * 1.0 + 1.2) * 0.05
      rightPanel.position.y = -0.84 + Math.sin(t * 1.05 + 2.4) * 0.05

      sun.position.y = Math.sin(t * 1.4) * 0.05
      const pulse = 1 + Math.sin(t * 2) * 0.04
      glow.scale.set(glowBase * pulse, glowBase * pulse, 1)

      particles.rotation.y = t * 0.04
      ring.rotation.z = 0.25 + t * 0.08

      renderer.render(scene, camera)
    }

    if (!reduceMotion) animate()

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      disposables.forEach((item) => item.dispose?.())
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [anchorRef])

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />
}
