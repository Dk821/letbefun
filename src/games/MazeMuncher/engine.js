// Game rules: movement, enemy behaviour, scoring, lives and levels. No DOM or canvas code.
import { COLS, DIRS, EXIT, GRID, HERO_START, HOME, distances, exits, isOpen, nearestOpen, step, wrapX } from './maze.js'

export const PELLET = 10
export const POWER = 50
export const GHOST_SCORES = [200, 400, 800, 1600]
export const LIVES = 3
export const READY_TIME = 2.2
export const DYING_TIME = 1.6
export const CLEAR_TIME = 1.8
const TICK = 1 / 120
const TOUCH = 0.65 // distance in tiles at which the hero and an enemy collide
// Alternating patrol (scatter) and chase periods in seconds; the last chase never ends.
const WAVES = [7, 20, 7, 20, 5, 20, 5, Infinity]

/** The four enemies. `corner` is the patrol area, `wait` the seconds before leaving the den. */
export const ENEMIES = [
  { id: 'red', corner: { x: 19, y: 1 }, start: EXIT, wait: 0 }, // hunts the hero directly
  { id: 'pink', corner: { x: 1, y: 1 }, start: HOME, wait: 1.5 }, // cuts in ahead of the hero
  { id: 'cyan', corner: { x: 19, y: 20 }, start: { x: 8, y: 10 }, wait: 5 }, // closes the trap opposite red
  { id: 'orange', corner: { x: 1, y: 20 }, start: { x: 12, y: 10 }, wait: 9 }, // charges from afar, shies away up close
]

export const levelSettings = (level) => {
  const n = level - 1
  return {
    hero: Math.min(8, 7.2 + n * 0.12),
    enemy: Math.min(7.9, 6.1 + n * 0.3),
    fright: Math.max(1.5, 7.5 - n * 0.8),
    scatter: Math.max(0.35, 1 - n * 0.12), // patrol periods shrink
    wait: Math.max(0.3, 1 - n * 0.12),
  }
}

const mover = (tile, dir) => ({ x: tile.x, y: tile.y, dir, p: 0, moving: false })

/** Position in tiles, between the current tile and the next. */
export const position = (m) => ({
  x: m.x + (m.moving ? DIRS[m.dir].x * m.p : 0),
  y: m.y + (m.moving ? DIRS[m.dir].y * m.p : 0),
})

export function createEngine({ onSound = () => {}, onEvent = () => {}, rng = Math.random } = {}) {
  let s
  let wanted = 'left'
  let accumulator = 0

  function pellets() {
    const map = new Map()
    GRID.forEach((row, y) => [...row].forEach((t, x) => (t === '.' || t === 'o') && map.set(y * COLS + x, t)))
    return map
  }

  /** Puts everyone back at the start, keeping score, lives and pellets. */
  function placeActors() {
    const cfg = levelSettings(s.level)
    s.hero = { ...mover(HERO_START, 'left'), chomp: 0 }
    s.enemies = ENEMIES.map((e) => ({
      ...mover(e.start, 'left'),
      id: e.id,
      mode: e.wait ? 'den' : 'active',
      wait: e.wait * cfg.wait,
      fright: false,
    }))
    s.wave = 0
    s.waveLeft = WAVES[0] * cfg.scatter
    s.fright = 0
    s.chain = 0
    s.popup = null
    wanted = 'left'
    s.phase = 'ready'
    s.timer = READY_TIME
  }

  function newLevel(level) {
    s.level = level
    s.pellets = pellets()
    placeActors()
  }

  function reset(phase = 'menu') {
    s = { phase, score: 0, lives: LIVES, level: 1, time: 0 }
    newLevel(1)
    s.phase = phase
    accumulator = 0
  }

  const scattering = () => s.wave % 2 === 0

  /** Where an active enemy is heading. */
  function targetFor(e) {
    const spec = ENEMIES.find((g) => g.id === e.id)
    if (scattering()) return spec.corner
    const h = s.hero
    const ahead = (n) => ({ x: h.x + DIRS[h.dir].x * n, y: h.y + DIRS[h.dir].y * n })
    if (e.id === 'pink') {
      const t = ahead(4)
      return nearestOpen(t.x, t.y)
    }
    if (e.id === 'cyan') {
      const t = ahead(2)
      const red = s.enemies[0]
      return nearestOpen(t.x * 2 - red.x, t.y * 2 - red.y)
    }
    if (e.id === 'orange' && Math.hypot(h.x - e.x, h.y - e.y) < 6) return spec.corner
    return { x: h.x, y: h.y }
  }

  /** Picks the next direction for an enemy standing on a tile. */
  function steer(e) {
    if (e.mode === 'leaving' && e.x === EXIT.x && e.y === EXIT.y) {
      e.mode = 'active'
      e.dir = 'left'
    }
    if (e.mode === 'eaten' && e.x === HOME.x && e.y === HOME.y) {
      e.mode = 'den'
      e.wait = 1
      e.moving = false
      return
    }
    const den = e.mode !== 'active'
    let options = exits(e.x, e.y, den)
    // Active enemies may not turn straight back, unless there is no other way.
    if (e.mode === 'active' && options.length > 1) options = options.filter((d) => d !== DIRS[e.dir].back)
    let choice = options[0]
    if (e.mode === 'active' && e.fright) {
      // Frightened: mostly flee, sometimes dither.
      const away = distances({ x: s.hero.x, y: s.hero.y })
      const far = (d) => {
        const n = step(e.x, e.y, d)
        return away[n.y * COLS + n.x]
      }
      choice = rng() < 0.35 ? options[Math.floor(rng() * options.length)] : options.reduce((a, b) => (far(b) > far(a) ? b : a))
    } else {
      const target = e.mode === 'leaving' ? EXIT : e.mode === 'eaten' ? HOME : targetFor(e)
      const map = distances(target, den)
      const cost = (d) => {
        const n = step(e.x, e.y, d)
        return map[n.y * COLS + n.x]
      }
      choice = options.reduce((a, b) => (cost(b) < cost(a) ? b : a))
    }
    e.dir = choice
    e.moving = Boolean(choice)
  }

  function enemySpeed(e) {
    const cfg = levelSettings(s.level)
    if (e.mode === 'eaten') return 13
    if (e.mode !== 'active') return 4
    const inTunnel = e.y === 10 && (e.x < 3 || e.x > COLS - 4)
    if (e.fright) return cfg.enemy * 0.6
    return inTunnel ? cfg.enemy * 0.62 : cfg.enemy
  }

  function moveEnemy(e, dt) {
    if (e.mode === 'den') {
      e.wait -= dt
      if (e.wait <= 0) {
        e.mode = 'leaving'
        steer(e)
      }
      return
    }
    if (!e.moving) steer(e)
    let travel = enemySpeed(e) * dt
    while (e.moving && travel > 0) {
      const part = Math.min(travel, 1 - e.p)
      e.p += part
      travel -= part
      if (e.p >= 1 - 1e-9) {
        Object.assign(e, step(e.x, e.y, e.dir), { p: 0 })
        steer(e)
      }
    }
  }

  function turnAround(e) {
    if (e.mode !== 'active') return
    if (e.moving && e.p > 0) {
      Object.assign(e, step(e.x, e.y, e.dir), { p: 1 - e.p })
    }
    e.dir = DIRS[e.dir].back
    e.moving = e.p > 0 || isOpen(e.x + DIRS[e.dir].x, e.y + DIRS[e.dir].y)
  }

  function eat() {
    const h = s.hero
    const key = h.y * COLS + h.x
    const kind = s.pellets.get(key)
    if (!kind) return
    s.pellets.delete(key)
    if (kind === 'o') {
      s.score += POWER
      s.fright = levelSettings(s.level).fright
      s.chain = 0
      for (const e of s.enemies) {
        if (e.mode === 'eaten') continue
        e.fright = true
        turnAround(e)
      }
      onSound('power')
    } else {
      s.score += PELLET
      onSound('pellet')
    }
    if (!s.pellets.size) {
      s.phase = 'clear'
      s.timer = CLEAR_TIME
      onSound('level')
    }
  }

  function moveHero(dt) {
    const h = s.hero
    const open = (dir) => isOpen(h.x + DIRS[dir].x, h.y + DIRS[dir].y)
    // Turning back is allowed at any point between two tiles.
    if (h.p > 0 && wanted === DIRS[h.dir].back) {
      Object.assign(h, step(h.x, h.y, h.dir), { p: 1 - h.p, dir: wanted })
    }
    let travel = levelSettings(s.level).hero * dt
    while (travel > 0 && s.phase === 'playing') {
      if (h.p === 0) {
        // At a tile centre: take the buffered turn if possible, otherwise carry straight on.
        if (open(wanted)) h.dir = wanted
        h.moving = open(h.dir)
        if (!h.moving) return
      }
      const part = Math.min(travel, 1 - h.p)
      h.p += part
      h.chomp += part
      travel -= part
      if (h.p >= 1 - 1e-9) {
        Object.assign(h, step(h.x, h.y, h.dir), { p: 0 })
        eat()
      }
    }
  }

  function collide() {
    const a = position(s.hero)
    for (const e of s.enemies) {
      if (e.mode === 'eaten') continue
      const b = position(e)
      const dx = Math.abs(wrapX(a.x - b.x + COLS / 2) - COLS / 2)
      if (Math.hypot(dx, a.y - b.y) >= TOUCH) continue
      if (e.fright) {
        const points = GHOST_SCORES[Math.min(s.chain, GHOST_SCORES.length - 1)]
        s.chain++
        s.score += points
        s.popup = { x: b.x, y: b.y, points, t: 0.9 }
        e.fright = false
        e.mode = 'eaten'
        // An enemy caught in the doorway heads home from where it is.
        if (!e.moving) e.p = 0
        onSound('ghost')
      } else {
        s.phase = 'dying'
        s.timer = DYING_TIME
        onSound('death')
        return
      }
    }
  }

  function tick(dt) {
    s.time += dt
    if (s.popup && (s.popup.t -= dt) <= 0) s.popup = null
    if (s.phase === 'ready') {
      s.timer -= dt
      if (s.timer <= 0) s.phase = 'playing'
      return
    }
    if (s.phase === 'dying') {
      s.timer -= dt
      if (s.timer > 0) return
      s.lives--
      if (s.lives > 0) placeActors()
      else {
        s.phase = 'over'
        onEvent({ type: 'over', score: s.score, level: s.level })
      }
      return
    }
    if (s.phase === 'clear') {
      s.timer -= dt
      if (s.timer <= 0) {
        s.phase = 'complete'
        onEvent({ type: 'complete', score: s.score, level: s.level })
      }
      return
    }
    if (s.phase !== 'playing') return

    if (s.fright > 0) {
      s.fright = Math.max(0, s.fright - dt)
      if (!s.fright) {
        for (const e of s.enemies) e.fright = false
        s.chain = 0
      }
    } else if ((s.waveLeft -= dt) <= 0 && s.wave < WAVES.length - 1) {
      s.wave++
      s.waveLeft = WAVES[s.wave] * (scattering() ? levelSettings(s.level).scatter : 1)
      for (const e of s.enemies) if (!e.fright) turnAround(e)
    }

    moveHero(dt)
    if (s.phase !== 'playing') return
    collide()
    if (s.phase !== 'playing') return
    for (const e of s.enemies) moveEnemy(e, dt)
    collide()
  }

  reset()

  return {
    get state() {
      return s
    },
    /** Remembers the requested direction until it can be taken. */
    turn(dir) {
      if (DIRS[dir]) wanted = dir
    },
    get wanted() {
      return wanted
    },
    start() {
      reset('ready')
      onSound('start')
    },
    nextLevel() {
      if (s.phase !== 'complete') return
      newLevel(s.level + 1)
      onSound('start')
    },
    toMenu() {
      reset()
    },
    update(seconds) {
      accumulator += Math.min(seconds, 0.05)
      while (accumulator >= TICK) {
        accumulator -= TICK
        if (s.phase !== 'over' && s.phase !== 'complete') tick(TICK)
      }
    },
  }
}
