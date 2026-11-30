// Game rules and physics. No DOM or canvas code, so it can run (and be tested) anywhere.
// World units: y grows downwards and `camera` is the top of the view. The field is WORLD_W wide on
// phones and up to MAX_WORLD_W on wide screens; the width stays fixed for the length of a run.

export const WORLD_W = 400
export const MAX_WORLD_W = 720
export const MIN_VIEW_H = 600
export const MAX_VIEW_H = 960 // tall enough to fill long phone screens

export const GRAVITY = 1400
export const JUMP_V = 720 // rises about 185 units
export const SPRING_V = 1150
export const JET_V = 900
export const JET_TIME = 2.4
export const MOVE_SPEED = 340
const MOVE_ACCEL = 2600
const DRAG_SPEED = 620
export const MAX_DRAG = 200

export const PLAT_W = 68
export const PLAT_H = 15
export const PLAYER_H = 44
const FOOT_HALF = 14
export const SPRING_HALF = 12
export const VANISH_FADE = 0.35 // a vanishing platform fades out this quickly after its bounce
export const VANISH_RETURN = 3 // and is back after this long, so a missed jump never strands the player

// Reachability limits between one landable platform and the next one above it.
export const MIN_GAP = 42
export const MAX_GAP = 135 // well below the 185 unit jump
export const MAX_DX = 150 // shortest horizontal distance, counting the screen wrap
export const PATROL = WORLD_W - PLAT_W // how far a moving platform travels, whatever the field width

const STEP = 1 / 120
const MAX_FRAME = 0.05
const CAMERA_LINE = 0.45 // the view scrolls once the character climbs above this part of the screen
const HARDEST_AT = 18000

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const lerp = (a, b, t) => a + (b - a) * t

/** Signed shortest horizontal distance from a to b on the wrapping field. */
export const wrapDx = (a, b, width = WORLD_W) => ((((b - a + width / 2) % width) + width) % width) - width / 2

export const createInput = () => ({ left: false, right: false, touch: 0, drag: 0 })

export function createEngine({ onSound = () => {}, onGameOver = () => {}, rng = Math.random } = {}) {
  const input = createInput()
  let viewH = 700
  let viewW = WORLD_W // width for the next run
  let accumulator = 0
  let s

  const between = (a, b) => a + rng() * (b - a)

  const anyX = () => between(PLAT_W / 2, s.width - PLAT_W / 2)
  const distance = (a, b) => wrapDx(a, b, s.width)

  function platform(type, x, y) {
    return { type, x, y, vx: 0, seed: Math.floor(rng() * 1000), spring: null, jetpack: false, used: 0, dead: false }
  }

  /** Adds the next landable platform above the last one, plus an occasional brown decoy. */
  function addRow() {
    const prev = s.top
    const climbed = s.startY - prev.y
    const d = clamp(climbed / HARDEST_AT, 0, 1)
    const gap = between(lerp(MIN_GAP, 85, d), lerp(72, MAX_GAP, d))
    const y = prev.y - gap

    let type = 'normal'
    const roll = rng()
    const moving = climbed > 900 ? lerp(0.1, 0.34, d) : 0
    const vanishing = climbed > 2500 ? lerp(0.08, 0.2, d) : 0
    if (prev.type !== 'vanish') {
      // A vanishing platform gives only one bounce, so what follows it must hold still.
      if (roll < moving) type = 'moving'
      else if (roll < moving + vanishing) type = 'vanish'
    }

    // From a moving platform anything near its track is reachable; from a still one the jump is limited.
    const fits = (x) =>
      prev.type === 'moving' ? x >= prev.min - PLAT_W / 2 && x <= prev.max + PLAT_W / 2 : Math.abs(distance(prev.x, x)) <= MAX_DX
    let x = anyX()
    for (let i = 0; i < 24 && !fits(x); i++) x = anyX()
    if (!fits(x)) x = prev.x

    const next = platform(type, x, y)
    if (type === 'moving') {
      next.vx = (rng() < 0.5 ? -1 : 1) * between(55, lerp(80, 140, d))
      // A track of fixed length that contains the starting point and stays on the field.
      next.min = clamp(x - between(0, PATROL), PLAT_W / 2, s.width - PLAT_W / 2 - PATROL)
      next.min = Math.min(next.min, x)
      next.max = next.min + PATROL
    }
    if (type === 'normal' && climbed > 400) {
      if (climbed > 1800 && s.startY - y > s.nextJetpack && rng() < 0.2) {
        next.jetpack = true
        s.nextJetpack = s.startY - y + between(3500, 6000)
      } else if (rng() < 0.07) {
        next.spring = { dx: between(-18, 18), t: 0 }
      }
    }
    s.platforms.push(next)
    s.top = next

    // A wider field gets extra green platforms, so it does not feel empty. Each sits within a
    // normal jump of the route platform above it, so landing on one is never a dead end.
    if (rng() < s.width / WORLD_W - 1) {
      const side = rng() < 0.5 ? -1 : 1
      const ex = clamp((x + side * between(PLAT_W + 8, MAX_DX) + s.width) % s.width, PLAT_W / 2, s.width - PLAT_W / 2)
      if (Math.abs(distance(x, ex)) <= MAX_DX) {
        s.platforms.push({ ...platform('normal', ex, y + gap * between(0.1, 0.5)), extra: true })
      }
    }

    // Brown platforms are extras: they never count towards the route upwards.
    if (gap > 54 && climbed > 300 && rng() < lerp(0.16, 0.42, d)) {
      const bx = (x + between(PLAT_W + 20, s.width - PLAT_W - 20)) % s.width
      s.platforms.push(platform('break', clamp(bx, PLAT_W / 2, s.width - PLAT_W / 2), y + gap * between(0.4, 0.6)))
    }
  }

  const fill = () => {
    while (s.top.y > s.camera - 120) addRow()
  }

  function reset(status = 'ready') {
    const startY = viewH - 90
    const first = platform('normal', viewW / 2, startY)
    s = {
      status, // ready | playing | over
      width: viewW,
      camera: 0,
      startY,
      score: 0,
      time: 0,
      nextJetpack: 0,
      platforms: [first],
      top: first,
      pieces: [], // halves of broken platforms
      player: { x: viewW / 2, y: startY, vx: 0, vy: -JUMP_V, facing: 1, squash: 0, jet: 0 },
    }
    accumulator = 0
    Object.assign(input, createInput())
    fill()
  }

  function bounce(p, velocity, sound) {
    p.vy = -velocity
    p.squash = 1
    onSound(sound)
  }

  function movePlayer(dt) {
    const p = s.player
    const dir = clamp((input.right ? 1 : 0) - (input.left ? 1 : 0) + input.touch, -1, 1)
    const target = dir * MOVE_SPEED
    p.vx += clamp(target - p.vx, -MOVE_ACCEL * dt, MOVE_ACCEL * dt)
    let dx = p.vx * dt
    if (input.drag) {
      const part = clamp(input.drag, -DRAG_SPEED * dt, DRAG_SPEED * dt)
      input.drag -= part
      dx += part
      p.facing = Math.sign(part)
    }
    if (dir) p.facing = dir
    p.x = (((p.x + dx) % s.width) + s.width) % s.width
  }

  function land(prevY) {
    const p = s.player
    let hit = null
    for (const f of s.platforms) {
      if (f.dead || f.used) continue
      // The feet (or the spring on top) must cross the surface during this step.
      const onSpring = f.spring && Math.abs(distance(f.x + f.spring.dx, p.x)) < SPRING_HALF + FOOT_HALF * 0.6
      if (prevY > f.y || p.y < f.y) continue
      if (Math.abs(distance(f.x, p.x)) > PLAT_W / 2 + FOOT_HALF * 0.7) continue
      if (!hit || f.y < hit.f.y) hit = { f, onSpring }
    }
    if (!hit) return
    const { f, onSpring } = hit
    if (f.type === 'break') {
      f.dead = true
      s.pieces.push({ x: f.x, y: f.y, vy: 60, t: 0, seed: f.seed })
      onSound('break')
      return
    }
    p.y = f.y
    if (onSpring) {
      f.spring.t = 1
      bounce(p, SPRING_V, 'spring')
    } else {
      bounce(p, JUMP_V, 'jump')
    }
    if (f.type === 'vanish') {
      f.used = 0.001
      onSound('vanish')
    }
  }

  function step(dt) {
    const p = s.player
    s.time += dt
    for (const f of s.platforms) {
      if (f.vx) {
        f.x += f.vx * dt
        if (f.x < f.min || f.x > f.max) {
          f.x = clamp(f.x, f.min, f.max)
          f.vx = -f.vx
        }
      }
      if (f.used) {
        f.used += dt
        if (f.used >= VANISH_RETURN) f.used = 0
      }
      if (f.spring?.t) f.spring.t = Math.max(0, f.spring.t - dt * 2.5)
    }
    for (const piece of s.pieces) {
      piece.t += dt
      piece.vy += GRAVITY * 0.7 * dt
      piece.y += piece.vy * dt
    }

    movePlayer(dt)
    p.squash = Math.max(0, p.squash - dt * 5)
    const prevY = p.y
    if (p.jet > 0) {
      p.jet = Math.max(0, p.jet - dt)
      p.vy = p.jet ? -JET_V : -JUMP_V * 0.7
    } else {
      p.vy += GRAVITY * dt
    }
    p.y += p.vy * dt

    if (p.jet === 0 && p.vy > 0) land(prevY)

    if (s.status === 'playing') {
      for (const f of s.platforms) {
        if (!f.jetpack || f.dead) continue
        if (Math.abs(distance(f.x, p.x)) < 28 && Math.abs(f.y - 18 - (p.y - PLAYER_H / 2)) < 36) {
          f.jetpack = false
          p.jet = JET_TIME
          onSound('jetpack')
        }
      }
      const line = s.camera + viewH * CAMERA_LINE
      const middle = p.y - PLAYER_H / 2
      if (middle < line) s.camera -= line - middle
      s.score = Math.max(s.score, Math.floor(s.startY - p.y))
      fill()
      if (p.y - PLAYER_H > s.camera + viewH) {
        s.status = 'over'
        onSound('over')
        onGameOver(s.score)
        return
      }
    }
    const floor = s.camera + viewH + 40
    s.platforms = s.platforms.filter((f) => !f.dead && f.y < floor)
    s.pieces = s.pieces.filter((piece) => piece.y < floor)
  }

  reset()

  return {
    input,
    get state() {
      return s
    },
    get viewH() {
      return viewH
    },
    get width() {
      return s.width
    },
    /**
     * Changes the visible height, keeping the character at the same place on screen.
     * A new width applies from the next run (at once on the start screen).
     */
    resize(height, width = WORLD_W) {
      const next = clamp(height, MIN_VIEW_H, MAX_VIEW_H)
      const nextW = clamp(width, WORLD_W, MAX_WORLD_W)
      if (next === viewH && nextW === viewW) return
      const previous = viewH
      viewH = next
      viewW = nextW
      if (s.status === 'ready') return reset()
      if (next === previous) return
      const middle = s.player.y - PLAYER_H / 2
      s.camera = middle - ((middle - s.camera) * next) / previous
      fill()
    },
    start() {
      reset('playing')
      onSound('jump')
    },
    toMenu() {
      reset()
    },
    /** Advances the game by `seconds`, in fixed steps so jumps do not depend on the frame rate. */
    update(seconds) {
      if (s.status === 'over') return
      accumulator += Math.min(seconds, MAX_FRAME)
      while (accumulator >= STEP && s.status !== 'over') {
        accumulator -= STEP
        step(STEP)
      }
    },
  }
}
