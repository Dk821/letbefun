// Game rules and physics. No DOM, no React: everything is measured from the centre of the target.
import { STAGE_COUNT, getStage } from './levels.js'

export const R = 122 // radius of the wooden target
export const KNIFE_LENGTH = 126
export const EMBED = 50 // how deep a blade sinks into the wood
export const REST = 318 // distance from the target centre to the tip of the waiting knife
export const FLIGHT_SPEED = 2800
export const KNIFE_HIT_R = 8
export const APPLE_ORBIT = R + 19
export const APPLE_HIT_R = 17
export const STUD_ORBIT = R + 8
export const STUD_HIT_R = 9
export const APPLE_POINTS = 2

// Collision circles, as distances from the tip along the blade and handle.
const BODY = [4, 18, 32, 44, 58, 72, 86, 100, 114]
// The part of a stuck knife that sticks out of the wood, as distances from the centre.
const EXPOSED = [R + 8, R + 22, R + 36, R + 50, R + 64]

const STEP = 1 / 480 // fixed physics step: a flying knife moves under 5 units per step
const COOLDOWN = 0.11
const BUFFER = 0.18 // an early tap is remembered this long
const BOTTOM = Math.PI / 2 // knives always arrive from below
const CLEAR_DELAY = 0.18
const CLEAR_TIME = 1.2
const FAIL_TIME = 1.15

export const circlesOverlap = (x1, y1, r1, x2, y2, r2) => {
  const dx = x1 - x2
  const dy = y1 - y2
  const sum = r1 + r2
  return dx * dx + dy * dy < sum * sum
}

/** Does a knife whose tip is `d` below the centre touch a circle at world angle `a`, `orbit` from the centre? */
function bodyTouches(d, a, orbit, radius) {
  const x = Math.cos(a) * orbit
  const y = Math.sin(a) * orbit
  for (const offset of BODY) {
    if (circlesOverlap(0, d + offset, KNIFE_HIT_R, x, y, radius)) return true
  }
  return false
}

export function createEngine({ onEvent = () => {}, random = Math.random } = {}) {
  const state = {
    phase: 'idle', // idle | playing | clearing | complete | failing | over
    stage: getStage(1),
    score: 0,
    stageScore: 0, // score when the stage began, restored by "continue"
    rot: 0,
    vel: 0,
    knives: [], // { a: angle on the target, fresh: seconds since it stuck }
    studs: [],
    apples: [], // { a, taken }
    remaining: 0,
    flying: null, // { d: distance of the tip below the centre }
    ready: 1, // 0..1, the next knife sliding into place
    cooldown: 0,
    buffered: 0,
    timer: 0,
    broken: false,
    punch: 0,
  }
  const motion = { target: 0, accel: 4, left: 0, time: 0, dir: 1, moving: true }
  let carry = 0

  const emit = (name, data) => onEvent(name, data)
  const between = (lo, hi) => lo + random() * (hi - lo)

  function setPhase(phase) {
    state.phase = phase
    emit('phase', phase)
  }

  function load(number) {
    const stage = getStage(number)
    Object.assign(state, {
      stage,
      rot: 0,
      knives: stage.preset.map((a) => ({ a, fresh: 1 })),
      studs: [...stage.studs],
      apples: stage.apples.map((a) => ({ a, taken: false })),
      remaining: stage.knives,
      flying: null,
      ready: 1,
      cooldown: 0,
      buffered: 0,
      timer: 0,
      broken: false,
      punch: 0,
    })
    motion.dir = random() < 0.5 ? -1 : 1
    Object.assign(motion, { target: motion.dir * stage.speed, accel: 4, left: between(1.6, 3), time: 0, moving: true })
    state.vel = motion.target
    carry = 0
    emit('stage', stage)
  }

  /** Picks the next target speed according to the stage's motion pattern. */
  function steer(dt) {
    const { speed, motion: kind } = state.stage
    motion.time += dt
    motion.left -= dt
    if (kind === 'swing') {
      // Rocks back and forth but keeps drifting, so every part of the rim comes round.
      motion.target = motion.dir * speed * (0.4 + 1.1 * Math.sin(motion.time * 1.9))
      motion.accel = 14
    } else if (kind === 'pulse') {
      motion.target = motion.dir * speed * (1 + 0.65 * Math.sin(motion.time * 2.3))
      motion.accel = 10
    } else if (motion.left <= 0) {
      if (kind === 'reverse') {
        motion.dir *= -1
        motion.target = motion.dir * speed * between(0.85, 1.15)
        motion.accel = 6
        motion.left = between(1.5, 3.4)
      } else if (kind === 'stopgo') {
        motion.moving = !motion.moving
        if (motion.moving && random() < 0.5) motion.dir *= -1
        motion.target = motion.moving ? motion.dir * speed * 1.25 : 0
        motion.accel = 8
        motion.left = motion.moving ? between(1.1, 2.4) : between(0.35, 0.7)
      } else if (kind === 'chaos') {
        if (random() < 0.55) motion.dir *= -1
        motion.target = motion.dir * speed * between(0.35, 1.5)
        motion.accel = between(5, 11)
        motion.left = between(0.7, 1.9)
      } else {
        motion.left = 10
      }
    }
    const diff = motion.target - state.vel
    const max = motion.accel * dt
    state.vel += Math.max(-max, Math.min(max, diff))
  }

  function launch() {
    state.flying = { d: REST }
    state.remaining -= 1
    state.cooldown = COOLDOWN
    state.buffered = 0
    state.ready = 0
    emit('throw')
  }

  function collectApples(d) {
    for (const apple of state.apples) {
      if (apple.taken) continue
      const a = apple.a + state.rot
      if (!bodyTouches(d, a, APPLE_ORBIT, APPLE_HIT_R)) continue
      apple.taken = true
      state.score += APPLE_POINTS
      emit('apple', { x: Math.cos(a) * APPLE_ORBIT, y: Math.sin(a) * APPLE_ORBIT })
    }
  }

  /** What a knife at distance `d` runs into, if anything. */
  function obstacleAt(d) {
    for (const knife of state.knives) {
      const a = knife.a + state.rot
      for (const orbit of EXPOSED) {
        if (bodyTouches(d, a, orbit, KNIFE_HIT_R)) return 'knife'
      }
    }
    for (const stud of state.studs) {
      if (bodyTouches(d, stud + state.rot, STUD_ORBIT, STUD_HIT_R)) return 'stud'
    }
    return null
  }

  function fail(d, kind) {
    state.flying = null
    state.timer = 0
    state.buffered = 0
    emit('hit', { d, kind, spin: Math.sign(state.vel) || 1 })
    setPhase('failing')
  }

  function fly(dt) {
    const knife = state.flying
    knife.d = Math.max(R, knife.d - FLIGHT_SPEED * dt)
    const arrived = knife.d <= R
    // On arrival the blade is tested where it will come to rest, inside the wood.
    const d = arrived ? R - EMBED : knife.d
    const obstacle = obstacleAt(knife.d) || (arrived ? obstacleAt(d) : null)
    collectApples(knife.d)
    if (obstacle) {
      fail(knife.d, obstacle)
      return
    }
    if (!arrived) return
    collectApples(d)
    state.flying = null
    state.knives.push({ a: BOTTOM - state.rot, fresh: 0 })
    state.score += 1
    state.punch = 1
    emit('stick')
    if (state.remaining === 0) {
      state.timer = 0
      state.buffered = 0
      setPhase('clearing')
    }
  }

  function step(dt) {
    const { phase } = state
    if (phase === 'idle') {
      state.rot += 0.8 * dt
      return
    }
    if (phase === 'playing') {
      steer(dt)
      state.rot += state.vel * dt
      state.cooldown = Math.max(0, state.cooldown - dt)
      if (state.flying) fly(dt)
      if (state.phase === 'playing' && state.buffered > 0) {
        state.buffered -= dt
        if (!state.flying && state.cooldown === 0 && state.remaining > 0) launch()
      }
    } else if (phase === 'clearing') {
      state.timer += dt
      if (!state.broken) {
        state.rot += state.vel * dt
        if (state.timer >= CLEAR_DELAY) {
          state.broken = true
          emit('break')
        }
      }
      if (state.timer >= CLEAR_TIME) setPhase('complete')
    } else if (phase === 'failing') {
      state.timer += dt
      state.vel *= 1 - Math.min(1, dt * 4)
      state.rot += state.vel * dt
      if (state.timer >= FAIL_TIME) setPhase('over')
    }
  }

  function begin(number, score) {
    state.score = score
    state.stageScore = score
    load(number)
    setPhase('playing')
  }

  load(2) // the menu shows the classic target behind it

  return {
    state,
    update(seconds) {
      carry = Math.min(carry + seconds, 0.1) // never fast-forward after a stall
      while (carry >= STEP) {
        carry -= STEP
        step(STEP)
      }
      state.punch = Math.max(0, state.punch - seconds * 9)
      state.ready = Math.min(1, state.ready + seconds * 11)
      for (const knife of state.knives) knife.fresh = Math.min(1, knife.fresh + seconds * 3)
    },
    throwKnife() {
      if (state.phase !== 'playing' || state.remaining <= 0) return false
      if (state.flying || state.cooldown > 0) state.buffered = BUFFER
      else launch()
      return true
    },
    /** Starts a new run at the given stage with an empty score. */
    start(number = 1) {
      begin(number, 0)
    },
    nextStage() {
      if (state.phase !== 'complete' || state.stage.number >= STAGE_COUNT) return false
      begin(state.stage.number + 1, state.score)
      return true
    },
    /** Replays the failed stage and keeps the score earned before it. */
    continueStage() {
      if (state.phase !== 'over') return false
      begin(state.stage.number, state.stageScore)
      return true
    },
    toMenu() {
      state.score = 0
      state.phase = 'idle'
      load(2)
      setPhase('idle')
    },
  }
}
