// Canvas rendering: notebook paper, sketched platforms, power-ups, the jelly alien and the score.
import { PLAT_H, PLAT_W, PLAYER_H, VANISH_FADE, VANISH_RETURN } from './engine.js'
import { layoutText } from './lettering.js'

export const INK = '#1d1b18'
export const PAPER = '#fcf3e9'
const GRID = '#f0dccb'
const CELL = 40 / 3 // thirty squares across the page
const TAU = Math.PI * 2

const FILLS = {
  normal: ['#72bf2b', '#b9ea7c'],
  moving: ['#38b6e8', '#b3e8fb'],
  vanish: ['#fdfdf7', '#ffffff'],
  break: ['#a96b32', '#d29a5c'],
}

/** Repeatable "random" value in -1..1, so outlines are uneven but do not flicker. */
const jitter = (seed, i) => Math.sin(seed * 12.9898 + i * 78.233)

function paper(ctx, camera, w, h) {
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w + 4, h + 4) // overdraw: pixel rounding can leave a sliver at the bottom
  ctx.strokeStyle = GRID
  ctx.lineWidth = 1.2
  ctx.beginPath()
  for (let x = CELL / 2; x < w; x += CELL) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
  }
  // The grid scrolls with the world.
  for (let y = ((-camera % CELL) + CELL) % CELL; y < h; y += CELL) {
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()
}

/** A wobbly rounded bar centred on x, with its top edge at y = 0. */
function barPath(ctx, x, w, seed) {
  const l = x - w / 2
  const r = x + w / 2
  const m = PLAT_H / 2
  const j = (i) => jitter(seed, i) * 1.3
  ctx.beginPath()
  ctx.moveTo(l + m, j(1))
  ctx.quadraticCurveTo(x, j(2) - 0.5, r - m, j(3))
  ctx.bezierCurveTo(r + 2, j(4), r + 2, PLAT_H + j(5), r - m, PLAT_H + j(6))
  ctx.quadraticCurveTo(x, PLAT_H + j(7), l + m, PLAT_H + j(8))
  ctx.bezierCurveTo(l - 2, PLAT_H + j(9), l - 2, j(10), l + m, j(1))
  ctx.closePath()
}

function outline(ctx, width = 2.2) {
  ctx.strokeStyle = INK
  ctx.lineWidth = width
  ctx.stroke()
}

function platformShape(ctx, f) {
  const [base, shine] = FILLS[f.type]
  barPath(ctx, 0, PLAT_W, f.seed)
  ctx.fillStyle = base
  ctx.fill()
  // Uneven crayon shading inside the shape
  ctx.save()
  ctx.clip()
  ctx.strokeStyle = 'rgba(30, 60, 0, 0.16)'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  for (let i = 0, x = -PLAT_W / 2 + 5; x < PLAT_W / 2; i++, x += 7) {
    ctx.moveTo(x + jitter(f.seed, i) * 2, PLAT_H)
    ctx.lineTo(x + 7 + jitter(f.seed, i + 20) * 2, 6 + jitter(f.seed, i + 40) * 2)
  }
  ctx.stroke()
  ctx.restore()
  barPath(ctx, 0, PLAT_W, f.seed)
  if (f.type === 'vanish') ctx.setLineDash([6, 4])
  outline(ctx, 2.4)
  ctx.setLineDash([])

  // Glossy streak
  ctx.strokeStyle = shine
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-PLAT_W / 2 + 9, 4.5)
  ctx.quadraticCurveTo(0, 3, PLAT_W / 2 - 20, 4.2)
  ctx.moveTo(PLAT_W / 2 - 14, 4.3)
  ctx.lineTo(PLAT_W / 2 - 10, 4.5)
  ctx.stroke()

  if (f.type === 'moving') {
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (const side of [-1, 1]) {
      ctx.moveTo(side * 8, 6)
      ctx.lineTo(side * 13, 9.5)
      ctx.lineTo(side * 8, 12.5)
    }
    ctx.stroke()
  }
  if (f.type === 'break') {
    ctx.strokeStyle = INK
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.moveTo(-2, 0)
    ctx.lineTo(4, 5)
    ctx.lineTo(-4, 9)
    ctx.lineTo(1, PLAT_H)
    ctx.moveTo(4, 5)
    ctx.lineTo(10, 7)
    ctx.moveTo(-18, PLAT_H)
    ctx.lineTo(-15, 9)
    ctx.stroke()
  }
}

function spring(ctx, { dx, t }) {
  const h = 9 + t * 12
  ctx.save()
  ctx.translate(dx, 0)
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-7, 0)
  for (let i = 1; i <= 4; i++) ctx.lineTo(i % 2 ? 7 : -7, -(h * i) / 4)
  ctx.stroke()
  ctx.beginPath()
  ctx.roundRect(-10, -h - 5, 20, 6, 3)
  ctx.fillStyle = '#c9ced6'
  ctx.fill()
  outline(ctx, 1.8)
  ctx.restore()
}

/** Two little tanks, drawn around the origin. */
function tanks(ctx, spread) {
  for (const side of [-1, 1]) {
    const x = side * spread - 6
    ctx.beginPath()
    ctx.roundRect(x, -12, 12, 23, [6, 6, 3, 3])
    ctx.fillStyle = '#ff8a3d'
    ctx.fill()
    outline(ctx, 2)
    ctx.fillStyle = '#ffd0a8'
    ctx.fillRect(x + 2.5, -7, 2.5, 12)
    ctx.beginPath()
    ctx.moveTo(x + 2, 11)
    ctx.lineTo(x + 10, 11)
    ctx.lineTo(x + 12, 15)
    ctx.lineTo(x, 15)
    ctx.closePath()
    ctx.fillStyle = '#9aa1ab'
    ctx.fill()
    outline(ctx, 1.6)
  }
}

function flames(ctx, time) {
  for (const side of [-1, 1]) {
    const len = 16 + Math.sin(time * 45 + side * 2) * 6
    ctx.beginPath()
    ctx.moveTo(side * 20 - 5, 15)
    ctx.quadraticCurveTo(side * 20 - 6, 15 + len * 0.6, side * 20, 15 + len)
    ctx.quadraticCurveTo(side * 20 + 6, 15 + len * 0.6, side * 20 + 5, 15)
    ctx.fillStyle = '#ffd23f'
    ctx.fill()
    outline(ctx, 1.5)
  }
}

/** The jelly alien, with its feet at the origin. */
export function alien(ctx, { facing = 1, vy = 0, squash = 0, jet = 0, time = 0 }) {
  const rising = vy < -120
  const sx = 1 + squash * 0.2 - (rising ? 0.04 : 0)
  const sy = 1 - squash * 0.2 + (rising ? 0.05 : 0)
  ctx.save()
  ctx.scale(sx, sy)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (jet > 0) {
    ctx.save()
    ctx.translate(0, -22)
    flames(ctx, time)
    tanks(ctx, 20)
    ctx.restore()
  }

  // Three tiny legs: tucked in while rising, stretched out while falling.
  const foot = rising ? -3 : 0
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  for (const x of [-10, 0, 10]) {
    ctx.moveTo(x, -11)
    ctx.lineTo(x * 1.12, foot - 1)
    ctx.lineTo(x * 1.12 + facing * 4, foot)
  }
  ctx.stroke()

  // Antennae lag behind the direction of travel.
  const sway = Math.sin(time * 6) * 1.5 - facing * 2
  for (const side of [-1, 1]) {
    const tipX = side * 12 + sway
    const tipY = -PLAYER_H - 7 + (rising ? 3 : 0)
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(side * 6, -36)
    ctx.quadraticCurveTo(side * 7, -45, tipX, tipY)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(tipX, tipY, 3.4, 0, TAU)
    ctx.fillStyle = '#c8f22c'
    ctx.fill()
    outline(ctx, 1.8)
  }

  // Body
  ctx.beginPath()
  ctx.moveTo(-18, -14)
  ctx.bezierCurveTo(-20, -30, -12, -41, 1, -40.5)
  ctx.bezierCurveTo(14, -41, 20, -29, 18.5, -15)
  ctx.bezierCurveTo(19, -8, 13, -7, 8, -9)
  ctx.bezierCurveTo(4, -6, -3, -6.5, -7, -9)
  ctx.bezierCurveTo(-13, -6.5, -18.5, -8, -18, -14)
  ctx.closePath()
  ctx.fillStyle = '#a6e22e'
  ctx.fill()
  outline(ctx, 2.4)

  ctx.strokeStyle = '#e6fbb4'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-13, -22)
  ctx.quadraticCurveTo(-12.5, -33, -4, -35.5)
  ctx.stroke()
  ctx.fillStyle = '#7cbb1b'
  for (const [x, y, r] of [[-11, -14, 2], [-7, -12, 1.2], [13, -33, 1.5]]) {
    ctx.beginPath()
    ctx.arc(x * facing, y, r, 0, TAU)
    ctx.fill()
  }

  // Face, turned towards the direction of travel
  const look = facing * 3.5
  const gaze = Math.max(-1.5, Math.min(1.5, vy / 350))
  for (const side of [-1, 1]) {
    const x = look + side * 7
    ctx.beginPath()
    ctx.ellipse(x, -26, 5.6, side * facing > 0 ? 7.4 : 6.6, 0, 0, TAU)
    ctx.fillStyle = '#fff'
    ctx.fill()
    outline(ctx, 1.8)
    ctx.beginPath()
    ctx.arc(x + facing * 1.6, -25.5 + gaze, 3, 0, TAU)
    ctx.fillStyle = INK
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x + facing * 1.6 + 1, -26.8 + gaze, 1.1, 0, TAU)
    ctx.fillStyle = '#fff'
    ctx.fill()
  }
  ctx.beginPath()
  if (vy > 420) {
    ctx.ellipse(look + facing, -14.5, 2.6, 3.2, 0, 0, TAU)
    ctx.fillStyle = INK
    ctx.fill()
  } else {
    ctx.moveTo(look - 4, -16)
    ctx.quadraticCurveTo(look + 0.5, -11.5, look + 5, -16.5)
    outline(ctx, 2)
  }
  ctx.restore()
}

/** Sketched text. `size` is the letter height; `align` is left, center or right. */
function letters(ctx, text, x, y, size, align = 'left') {
  const { strokes, width } = layoutText(text)
  const k = size / 6
  const left = align === 'right' ? x - width * k : align === 'center' ? x - (width * k) / 2 : x
  ctx.beginPath()
  for (const stroke of strokes) {
    stroke.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](left + px * k, y + py * k))
  }
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  // A paper-coloured halo keeps the numbers readable over platforms.
  ctx.strokeStyle = PAPER
  ctx.lineWidth = size * 0.36
  ctx.stroke()
  ctx.strokeStyle = INK
  ctx.lineWidth = size * 0.14
  ctx.stroke()
}

export function render(ctx, engine, best) {
  const s = engine.state
  const h = engine.viewH
  const w = engine.width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  paper(ctx, s.camera, w, h)
  ctx.save()
  ctx.translate(0, -s.camera)

  for (const f of s.platforms) {
    // The start screen keeps its top half clear for the title.
    if (s.status === 'ready' && f.y < h * 0.55) continue
    ctx.save()
    ctx.translate(f.x, f.y)
    if (f.used) {
      // Fades out and drops after its bounce, then fades back in just before it can be used again.
      const leaving = 1 - f.used / VANISH_FADE
      const returning = 1 - (VANISH_RETURN - f.used) / VANISH_FADE
      ctx.globalAlpha = Math.max(0, leaving, returning * 0.8)
      if (leaving > 0) ctx.translate(0, f.used * 24)
    }
    platformShape(ctx, f)
    if (f.spring) spring(ctx, f.spring)
    if (f.jetpack) {
      ctx.translate(0, -18 + Math.sin(s.time * 4 + f.seed) * 2)
      tanks(ctx, 7)
    }
    ctx.restore()
  }

  for (const piece of s.pieces) {
    for (const side of [-1, 1]) {
      ctx.save()
      ctx.translate(piece.x + side * (PLAT_W / 4 + piece.t * 30), piece.y)
      ctx.rotate(side * piece.t * 3)
      barPath(ctx, 0, PLAT_W / 2 - 2, piece.seed + side)
      ctx.fillStyle = FILLS.break[0]
      ctx.fill()
      outline(ctx)
      ctx.restore()
    }
  }

  const p = s.player
  // Draw a second copy while the character straddles a side edge.
  for (const offset of [-w, 0, w]) {
    const x = p.x + offset
    if (x < -40 || x > w + 40) continue
    ctx.save()
    ctx.translate(x, p.y)
    alien(ctx, { ...p, time: s.time })
    ctx.restore()
  }
  ctx.restore()

  if (s.status !== 'ready') {
    letters(ctx, String(s.score), 14, 14, 28)
    letters(ctx, 'BEST', w - 14, 12, 12, 'right')
    letters(ctx, String(Math.max(best, s.score)), w - 14, 31, 18, 'right')
  }
}
