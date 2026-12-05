import { useEffect, useRef } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Dices, Gamepad2, Puzzle, Sparkles, Star, Trophy } from 'lucide-react'

const BLOBS = [
  { color: 'var(--violet)', pos: 'left-[58%] -top-[12%]', size: 'size-[34rem]', x: [0, -70, 30, 0], y: [0, 40, -20, 0], duration: 18 },
  { color: 'var(--brand)', pos: '-left-[8%] top-[34%]', size: 'size-[28rem]', x: [0, 80, 20, 0], y: [0, -50, 30, 0], duration: 22 },
  { color: 'var(--hero-pink)', pos: 'left-[14%] -top-[18%]', size: 'size-[24rem]', x: [0, 60, -40, 0], y: [0, 50, 20, 0], duration: 26 },
]

// Side tiles sit outside the centered text column, so they only show on large screens.
const TILES = [
  { Icon: Gamepad2, color: 'var(--violet)', pos: 'left-[2%] top-[22%]', tilt: -12, depth: 28, duration: 6 },
  { Icon: Star, color: 'var(--brand)', pos: 'left-[11%] top-[52%]', tilt: 10, depth: 14, duration: 7.5 },
  { Icon: Puzzle, color: 'var(--hero-pink)', pos: 'left-[3%] top-[74%]', tilt: 8, depth: 22, duration: 8 },
  { Icon: Dices, color: 'var(--brand)', pos: 'right-[3%] top-[18%]', tilt: 14, depth: 24, duration: 7 },
  { Icon: Sparkles, color: 'var(--violet)', pos: 'right-[11%] top-[47%]', tilt: -8, depth: 12, duration: 6.5 },
  { Icon: Trophy, color: 'var(--violet)', pos: 'right-[2%] top-[72%]', tilt: -14, depth: 30, duration: 8.5 },
]

const PIXELS = [
  [8, 16], [17, 80], [23, 34], [29, 9], [36, 90], [44, 4], [57, 88], [66, 11], [73, 78], [79, 31], [88, 62], [94, 12], [5, 45], [96, 86],
]

function Tile({ tile, index, px, py, animate }) {
  const x = useTransform(px, (v) => v * tile.depth)
  const y = useTransform(py, (v) => v * tile.depth)
  const { Icon } = tile
  return (
    <motion.div
      className={`absolute hidden lg:block ${tile.pos}`}
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4 + index * 0.1, type: 'spring', stiffness: 160, damping: 14 }}
    >
      <motion.div
        className="hero-tile"
        style={{ '--tile': tile.color }}
        initial={{ rotate: tile.tilt }}
        animate={animate ? { y: [0, -14, 0], rotate: [tile.tilt, tile.tilt * -0.4, tile.tilt] } : { y: 0, rotate: tile.tilt }}
        transition={animate ? { duration: tile.duration, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
      >
        <Icon size={26} strokeWidth={2.2} />
      </motion.div>
    </motion.div>
  )
}

export default function HeroBackground() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref)
  const animate = inView && !reduce // loops pause once the hero is scrolled away

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const px = useSpring(mx, { stiffness: 60, damping: 18 })
  const py = useSpring(my, { stiffness: 60, damping: 18 })
  const gridX = useTransform(px, (v) => v * -12)
  const gridY = useTransform(py, (v) => v * -12)

  useEffect(() => {
    if (!animate || !window.matchMedia('(pointer: fine)').matches) return
    const move = (e) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [animate, mx, my])

  return (
    <div ref={ref} className="hero-bg" aria-hidden="true">
      {BLOBS.map((b) => (
        <motion.div
          key={b.color}
          className={`hero-blob ${b.pos} ${b.size}`}
          style={{ '--blob': b.color }}
          animate={animate ? { x: b.x, y: b.y, scale: [1, 1.18, 0.92, 1] } : { x: 0, y: 0, scale: 1 }}
          transition={animate ? { duration: b.duration, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
        />
      ))}

      <motion.div className="hero-grid" style={{ x: gridX, y: gridY }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} />

      {PIXELS.map(([left, top], i) => (
        <motion.i
          key={i}
          className="hero-pixel"
          style={{ left: `${left}%`, top: `${top}%`, '--pixel': i % 3 === 0 ? 'var(--brand)' : 'var(--violet)' }}
          initial={{ opacity: 0.25 }}
          animate={animate ? { opacity: [0.25, 1, 0.25], scale: [1, 1.5, 1], rotate: [0, 90, 180], y: [0, -18, 0] } : { opacity: 0.5, scale: 1, rotate: 0, y: 0 }}
          transition={animate ? { duration: 3.5 + (i % 5), delay: (i % 7) * 0.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
        />
      ))}

      <div className="relative mx-auto h-full max-w-6xl">
        {TILES.map((t, i) => <Tile key={i} tile={t} index={i} px={px} py={py} animate={animate} />)}
      </div>
    </div>
  )
}
