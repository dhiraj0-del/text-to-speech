
import { useEffect, useRef } from 'react'
import './GlowCursor.css'

function GlowCursor({
  children,
  color = '#5f8bff',
  intensity = 1.3,
  trailWidth = 3,
  linger = 1.4,
  glow = 1.2,
  clickBurst = true,
  theme = 'dark'
}) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    let width = 0
    let height = 0
    let animationFrame
    let previousTime = 0

    const points = []
    const bursts = []

    const pointer = {
      x: -1000,
      y: -1000,
      active: false
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      const rect = canvas.getBoundingClientRect()

      width = rect.width
      height = rect.height

      canvas.width = width * dpr
      canvas.height = height * dpr

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect()

      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      if (x < 0 || y < 0 || x > width || y > height) {
        pointer.active = false
        return
      }

      pointer.x = x
      pointer.y = y
      pointer.active = true

      points.push({
        x,
        y,
        life: linger,
        maxLife: linger
      })

      if (points.length > 100) points.shift()
    }

    const handlePointerLeave = () => {
      pointer.active = false
    }

    const handleClick = (event) => {
      if (!clickBurst) return

      const rect = canvas.getBoundingClientRect()

      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      if (x < 0 || y < 0 || x > width || y > height) return

      bursts.push({
        x,
        y,
        radius: 0,
        opacity: intensity,
        life: 1
      })
    }

    const drawTrail = (delta) => {
      for (let i = points.length - 1; i >= 0; i--) {
        const point = points[i]

        point.life -= delta / 1000

        if (point.life <= 0) {
          points.splice(i, 1)
          continue
        }

        const alpha = point.life / point.maxLife

        const radius = trailWidth * (0.5 + alpha)

        ctx.beginPath()
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)

        ctx.fillStyle = color
        ctx.globalAlpha = alpha * intensity * 0.55
        ctx.shadowBlur = glow * 18
        ctx.shadowColor = color
        ctx.fill()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    const drawCursorGlow = () => {
      if (!pointer.active) return

      const radius = 75 * glow

      const gradient = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        radius
      )

      gradient.addColorStop(
        0,
        color
      )

      gradient.addColorStop(
        0.25,
        color
      )

      gradient.addColorStop(
        1,
        'transparent'
      )

      ctx.save()
      ctx.globalAlpha = intensity * 0.18
      ctx.fillStyle = gradient

      ctx.fillRect(
        pointer.x - radius,
        pointer.y - radius,
        radius * 2,
        radius * 2
      )

      ctx.restore()
    }

    const drawBursts = (delta) => {
      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i]

        burst.radius += delta * 0.28
        burst.life -= delta / 650

        if (burst.life <= 0) {
          bursts.splice(i, 1)
          continue
        }

        ctx.beginPath()
        ctx.arc(
          burst.x,
          burst.y,
          burst.radius,
          0,
          Math.PI * 2
        )

        ctx.strokeStyle = color
        ctx.globalAlpha = burst.life * 0.7
        ctx.lineWidth = 2
        ctx.shadowBlur = glow * 20
        ctx.shadowColor = color
        ctx.stroke()
      }

      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
    }

    const animate = (time) => {
      const delta = previousTime
        ? Math.min(time - previousTime, 40)
        : 16

      previousTime = time

      ctx.clearRect(0, 0, width, height)

      drawCursorGlow()
      drawTrail(delta)
      drawBursts(delta)

      animationFrame = requestAnimationFrame(animate)
    }

    resize()

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('click', handleClick)

    animationFrame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrame)

      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('click', handleClick)
    }
  }, [color, intensity, trailWidth, linger, glow, clickBurst])

  return (
    <div className={`glow-cursor-container ${theme}`}>
      <canvas
        ref={canvasRef}
        className="glow-cursor-canvas"
        aria-hidden="true"
      />
      <div className="glow-cursor-content">
        {children}
      </div>
    </div>
  )
}

export default GlowCursor
