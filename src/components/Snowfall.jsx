import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

// White flakes vanish on the light theme, so it gets an icy blue instead.
const COLORS = { dark: '#ffffff', light: '#6fa8e8' }

const rand = (min, max) => min + Math.random() * (max - min)

function makeFlake(width, height) {
  const crystal = Math.random() < 0.12 // a few larger six-armed flakes among the dots
  const r = crystal ? rand(4, 7) : rand(1, 3)
  return {
    x: rand(0, width), y: rand(-height, 0), r, crystal,
    speed: 18 + r * rand(7, 11), // bigger flakes read as closer, so they fall faster
    sway: rand(8, 28), phase: rand(0, Math.PI * 2), spin: rand(-0.8, 0.8),
    alpha: rand(0.45, 0.9),
  }
}

function drawCrystal(ctx, x, y, r, angle) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = angle + (i * Math.PI) / 3
    const cos = Math.cos(a), sin = Math.sin(a)
    ctx.moveTo(x, y)
    ctx.lineTo(x + cos * r, y + sin * r)
    // two short barbs on each arm
    const bx = x + cos * r * 0.55, by = y + sin * r * 0.55
    for (const side of [-0.8, 0.8]) {
      ctx.moveTo(bx, by)
      ctx.lineTo(bx + Math.cos(a + side) * r * 0.35, by + Math.sin(a + side) * r * 0.35)
    }
  }
  ctx.stroke()
}

export default function Snowfall() {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let width = 0, height = 0, flakes = [], frame = 0, last = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(45, Math.round(width / 26))
      while (flakes.length < count) flakes.push({ ...makeFlake(width, height), y: rand(0, height) })
      flakes.length = count
    }

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05) // no big jump after a hidden tab
      last = now
      const color = document.documentElement.classList.contains('dark') ? COLORS.dark : COLORS.light
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineWidth = 1.2
      ctx.lineCap = 'round'
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.y += f.speed * dt
        f.phase += dt
        const x = f.x + Math.sin(f.phase) * f.sway
        if (f.y > height + f.r) flakes[i] = { ...makeFlake(width, height), y: -10 }
        ctx.globalAlpha = f.alpha
        if (f.crystal) drawCrystal(ctx, x, f.y, f.r, f.phase * f.spin)
        else {
          ctx.beginPath()
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      frame = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reduce])

  if (reduce) return null
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />
}
