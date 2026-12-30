
import { useEffect, useRef } from 'react'

function GhostCursor({
  color = '#B497CF',
  size = 80,
  trailLength = 50,
  inertia = 0.5,
  turbulence = 0.5,
  drift = 0.3,
  bloomStrength = 0.6,
  grainIntensity = 0.05
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    let width = 0
    let height = 0
    let animationId
    let mouse = { x: -100, y: -100 }
    let current = { x: -100, y: -100 }
    let points = []
    let active = false

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const handleMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
      active = true
    }

    const handleLeave = () => {
      active = false
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      if (active) {
        current.x += (mouse.x - current.x) * (1 - inertia * 0.9)
        current.y += (mouse.y - current.y) * (1 - inertia * 0.9)

        points.unshift({
          x: current.x,
          y: current.y,
          life: 1
        })
      }

      points = points.slice(0, trailLength)

      points.forEach((point, index) => {
        const progress = 1 - index / trailLength
        const movement = Math.sin(Date.now() * 0.002 + index) * turbulence * 3
        const driftX = Math.cos(Date.now() * 0.001 + index) * drift * 5
        const driftY = Math.sin(Date.now() * 0.0015 + index) * drift * 5

        const x = point.x + movement + driftX
        const y = point.y + driftY
        const radius = size * 0.12 * progress

        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)

        ctx.fillStyle = color
        ctx.globalAlpha = progress * 0.16
        ctx.shadowColor = color
        ctx.shadowBlur = size * bloomStrength * progress
        ctx.fill()
      })

      if (active && points.length > 0) {
        const head = points[0]

        const gradient = ctx.createRadialGradient(
          head.x, head.y, 0,
          head.x, head.y, size / 2
        )

        gradient.addColorStop(0, `${color}55`)
        gradient.addColorStop(0.4, `${color}22`)
        gradient.addColorStop(1, `${color}00`)

        ctx.globalAlpha = 1
        ctx.shadowBlur = size * bloomStrength
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(head.x, head.y, size / 2, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0

      if (grainIntensity > 0 && active) {
        for (let i = 0; i < 12; i++) {
          const x = current.x + (Math.random() - 0.5) * size
          const y = current.y + (Math.random() - 0.5) * size

          ctx.fillStyle = color
          ctx.globalAlpha = Math.random() * grainIntensity
          ctx.fillRect(x, y, 1, 1)
        }
      }

      ctx.globalAlpha = 1
      animationId = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handleMove)
    canvas.addEventListener('pointerleave', handleLeave)

    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      canvas.removeEventListener('pointerleave', handleLeave)
    }
  }, [
    color,
    size,
    trailLength,
    inertia,
    turbulence,
    drift,
    bloomStrength,
    grainIntensity
  ])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 10
      }}
    />
  )
}

export default GhostCursor
