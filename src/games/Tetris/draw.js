// Canvas drawing: bevelled blocks, the grid, the ghost piece and the effects.
import { COLS, HIDDEN, ROWS, TIMING } from './engine.js'
import { COLORS, SHAPES, TYPES } from './pieces.js'

/** Lightens (amount > 0) or darkens (amount < 0) a #rrggbb colour. */
function shade(hex, amount) {
  const target = amount > 0 ? 255 : 0
  const k = Math.abs(amount)
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16)
    return Math.round(v + (target - v) * k)
  }
  return `rgb(${channel(1)}, ${channel(3)}, ${channel(5)})`
}

/** One 3D-style block with its top-left corner at (x, y). */
export function drawBlock(ctx, type, x, y, size) {
  const color = COLORS[type]
  const gap = Math.max(1, Math.round(size * 0.04))
  const s = size - gap
  const edge = Math.max(1, Math.round(s * 0.13))
  const bevel = (fill, points) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    points.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)))
    ctx.closePath()
    ctx.fill()
  }
  bevel(color, [[0, 0], [s, 0], [s, s], [0, s]])
  bevel(shade(color, 0.45), [[0, 0], [s, 0], [s - edge, edge], [edge, edge]])
  bevel(shade(color, 0.2), [[0, 0], [edge, edge], [edge, s - edge], [0, s]])
  bevel(shade(color, -0.25), [[s, 0], [s, s], [s - edge, s - edge], [s - edge, edge]])
  bevel(shade(color, -0.42), [[0, s], [edge, s - edge], [s - edge, s - edge], [s, s]])
  const face = ctx.createLinearGradient(x, y + edge, x, y + s - edge)
  face.addColorStop(0, shade(color, 0.16))
  face.addColorStop(1, shade(color, -0.08))
  ctx.fillStyle = face
  ctx.fillRect(x + edge, y + edge, s - edge * 2, s - edge * 2)
}

const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })

/** Draws a column (or row) of pieces, each centred in its own slot. Used by Hold and Next. */
export function drawPreview(canvas, types, { unit, slotWidth, slotHeight, dim = false }) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.globalAlpha = dim ? 0.35 : 1
  types.forEach((type, i) => {
    if (!type) return
    const cells = SHAPES[type][0]
    const xs = cells.map(([x]) => x)
    const ys = cells.map(([, y]) => y)
    const minX = Math.min(...xs)
    const minY = Math.min(...ys)
    const left = Math.round((slotWidth - (Math.max(...xs) - minX + 1) * unit) / 2)
    const top = Math.round(i * slotHeight + (slotHeight - (Math.max(...ys) - minY + 1) * unit) / 2)
    for (const [x, y] of cells) drawBlock(ctx, type, left + (x - minX) * unit, top + (y - minY) * unit, unit)
  })
  ctx.globalAlpha = 1
}

const FALL_MS = 150
const LOCK_MS = 160
const DROP_MS = 180

export function createRenderer(canvas, { calm = false } = {}) {
  const ctx = canvas.getContext('2d', { alpha: false })
  let size = 0 // one cell in device pixels
  let grid
  let blocks = {}
  let glows = {}
  let effects = []
  let shown = null // smoothed position of the falling piece

  function resize(cell) {
    if (cell === size) return
    size = cell
    canvas.width = COLS * cell
    canvas.height = ROWS * cell

    grid = makeCanvas(canvas.width, canvas.height)
    const g = grid.getContext('2d')
    g.fillStyle = '#030304'
    g.fillRect(0, 0, grid.width, grid.height)
    g.fillStyle = '#202024'
    const line = Math.max(1, Math.round(cell / 24))
    for (let x = 1; x < COLS; x++) g.fillRect(x * cell - line, 0, line, grid.height)
    for (let y = 1; y < ROWS; y++) g.fillRect(0, y * cell - line, grid.width, line)

    // Blocks and glows are painted once per size, then only copied.
    blocks = {}
    glows = {}
    for (const type of TYPES) {
      blocks[type] = makeCanvas(cell, cell)
      drawBlock(blocks[type].getContext('2d'), type, 0, 0, cell)
      glows[type] = makeCanvas(cell * 2, cell * 2)
      const c = glows[type].getContext('2d')
      c.shadowColor = COLORS[type]
      c.shadowBlur = cell * 0.55
      c.fillStyle = COLORS[type]
      c.globalAlpha = 0.55
      c.fillRect(cell * 0.55, cell * 0.55, cell * 0.9, cell * 0.9)
    }
  }

  const block = (type, x, y) => ctx.drawImage(blocks[type], Math.round(x * size), Math.round(y * size))

  function drawStack(engine) {
    const { board, clearing, phase, timer } = engine.state
    const fall = effects.find((e) => e.type === 'fall')
    const progress = phase === 'clearing' ? Math.min(1, 1 - timer / TIMING.clear) : 0
    for (let y = HIDDEN; y < board.length; y++) {
      const lift = fall && !calm ? fall.drops[y] * (1 - Math.min(1, fall.age / FALL_MS) ** 2) : 0
      const full = clearing.includes(y)
      for (let x = 0; x < COLS; x++) {
        const type = board[y][x]
        if (!type) continue
        if (!full) {
          block(type, x, y - HIDDEN - lift)
          continue
        }
        // Cleared rows flash white, then the blocks vanish from the middle outwards.
        const start = 0.3 + (Math.abs(x - (COLS - 1) / 2) / COLS) * 0.7
        const scale = 1 - Math.min(1, Math.max(0, (progress - start) / 0.3))
        if (scale <= 0) continue
        const inset = ((1 - scale) * size) / 2
        const px = x * size + inset
        const py = (y - HIDDEN) * size + inset
        ctx.drawImage(blocks[type], px, py, size * scale, size * scale)
        ctx.fillStyle = `rgba(255, 255, 255, ${calm ? 0.5 : progress < 0.15 ? progress / 0.15 : 0.9 - progress * 0.6})`
        ctx.fillRect(px, py, size * scale, size * scale)
      }
    }
    if (phase === 'clearing' && !calm) {
      ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * (1 - progress)})`
      const spread = (0.15 + progress) * size
      for (const y of clearing) ctx.fillRect(0, (y - HIDDEN + 0.5) * size - spread / 2, canvas.width, spread)
    }
  }

  function drawPiece(engine, dt) {
    const piece = engine.state.piece
    if (!piece || engine.state.phase === 'ready') {
      shown = null
      return
    }
    const cells = SHAPES[piece.type][piece.rotation]

    const ghost = engine.ghostY()
    if (engine.state.phase !== 'over' && ghost !== piece.y) {
      ctx.lineWidth = Math.max(1, Math.round(size * 0.08))
      ctx.strokeStyle = COLORS[piece.type]
      ctx.fillStyle = `${COLORS[piece.type]}26`
      const inset = ctx.lineWidth
      for (const [cx, cy] of cells) {
        const y = ghost + cy - HIDDEN
        if (y < 0) continue
        const box = [(piece.x + cx) * size + inset, y * size + inset, size - inset * 3, size - inset * 3]
        ctx.fillRect(...box)
        ctx.strokeRect(...box)
      }
    }

    // Ease towards the real position so each step glides; a new piece appears in place.
    if (!shown || shown.id !== piece.id || calm) shown = { id: piece.id, x: piece.x, y: piece.y }
    const k = 1 - Math.exp(-dt / 22)
    shown.x += (piece.x - shown.x) * k
    shown.y += (piece.y - shown.y) * k
    if (Math.abs(piece.x - shown.x) < 0.02) shown.x = piece.x
    if (Math.abs(piece.y - shown.y) < 0.02) shown.y = piece.y

    for (const [cx, cy] of cells) ctx.drawImage(glows[piece.type], (shown.x + cx - 0.5) * size, (shown.y + cy - HIDDEN - 0.5) * size)
    for (const [cx, cy] of cells) block(piece.type, shown.x + cx, shown.y + cy - HIDDEN)
  }

  function drawEffects() {
    for (const e of effects) {
      if (calm) break
      if (e.type === 'drop' && e.distance > 0) {
        const fade = 1 - e.age / DROP_MS
        if (fade <= 0) continue
        for (const [x, y] of e.cells) {
          const bottom = (y - HIDDEN) * size
          const top = bottom - Math.min(e.distance, 8) * size
          const trail = ctx.createLinearGradient(0, top, 0, bottom)
          trail.addColorStop(0, `${COLORS[e.color]}00`)
          trail.addColorStop(1, `${COLORS[e.color]}66`)
          ctx.globalAlpha = fade
          ctx.fillStyle = trail
          ctx.fillRect(x * size + size * 0.1, top, size * 0.8, bottom - top)
        }
        ctx.globalAlpha = 1
      } else if (e.type === 'lock') {
        const fade = 1 - e.age / LOCK_MS
        if (fade <= 0) continue
        ctx.fillStyle = `rgba(255, 255, 255, ${fade * 0.55})`
        for (const [x, y] of e.cells) if (y >= HIDDEN) ctx.fillRect(x * size, (y - HIDDEN) * size, size - 1, size - 1)
      }
    }
  }

  return {
    resize,
    /** `dt` is the time since the last frame in milliseconds (0 for a still redraw). */
    render(engine, dt = 0) {
      if (!size) return
      if (engine.state.phase === 'ready') effects = []
      for (const e of effects) e.age += dt
      for (const e of engine.state.effects.splice(0)) {
        // A cleared row is about to animate, so the lock flash would only cover it.
        effects.push({ ...e, age: 0 })
      }
      effects = effects.filter((e) => e.age < DROP_MS)
      ctx.drawImage(grid, 0, 0)
      drawStack(engine)
      drawPiece(engine, dt)
      if (engine.state.phase !== 'clearing') drawEffects()
    },
  }
}
