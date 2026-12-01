// Game rules and timing. No React and no DOM, so it can be run and tested on its own.
import { SHAPES, SPAWN_X, TYPES, kicks } from './pieces.js'

export const COLS = 10
export const ROWS = 20
export const HIDDEN = 2 // spawn rows above the visible board
export const TOTAL = ROWS + HIDDEN
export const PREVIEW = 5

export const LINE_SCORES = [0, 100, 300, 500, 800] // multiplied by the level
export const LINES_PER_LEVEL = 10

export const TIMING = {
  das: 150, // delay before a held direction repeats
  arr: 40, // repeat interval
  soft: 45, // slowest soft-drop step
  lock: 500, // time a landed piece waits before locking
  lockResets: 15, // moves/rotations that may restart that wait
  clear: 380, // line-clear animation
  levelUp: 1400,
}

/** Milliseconds per row (the standard guideline curve, flattening after level 15). */
export function gravity(level) {
  const n = Math.min(level, 15) - 1
  return 1000 * (0.8 - n * 0.007) ** n
}

export const levelFor = (lines) => 1 + Math.floor(lines / LINES_PER_LEVEL)

/** A shuffled set of all seven pieces. */
export function shuffledBag(random = Math.random) {
  const bag = [...TYPES]
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[bag[i], bag[j]] = [bag[j], bag[i]]
  }
  return bag
}

const emptyRow = () => Array(COLS).fill(null)

export function createEngine({ onChange = () => {}, random = Math.random } = {}) {
  // `phase` is ready | playing | clearing | levelup | over. Pausing is a separate flag.
  const state = {}
  let held = [] // directions being held, newest last (-1 left, 1 right)
  let softHeld = false
  let shiftTimer = 0
  let ids = 0

  function reset() {
    Object.assign(state, {
      phase: 'ready',
      paused: false,
      board: Array.from({ length: TOTAL }, emptyRow),
      piece: null,
      queue: [],
      hold: null,
      canHold: true,
      score: 0,
      lines: 0,
      level: 1,
      clearing: [], // full rows being animated
      timer: 0, // time left in the clearing / levelup phase
      leveled: false,
      lastClear: 0,
      effects: [], // one-off visual events, consumed by the renderer
    })
    releaseAll()
  }

  function releaseAll() {
    held = []
    softHeld = false
    shiftTimer = 0
  }

  function refill() {
    while (state.queue.length <= PREVIEW) state.queue.push(...shuffledBag(random))
  }

  function collides(type, rotation, x, y) {
    return SHAPES[type][rotation].some(([cx, cy]) => {
      const bx = x + cx
      const by = y + cy
      return bx < 0 || bx >= COLS || by >= TOTAL || (by >= 0 && state.board[by][bx] !== null)
    })
  }
  const fits = (dx, dy) => {
    const p = state.piece
    return !collides(p.type, p.rotation, p.x + dx, p.y + dy)
  }
  const active = () => state.phase === 'playing' && !state.paused && state.piece !== null

  function ghostY() {
    const p = state.piece
    if (!p) return null
    let y = p.y
    while (!collides(p.type, p.rotation, p.x, y + 1)) y++
    return y
  }

  function end() {
    state.phase = 'over'
    releaseAll()
  }

  function spawn(type) {
    if (!type) {
      refill()
      type = state.queue.shift()
      refill()
    }
    const piece = { id: ++ids, type, rotation: 0, x: SPAWN_X[type], y: 0, lowest: 0, fall: 0, lock: 0, resets: 0 }
    state.piece = piece
    state.phase = 'playing'
    if (collides(type, 0, piece.x, piece.y)) return end()
    if (fits(0, 1)) piece.lowest = ++piece.y // step into view straight away
  }

  /** Falling to a new lowest row earns a fresh lock delay. */
  function descend() {
    const p = state.piece
    p.y++
    if (p.y > p.lowest) {
      p.lowest = p.y
      p.lock = 0
      p.resets = 0
    }
  }

  /** A successful move or rotation restarts the lock delay, a limited number of times. */
  function nudged() {
    const p = state.piece
    if (p.lock > 0 && p.resets < TIMING.lockResets) {
      p.lock = 0
      p.resets++
    }
  }

  function shift(dx) {
    if (!active() || !fits(dx, 0)) return false
    state.piece.x += dx
    nudged()
    return true
  }

  function rotate(direction) {
    if (!active()) return false
    const p = state.piece
    const to = (p.rotation + (direction > 0 ? 1 : 3)) % 4
    for (const [dx, dy] of kicks(p.type, p.rotation, to)) {
      if (collides(p.type, to, p.x + dx, p.y + dy)) continue
      p.rotation = to
      p.x += dx
      p.y += dy
      if (p.y > p.lowest) {
        p.lowest = p.y
        p.lock = 0
        p.resets = 0
      } else nudged()
      return true
    }
    return false
  }

  function softStep() {
    if (!active() || !fits(0, 1)) return false
    descend()
    state.piece.fall = 0
    return true
  }

  function lockPiece() {
    const p = state.piece
    const cells = SHAPES[p.type][p.rotation].map(([cx, cy]) => [p.x + cx, p.y + cy])
    for (const [x, y] of cells) if (y >= 0) state.board[y][x] = p.type
    state.piece = null
    state.canHold = true
    state.effects.push({ type: 'lock', cells })

    const full = []
    state.board.forEach((row, y) => row.every(Boolean) && full.push(y))
    if (full.length) {
      state.score += LINE_SCORES[full.length] * state.level // the level in play when cleared
      state.lines += full.length
      const level = levelFor(state.lines)
      state.leveled = level > state.level
      state.level = level
      state.lastClear = full.length
      state.clearing = full
      state.timer = TIMING.clear
      state.phase = 'clearing'
    } else if (cells.every(([, y]) => y < HIDDEN)) {
      end() // locked completely above the visible board
    } else {
      spawn()
    }
    onChange()
  }

  function finishClear() {
    const rows = new Set(state.clearing)
    const kept = []
    const drops = [] // how many rows each surviving row falls, for the animation
    state.board.forEach((row, y) => {
      if (rows.has(y)) return
      kept.push(row)
      drops.push(state.clearing.filter((cleared) => cleared > y).length)
    })
    const fresh = Array.from({ length: rows.size }, emptyRow)
    state.board = [...fresh, ...kept]
    state.effects.push({ type: 'fall', drops: [...fresh.map(() => 0), ...drops] })
    state.clearing = []
    if (state.leveled) {
      state.leveled = false
      state.phase = 'levelup'
      state.timer = TIMING.levelUp
    } else spawn()
    onChange()
  }

  function update(dt) {
    if (state.paused) return
    if (state.phase === 'clearing' || state.phase === 'levelup') {
      state.timer -= dt
      if (state.timer > 0) return
      if (state.phase === 'clearing') finishClear()
      else {
        spawn()
        onChange()
      }
      return
    }
    if (!active()) return
    const p = state.piece

    const dir = held[held.length - 1]
    if (dir) {
      shiftTimer += dt
      while (shiftTimer >= TIMING.das) {
        shiftTimer -= TIMING.arr
        if (!shift(dir)) {
          shiftTimer = TIMING.das - TIMING.arr // stay charged against the wall
          break
        }
      }
    }

    if (fits(0, 1)) {
      const normal = gravity(state.level)
      const interval = softHeld ? Math.min(TIMING.soft, normal / 4) : normal
      p.fall += dt
      while (p.fall >= interval && fits(0, 1)) {
        p.fall -= interval
        descend()
      }
    } else {
      p.fall = 0
      p.lock += dt
      if (p.lock >= TIMING.lock) lockPiece()
    }
  }

  reset()

  return {
    state,
    update,
    ghostY,
    releaseAll,
    start() {
      reset()
      spawn()
      onChange()
    },
    reset() {
      reset()
      onChange()
    },
    pause() {
      if (state.paused || state.phase === 'ready' || state.phase === 'over') return
      state.paused = true
      releaseAll()
      onChange()
    },
    resume() {
      if (!state.paused) return
      state.paused = false
      onChange()
    },
    /** Start holding a direction: moves once now, then repeats from update(). */
    press(dir) {
      held = [...held.filter((d) => d !== dir), dir]
      shiftTimer = 0
      shift(dir)
    },
    release(dir) {
      if (held[held.length - 1] === dir) shiftTimer = 0
      held = held.filter((d) => d !== dir)
    },
    move: shift,
    rotate,
    softDrop(on) {
      softHeld = on && !state.paused
      if (softHeld) softStep()
    },
    softStep,
    hardDrop() {
      if (!active()) return
      const p = state.piece
      const from = p.y
      p.y = ghostY()
      state.effects.push({ type: 'drop', color: p.type, cells: SHAPES[p.type][p.rotation].map(([cx, cy]) => [p.x + cx, p.y + cy]), distance: p.y - from })
      lockPiece()
    },
    holdPiece() {
      if (!active() || !state.canHold) return false
      const stored = state.hold
      state.hold = state.piece.type
      spawn(stored)
      state.canHold = false
      onChange()
      return true
    },
    /** What the interface shows. */
    snapshot() {
      const { phase, paused, score, lines, level, hold, canHold, queue, lastClear } = state
      return {
        phase: paused ? 'paused' : phase === 'clearing' ? 'playing' : phase,
        score,
        lines,
        level,
        hold,
        canHold,
        lastClear,
        next: queue.slice(0, PREVIEW),
      }
    },
  }
}
