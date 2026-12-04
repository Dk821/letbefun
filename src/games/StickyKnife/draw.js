// Canvas renderer: background, target, HUD and particle effects. Reads the engine, never changes it.
import { APPLE_ORBIT, EMBED, KNIFE_LENGTH, R, REST, STUD_ORBIT } from './engine.js'
import { STAGES_PER_GROUP } from './levels.js'
import { CHIPS, bake, drawApple, drawAppleSlice, drawDesign, drawKnife, drawStud } from './sprites.js'

export const WORLD_W = 432
export const MIN_WORLD_H = 760
const TAU = Math.PI * 2
const ORANGE = '#f0a43a'
const FONT = '"Nunito", ui-rounded, system-ui, sans-serif'
const MAX_PARTICLES = 90

export function createRenderer(canvas, { calm = false } = {}) {
  const ctx = canvas.getContext('2d', { alpha: false })
  let scale = 1
  let W = WORLD_W
  let H = MIN_WORLD_H
  let cx = W / 2
  let cy = 300
  let sprites = null
  let background = null
  let target = null
  let targetName = ''

  const particles = []
  let debris = [] // flying knives, apples and target pieces
  let popups = []
  let shake = 0
  let flash = 0
  let flashColor = '255,60,60'
  let time = 0

  function paintBackground() {
    background = bake(W, H, 0, 0, scale, (g) => {
      const sky = g.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#05464f')
      sky.addColorStop(0.55, '#06404b')
      sky.addColorStop(1, '#072c3d')
      g.fillStyle = sky
      g.fillRect(0, 0, W, H)
      // Soft vertical streaks, as on the reference.
      for (let i = 0; i < 26; i++) {
        const x = ((i * 97) % 101) / 101 * W
        const w = 4 + ((i * 53) % 22)
        const top = ((i * 31) % 17) / 17 * H * 0.35
        const len = H * (0.35 + ((i * 11) % 13) / 30)
        const streak = g.createLinearGradient(0, top, 0, top + len)
        const tone = i % 2 ? '255,255,255' : '0,0,0'
        streak.addColorStop(0, `rgba(${tone},0)`)
        streak.addColorStop(0.5, `rgba(${tone},${i % 2 ? 0.022 : 0.06})`)
        streak.addColorStop(1, `rgba(${tone},0)`)
        g.fillStyle = streak
        g.fillRect(x, top, w, len)
      }
    })
  }

  function resize(cssWidth, cssHeight, dpr) {
    if (cssWidth <= 0 || cssHeight <= 0) return 1
    const unit = Math.min(cssWidth / WORLD_W, cssHeight / MIN_WORLD_H)
    const next = unit * dpr
    W = cssWidth / unit
    H = cssHeight / unit
    cx = W / 2
    cy = Math.round(H * 0.39)
    canvas.width = Math.round(cssWidth * dpr)
    canvas.height = Math.round(cssHeight * dpr)
    if (next !== scale || !sprites) {
      scale = next
      sprites = {
        knife: bake(28, KNIFE_LENGTH + 4, 14, 2, scale, drawKnife),
        apple: bake(52, 58, 26, 32, scale, drawApple),
        slice: bake(52, 58, 26, 32, scale, drawAppleSlice),
        stud: bake(32, 28, 16, 14, scale, drawStud),
      }
      targetName = ''
    }
    paintBackground()
    return unit
  }

  function ensureTarget(name) {
    if (name === targetName) return
    targetName = name
    target = bake(R * 2 + 4, R * 2 + 4, R + 2, R + 2, scale, (g) => drawDesign(g, name))
  }

  function spark(x, y, colors, count, speed, gravity = 900, size = 6) {
    if (calm) count = Math.ceil(count / 3)
    for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
      const a = Math.random() * TAU
      const v = speed * (0.35 + Math.random() * 0.65)
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.25, life: 0.45 + Math.random() * 0.4, age: 0, size: size * (0.5 + Math.random()), color: colors[i % colors.length], gravity })
    }
  }

  function shatter(engine) {
    const { rot, knives, apples, studs, stage } = engine.state
    spark(cx, cy, CHIPS[stage.design], 46, 520, 900, 9)
    const cuts = 5
    for (let i = 0; i < cuts; i++) {
      const from = (i * TAU) / cuts
      const to = ((i + 1) * TAU) / cuts
      const mid = (from + to) / 2 + rot
      debris.push({ kind: 'wedge', sprite: target, from, to, mid, x: cx, y: cy, rot, vx: Math.cos(mid) * 190, vy: Math.sin(mid) * 190 - 200, spin: (i % 2 ? 1 : -1) * (1.5 + Math.random() * 2) })
    }
    for (const knife of knives) {
      const a = knife.a + rot
      const d = R - EMBED
      debris.push({ kind: 'knife', x: cx + Math.cos(a) * (d + 63), y: cy + Math.sin(a) * (d + 63), rot: a - Math.PI / 2, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300 - 240, spin: (Math.random() - 0.5) * 14 })
    }
    for (const apple of apples) {
      if (apple.taken) continue
      const a = apple.a + rot
      debris.push({ kind: 'apple', x: cx + Math.cos(a) * APPLE_ORBIT, y: cy + Math.sin(a) * APPLE_ORBIT, rot: a + Math.PI / 2, vx: Math.cos(a) * 160, vy: -260, spin: 3 })
    }
    for (const stud of studs) {
      const a = stud + rot
      debris.push({ kind: 'stud', x: cx + Math.cos(a) * STUD_ORBIT, y: cy + Math.sin(a) * STUD_ORBIT, rot: a, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280 - 150, spin: 8 })
    }
    shake = calm ? 0 : 0.8
    flash = 0.35
    flashColor = '255,244,200'
  }

  function handle(engine, name, data) {
    if (!sprites) return
    if (name === 'stage') {
      debris = []
      popups = []
      particles.length = 0
      shake = 0
      flash = 0
    } else if (name === 'stick') {
      ensureTarget(engine.state.stage.design)
      spark(cx, cy + R, CHIPS[engine.state.stage.design], 9, 230)
    } else if (name === 'apple') {
      spark(cx + data.x, cy + data.y, ['#e63b30', '#fbe6a8', '#55b04b'], 18, 300)
      popups.push({ x: cx + data.x, y: cy + data.y, age: 0, text: '+1' })
    } else if (name === 'hit') {
      // The rejected knife bounces off and tumbles away.
      debris.push({ kind: 'knife', x: cx, y: cy + data.d + 63, rot: 0, vx: -data.spin * (120 + Math.random() * 90), vy: 260, spin: -data.spin * 13 })
      spark(cx, cy + data.d + 6, ['#ffffff', '#ffd426', '#ff8a3d'], 22, 420, 600, 5)
      shake = calm ? 0 : 1
      flash = 0.5
      flashColor = '255,60,60'
    } else if (name === 'break') {
      ensureTarget(engine.state.stage.design)
      shatter(engine)
    }
  }

  function update(dt) {
    time += dt
    shake = Math.max(0, shake - dt * 2.6)
    flash = Math.max(0, flash - dt * 1.6)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.age += dt
      p.vy += p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.age >= p.life) {
        particles[i] = particles[particles.length - 1]
        particles.pop()
      }
    }
    for (const d of debris) {
      d.vy += 1200 * dt
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.rot += d.spin * dt
    }
    debris = debris.filter((d) => d.y < H + 200)
    for (const p of popups) p.age += dt
    popups = popups.filter((p) => p.age < 0.8)
  }

  function stamp(sprite, x, y, rotation, ox = 0, oy = 0) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rotation)
    sprite.draw(ctx, ox, oy)
    ctx.restore()
  }

  function drawTarget(engine) {
    const s = engine.state
    if (s.broken) return
    ensureTarget(s.stage.design)
    const y = cy - s.punch * 7
    // Knives first: the wood is painted over the buried part of each blade.
    for (const knife of s.knives) {
      const wobble = calm ? 0 : Math.sin(knife.fresh * 34) * 0.05 * (1 - knife.fresh)
      ctx.save()
      ctx.translate(cx, y)
      ctx.rotate(knife.a + s.rot - Math.PI / 2)
      ctx.translate(0, R) // a fresh knife quivers around the point where it entered
      ctx.rotate(wobble)
      sprites.knife.draw(ctx, 0, -EMBED)
      ctx.restore()
    }
    if (s.flying) sprites.knife.draw(ctx, cx, cy + s.flying.d)

    ctx.fillStyle = 'rgba(0,0,0,.18)'
    ctx.beginPath()
    ctx.arc(cx, y + 7, R, 0, TAU)
    ctx.fill()
    stamp(target, cx, y, s.rot)

    // Fixed lighting along the lower edge, so it does not turn with the wood.
    ctx.fillStyle = 'rgba(190,90,10,.2)'
    ctx.beginPath()
    ctx.arc(cx, y, R - 10, 0.05, Math.PI - 0.05)
    ctx.arc(cx, y - 46, R + 1, Math.PI - 0.57, 0.57, true)
    ctx.fill()
    if (s.punch > 0) {
      ctx.fillStyle = `rgba(255,255,255,${s.punch * 0.22})`
      ctx.beginPath()
      ctx.arc(cx, y, R, 0, TAU)
      ctx.fill()
    }

    for (const stud of s.studs) {
      const a = stud + s.rot
      stamp(sprites.stud, cx + Math.cos(a) * STUD_ORBIT, y + Math.sin(a) * STUD_ORBIT, a)
    }
    for (const apple of s.apples) {
      if (apple.taken) continue
      const a = apple.a + s.rot
      stamp(sprites.apple, cx + Math.cos(a) * APPLE_ORBIT, y + Math.sin(a) * APPLE_ORBIT, a + Math.PI / 2)
    }
  }

  function drawDebris() {
    for (const d of debris) {
      ctx.save()
      ctx.translate(d.x, d.y)
      if (d.kind === 'wedge') {
        // Turn around the middle of the piece rather than the old centre.
        const ox = Math.cos(d.mid) * 66
        const oy = Math.sin(d.mid) * 66
        ctx.translate(ox, oy)
        ctx.rotate(d.rot)
        ctx.translate(-Math.cos((d.from + d.to) / 2) * 66, -Math.sin((d.from + d.to) / 2) * 66)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.arc(0, 0, R + 2, d.from, d.to)
        ctx.closePath()
        ctx.clip()
        d.sprite.draw(ctx)
      } else {
        ctx.rotate(d.rot)
        if (d.kind === 'knife') sprites.knife.draw(ctx, 0, -63)
        else sprites[d.kind].draw(ctx)
      }
      ctx.restore()
    }
  }

  function text(value, x, y, size, color, align = 'center') {
    ctx.font = `800 ${size}px ${FONT}`
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(0,0,0,.25)'
    ctx.fillText(value, x, y + 2.5)
    ctx.fillStyle = color
    ctx.fillText(value, x, y)
  }

  function swords(x, y, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.fillStyle = color
    for (const side of [-1, 1]) {
      ctx.save()
      ctx.rotate((side * Math.PI) / 4)
      ctx.beginPath()
      ctx.moveTo(0, -17)
      ctx.lineTo(3.2, -11)
      ctx.lineTo(3.2, 6)
      ctx.lineTo(-3.2, 6)
      ctx.lineTo(-3.2, -11)
      ctx.fill()
      ctx.fillRect(-8, 6, 16, 3.5)
      ctx.fillRect(-2.2, 9, 4.4, 8)
      ctx.restore()
    }
    ctx.restore()
  }

  function indicator(x, y, used) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(-Math.PI / 4)
    ctx.fillStyle = used ? '#0b0f12' : '#e8eef2'
    ctx.beginPath()
    ctx.moveTo(0, -19)
    ctx.lineTo(4.5, -11)
    ctx.lineTo(4.5, 5)
    ctx.lineTo(-4.5, 5)
    ctx.lineTo(-4.5, -11)
    ctx.fill()
    ctx.fillRect(-7.5, 5.5, 15, 3.5)
    ctx.fillRect(-2.8, 9, 5.6, 10)
    ctx.restore()
  }

  /** The aiming badge in the lower right corner. */
  function badge(x, y, recoil) {
    ctx.save()
    ctx.translate(x, y)
    const s = 1 + recoil * 0.12
    ctx.scale(s, s)
    ctx.strokeStyle = '#05090c'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 27, 0, TAU)
    ctx.stroke()
    ctx.beginPath()
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2
      ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20)
      ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38)
    }
    ctx.stroke()
    ctx.fillStyle = '#3c3f45'
    ctx.beginPath()
    ctx.arc(1, -2, 16, Math.PI * 0.85, Math.PI * 2.15)
    ctx.quadraticCurveTo(14, 18, 1, 19)
    ctx.quadraticCurveTo(-12, 18, -13, 5)
    ctx.fill()
    ctx.fillStyle = '#d93a35'
    ctx.beginPath()
    ctx.ellipse(-6, 0, 7, 5, 0.15, 0, TAU)
    ctx.ellipse(8, 0, 7, 5, -0.15, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#1d2024'
    ctx.beginPath()
    ctx.ellipse(1, 11, 7, 5, 0, 0, TAU)
    ctx.fill()
    ctx.restore()
  }

  function drawHud(engine, apples) {
    const s = engine.state
    const { number, boss, knives } = s.stage
    text(String(s.score), 24, 34, 34, ORANGE, 'left')

    const current = ((number - 1) % STAGES_PER_GROUP) + 1
    for (let i = 0; i < STAGES_PER_GROUP - 1; i++) {
      ctx.fillStyle = i < current ? ORANGE : '#f4f7f8'
      ctx.beginPath()
      ctx.arc(cx - 69 + i * 31.5, 25, 7.5, 0, TAU)
      ctx.fill()
    }
    swords(cx + 62, 24, boss ? ORANGE : '#f4f7f8')
    text(`STAGE ${number}`, cx, 70, 40, '#ffffff')
    if (boss) text('BOSS FIGHT', cx, 105, 17, ORANGE)

    ctx.save()
    ctx.translate(W - 32, 34)
    ctx.scale(0.8, 0.8)
    sprites.slice.draw(ctx)
    ctx.restore()
    text(String(apples), W - 55, 35, 30, ORANGE, 'right')

    const gap = Math.min(30, 340 / knives)
    const used = knives - s.remaining
    for (let i = 0; i < knives; i++) indicator(28, H - 30 - (knives - 1 - i) * gap, i < used)

    badge(W - 48, H - 56, s.punch)
  }

  function render(engine, { apples = 0 } = {}) {
    if (!sprites) return
    const s = engine.state
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    background.draw(ctx)

    ctx.save()
    if (shake > 0) ctx.translate(Math.sin(time * 90) * 7 * shake, Math.cos(time * 77) * 5 * shake)
    drawTarget(engine)
    if (s.phase !== 'idle' && s.phase !== 'complete' && s.remaining > 0 && s.phase !== 'failing' && s.phase !== 'over') {
      const slide = (1 - s.ready) ** 2
      ctx.globalAlpha = Math.min(1, s.ready * 1.6)
      sprites.knife.draw(ctx, cx, cy + REST + slide * 70)
      ctx.globalAlpha = 1
    }
    drawDebris()
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life)
      ctx.fillStyle = p.color
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size)
    }
    ctx.globalAlpha = 1
    for (const p of popups) {
      ctx.globalAlpha = 1 - p.age / 0.8
      text(p.text, p.x, p.y - p.age * 60, 28, '#ffe066')
    }
    ctx.globalAlpha = 1
    ctx.restore()

    if (s.phase !== 'idle') drawHud(engine, apples)
    if (flash > 0) {
      ctx.fillStyle = `rgba(${flashColor},${flash * 0.6})`
      ctx.fillRect(0, 0, W, H)
    }
  }

  return { canvas, resize, render, update, handle }
}
