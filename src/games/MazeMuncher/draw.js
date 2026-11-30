// Canvas rendering: score board, maze, pellets, characters and arcade messages.
import { DYING_TIME, LIVES, position } from './engine.js'
import { COLS, GRID, ROWS, tileAt } from './maze.js'
import { textPixels, textWidth } from './pixelFont.js'
import { SPRITE, drawBug, drawHero } from './sprites.js'

export const TILE = 16
export const HUD = 44
export const WIDTH = COLS * TILE
export const HEIGHT = HUD + ROWS * TILE

const WALL = '#0a1166'
const EDGE = '#2f6bff'

export function text(ctx, value, x, y, color = '#fff', size = 1, align = 'left') {
  const w = textWidth(value) * size
  const left = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x)
  ctx.fillStyle = color
  for (const [px, py] of textPixels(value)) ctx.fillRect(left + px * size, y + py * size, size, size)
}

/** Dark blue wall blocks with a bright outline wherever a wall faces a path. */
function maze(ctx, blink) {
  const wall = (x, y) => x < 0 || x >= COLS || y < 0 || y >= ROWS || tileAt(x, y) === '#'
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const px = x * TILE
      const py = y * TILE
      if (GRID[y][x] === '-') {
        ctx.fillStyle = '#ff9be1'
        ctx.fillRect(px, py + 7, TILE, 3)
      }
      if (GRID[y][x] !== '#') continue
      const up = !wall(x, y - 1)
      const down = !wall(x, y + 1)
      const left = x > 0 && !wall(x - 1, y)
      const right = x < COLS - 1 && !wall(x + 1, y)
      // Wall tiles are inset where they meet a path, leaving roomy corridors.
      const l = px + (left ? 3 : 0)
      const t = py + (up ? 3 : 0)
      const r = px + TILE - (right ? 3 : 0)
      const b = py + TILE - (down ? 3 : 0)
      ctx.fillStyle = WALL
      ctx.fillRect(l, t, r - l, b - t)
      ctx.fillStyle = blink ? '#fff' : EDGE
      if (up) ctx.fillRect(l, t, r - l, 2)
      if (down) ctx.fillRect(l, b - 2, r - l, 2)
      if (left) ctx.fillRect(l, t, 2, b - t)
      if (right) ctx.fillRect(r - 2, t, 2, b - t)
      // Inner corners
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        if (wall(x + dx, y + dy) || !wall(x + dx, y) || !wall(x, y + dy) || x + dx < 0 || x + dx >= COLS) continue
        ctx.fillRect(dx < 0 ? px : px + TILE - 5, dy < 0 ? py + 3 : py + TILE - 5, 5, 2)
        ctx.fillRect(dx < 0 ? px + 3 : px + TILE - 5, dy < 0 ? py : py + TILE - 5, 2, 5)
      }
    }
  }
}

function board(ctx, s, best) {
  text(ctx, 'SCORE', 8, 6, '#8fb0ff')
  text(ctx, String(s.score), 8, 18, '#fff', 2)
  text(ctx, 'HIGH SCORE', WIDTH / 2, 6, '#ff6b81', 1, 'center')
  text(ctx, String(Math.max(best, s.score)), WIDTH / 2, 18, '#fff', 2, 'center')
  text(ctx, `LEVEL ${s.level}`, WIDTH - 8, 6, '#ffe22e', 1, 'right')
  text(ctx, 'LIVES', WIDTH - 8 - LIVES * 15 - 4, 24, '#8fb0ff', 1, 'right')
  for (let i = 0; i < s.lives; i++) {
    ctx.save()
    ctx.translate(WIDTH - 8 - (i + 1) * 15, 20)
    drawHero(ctx, 0, 'right')
    ctx.restore()
  }
}

/** Draws a character centred on a tile position, repeating it across the tunnel edges. */
function actor(ctx, m, paint) {
  const p = position(m)
  for (const shift of [-COLS, 0, COLS]) {
    const x = p.x + shift
    if (x < -1 || x > COLS) continue
    ctx.save()
    ctx.translate(Math.round(x * TILE + (TILE - SPRITE) / 2), Math.round(p.y * TILE + (TILE - SPRITE) / 2))
    paint()
    ctx.restore()
  }
}

/** The robot flickers, then falls apart into sparks. */
function wreck(ctx, progress) {
  if (progress < 0.35) {
    if (Math.floor(progress * 30) % 2) drawHero(ctx, 2, 'down')
    return
  }
  const t = (progress - 0.35) / 0.65
  ctx.fillStyle = t > 0.6 ? '#ff4d6d' : '#ffe22e'
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const r = 2 + t * 13
    const size = t > 0.75 ? 1 : 2
    ctx.fillRect(Math.round(6 + Math.cos(a) * r), Math.round(6 + Math.sin(a) * r), size, size)
  }
}

export function render(ctx, engine, best, reducedMotion = false) {
  const s = engine.state
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  board(ctx, s, best)
  ctx.save()
  ctx.translate(0, HUD)
  ctx.beginPath()
  ctx.rect(0, 0, WIDTH, ROWS * TILE)
  ctx.clip()
  maze(ctx, s.phase === 'clear' && !reducedMotion && Math.floor(s.time * 4) % 2 === 0)

  const powerOn = reducedMotion || Math.floor(s.time * 4) % 2 === 0
  for (const [key, kind] of s.pellets) {
    const x = (key % COLS) * TILE
    const y = Math.floor(key / COLS) * TILE
    if (kind === '.') {
      ctx.fillStyle = '#fff'
      ctx.fillRect(x + 7, y + 7, 3, 3)
    } else if (powerOn) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(x + 5, y + 3, 6, 10)
      ctx.fillRect(x + 3, y + 5, 10, 6)
    }
  }

  const frame = Math.floor(s.time * 8) % 2
  if (s.phase !== 'clear') {
    for (const e of s.enemies) {
      if (s.phase === 'dying' && s.timer < DYING_TIME * 0.75) break
      const warning = s.fright < 2 && Math.floor(s.fright * 5) % 2 === 0
      const look = e.mode === 'eaten' ? 'eyes' : e.fright ? (warning ? 'flash' : 'scared') : 'normal'
      // In the den the bugs bob up and down while they wait.
      const bob = e.mode === 'den' ? Math.round(Math.sin(s.time * 6 + e.x) * 2) : 0
      actor(ctx, e, () => {
        ctx.translate(0, bob)
        drawBug(ctx, e.id, e.dir, frame, look)
      })
    }
  }

  const h = s.hero
  actor(ctx, h, () => {
    if (s.phase === 'dying') wreck(ctx, 1 - s.timer / DYING_TIME)
    else if (s.phase === 'over') return
    else drawHero(ctx, h.moving && s.phase === 'playing' ? [0, 1, 2, 1][Math.floor(h.chomp * 4) % 4] : 1, h.dir)
  })

  if (s.popup) text(ctx, String(s.popup.points), s.popup.x * TILE + 8, s.popup.y * TILE + 4, '#35e6ff', 1, 'center')
  if (s.phase === 'ready') text(ctx, 'READY!', WIDTH / 2, 12 * TILE + 4, '#ffe22e', 1, 'center')
  ctx.restore()
}
