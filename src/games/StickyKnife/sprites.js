// Hand-drawn vector art for the knife, apple, stud and every target design.
import { KNIFE_LENGTH, R } from './engine.js'

const TAU = Math.PI * 2

function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

function fill(g, color, path) {
  g.fillStyle = color
  g.beginPath()
  path(g)
  g.fill()
}

const disc = (g, color, x, y, r) => fill(g, color, () => g.arc(x, y, r, 0, TAU))

function arc(g, color, radius, width, from, to) {
  g.strokeStyle = color
  g.lineWidth = width
  g.lineCap = 'round'
  g.beginPath()
  g.arc(0, 0, radius, from, to)
  g.stroke()
}

/** Knife pointing up, tip at (0, 0). */
export function drawKnife(g) {
  fill(g, '#eef3f6', () => {
    g.moveTo(0, 0)
    g.bezierCurveTo(8, 8, 10.5, 18, 10.5, 30)
    g.lineTo(9.5, 74)
    g.lineTo(0, 74)
    g.closePath()
  })
  fill(g, '#bcc9d2', () => {
    g.moveTo(0, 0)
    g.bezierCurveTo(-6, 7, -9.5, 18, -9.5, 32)
    g.lineTo(-9.5, 74)
    g.lineTo(0, 74)
    g.closePath()
  })
  g.fillStyle = '#ffffff'
  roundRect(g, -11, 73, 22, 7, 3)
  g.fill()
  g.fillStyle = '#c8732f'
  roundRect(g, -8, 79, 16, 40, 3)
  g.fill()
  g.fillStyle = '#8f4a1f'
  for (const y of [86, 96, 106]) g.fillRect(-8, y, 16, 4.5)
  g.fillStyle = 'rgba(255,255,255,.18)'
  g.fillRect(-6, 80, 3, 38)
  g.fillStyle = '#eef3f6'
  roundRect(g, -7, 118, 14, KNIFE_LENGTH - 118, 4)
  g.fill()
}

/** Apple centred on (0, 0), about 44 wide, stem pointing up. */
export function drawApple(g) {
  fill(g, '#e63b30', () => {
    g.moveTo(0, -11)
    g.bezierCurveTo(8, -19, 23, -13, 22, 2)
    g.bezierCurveTo(21, 15, 11, 24, 4, 20)
    g.quadraticCurveTo(0, 18, -4, 20)
    g.bezierCurveTo(-11, 24, -21, 15, -22, 2)
    g.bezierCurveTo(-23, -13, -8, -19, 0, -11)
  })
  fill(g, '#c32a2c', () => {
    g.moveTo(22, 2)
    g.bezierCurveTo(21, 15, 11, 24, 4, 20)
    g.quadraticCurveTo(0, 18, -4, 20)
    g.bezierCurveTo(-11, 24, -18, 18, -20, 11)
    g.bezierCurveTo(-4, 20, 17, 15, 22, 2)
  })
  fill(g, 'rgba(255,255,255,.55)', () => g.ellipse(-12, -4, 3.5, 6, 0.6, 0, TAU))
  g.strokeStyle = '#6b4226'
  g.lineWidth = 3
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(0, -10)
  g.quadraticCurveTo(0, -18, 4, -22)
  g.stroke()
  fill(g, '#55b04b', () => {
    g.moveTo(2, -18)
    g.quadraticCurveTo(10, -30, 22, -23)
    g.quadraticCurveTo(14, -12, 2, -18)
  })
}

/** Sliced apple used by the counter in the corner. */
export function drawAppleSlice(g) {
  drawApple(g)
  fill(g, '#fbe6a8', () => g.ellipse(0, 3, 15, 14, 0, 0, TAU))
  disc(g, '#7a4a2a', -4, 3, 2)
  disc(g, '#7a4a2a', 4, 3, 2)
}

/** Iron stud pointing along +x, centred on its collision circle. */
export function drawStud(g) {
  fill(g, '#9aa7b2', () => {
    g.moveTo(-10, -10)
    g.lineTo(13, 0)
    g.lineTo(-10, 10)
    g.closePath()
  })
  fill(g, '#6b7883', () => {
    g.moveTo(-10, 10)
    g.lineTo(13, 0)
    g.lineTo(-10, 0)
    g.closePath()
  })
  g.fillStyle = '#43505b'
  roundRect(g, -14, -12, 7, 24, 3)
  g.fill()
}

function rim(g, outer, inner) {
  disc(g, outer, 0, 0, R)
  disc(g, inner, 0, 0, R - 10)
}

const DESIGNS = {
  // The reference target: pale yellow wood with a maze of broken rings.
  maze(g) {
    rim(g, '#b9783f', '#fbe265')
    const c = '#f1c443'
    const rings = [
      [93, [[0.1, 1.25], [1.6, 2.9], [3.25, 3.9], [4.25, 5.95]]],
      [73, [[-0.7, 0.55], [0.95, 2.2], [2.6, 4.5], [4.9, 5.2]]],
      [52, [[0.4, 1.9], [2.35, 3.35], [3.75, 6.0]]],
      [31, [[-1.2, 1.1], [1.55, 4.65]]],
    ]
    for (const [r, parts] of rings) for (const [a, b] of parts) arc(g, c, r, 9, a, b)
    disc(g, c, 0, 0, 14)
    disc(g, '#fbe265', 0, 0, 6)
    for (const [a, r] of [[0.1, 102], [2.9, 83], [4.25, 83], [0.95, 62], [3.75, 62], [1.55, 21]]) {
      g.save()
      g.rotate(a)
      g.fillStyle = c
      g.fillRect(r - 12, -4, 22, 8)
      g.restore()
    }
  },
  rings(g) {
    rim(g, '#a96a37', '#f6cf7a')
    for (const [r, w] of [[96, 7], [80, 4], [63, 8], [44, 4], [27, 7]]) arc(g, '#dca753', r, w, 0, TAU)
    disc(g, '#b9783f', 0, 0, 10)
    g.strokeStyle = '#c68d45'
    g.lineWidth = 3
    for (const a of [0.4, 2.7, 4.6]) {
      g.beginPath()
      g.moveTo(Math.cos(a) * 20, Math.sin(a) * 20)
      g.lineTo(Math.cos(a + 0.07) * 106, Math.sin(a + 0.07) * 106)
      g.stroke()
    }
  },
  spiral(g) {
    rim(g, '#8d5a34', '#efd9a4')
    g.strokeStyle = '#cfa462'
    g.lineWidth = 8
    g.lineCap = 'round'
    g.beginPath()
    for (let t = 0.6; t < TAU * 4.4; t += 0.15) g.lineTo(Math.cos(t) * t * 3.6, Math.sin(t) * t * 3.6)
    g.stroke()
    disc(g, '#8d5a34', 0, 0, 9)
  },
  citrus(g) {
    rim(g, '#f29b25', '#fff1c4')
    for (let i = 0; i < 10; i++) {
      fill(g, i % 2 ? '#ffb532' : '#ffc342', () => {
        g.moveTo(Math.cos((i * TAU) / 10 + 0.31) * 16, Math.sin((i * TAU) / 10 + 0.31) * 16)
        g.arc(0, 0, 101, (i * TAU) / 10 + 0.05, ((i + 1) * TAU) / 10 - 0.05)
      })
    }
    disc(g, '#fff1c4', 0, 0, 13)
  },
  spokes(g) {
    rim(g, '#7d4c2b', '#e5b66d')
    g.fillStyle = '#c4904c'
    for (let i = 0; i < 4; i++) {
      g.rotate(Math.PI / 4)
      g.fillRect(-106, -6, 212, 12)
    }
    arc(g, '#7d4c2b', 62, 10, 0, TAU)
    disc(g, '#7d4c2b', 0, 0, 24)
    disc(g, '#f4cf8a', 0, 0, 10)
    for (let i = 0; i < 12; i++) disc(g, '#f4cf8a', Math.cos((i * TAU) / 12) * 62, Math.sin((i * TAU) / 12) * 62, 3)
  },
  melon(g) {
    disc(g, '#2f8f45', 0, 0, R)
    disc(g, '#d9f2b4', 0, 0, R - 11)
    disc(g, '#f2525c', 0, 0, R - 19)
    for (const [n, r] of [[5, 34], [11, 72]]) {
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n + r
        fill(g, '#3a1d22', () => g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 8, 4.5, a, 0, TAU))
      }
    }
  },
  donut(g) {
    disc(g, '#d99a4e', 0, 0, R)
    fill(g, '#f27ab0', () => {
      for (let i = 0; i <= 72; i++) {
        const a = (i * TAU) / 72
        const r = 105 + Math.sin(a * 11) * 6
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
    })
    const colors = ['#fff', '#6ad4e8', '#ffe066', '#8b6bff']
    for (let i = 0; i < 38; i++) {
      const a = i * 2.4
      const r = 42 + ((i * 29) % 56)
      g.save()
      g.translate(Math.cos(a) * r, Math.sin(a) * r)
      g.rotate(i * 1.7)
      g.fillStyle = colors[i % 4]
      roundRect(g, -6, -2.5, 12, 5, 2.5)
      g.fill()
      g.restore()
    }
    disc(g, '#d99a4e', 0, 0, 30)
    disc(g, '#8a5a2c', 0, 0, 20)
  },
  cheese(g) {
    rim(g, '#e29b1f', '#ffd24a')
    for (const [x, y, r] of [[-48, -36, 19], [36, -58, 12], [52, 18, 23], [-18, 52, 15], [-66, 30, 9], [8, -8, 11], [30, 72, 8], [-6, -78, 7]]) {
      disc(g, '#c98a14', x, y, r)
      disc(g, '#eeb02c', x + 2, y + 3, r - 3)
    }
  },
  vinyl(g) {
    disc(g, '#3d4757', 0, 0, R)
    disc(g, '#15181f', 0, 0, R - 5)
    for (let r = 52; r < 112; r += 9) arc(g, '#2b313d', r, 2, 0, TAU)
    arc(g, 'rgba(255,255,255,.14)', 84, 30, -0.5, 0.2)
    arc(g, 'rgba(255,255,255,.14)', 84, 30, 2.6, 3.3)
    disc(g, '#f0a43a', 0, 0, 40)
    disc(g, '#e63b30', 0, -20, 8)
    g.fillStyle = '#15181f'
    g.fillRect(-22, 12, 44, 5)
    disc(g, '#f6f5fb', 0, 0, 5)
  },
  shield(g) {
    disc(g, '#c7ced6', 0, 0, R)
    disc(g, '#b8332f', 0, 0, R - 13)
    disc(g, '#e9edf1', 0, 0, 78)
    disc(g, '#b8332f', 0, 0, 56)
    disc(g, '#2f5fb3', 0, 0, 37)
    fill(g, '#fff', () => {
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 - Math.PI / 2
        const r = i % 2 ? 13 : 32
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
    })
    for (let i = 0; i < 8; i++) disc(g, '#7b8794', Math.cos((i * TAU) / 8) * 115.5, Math.sin((i * TAU) / 8) * 115.5, 4)
  },
  moon(g) {
    disc(g, '#8d93a8', 0, 0, R)
    disc(g, '#cfd3e0', 0, 0, R - 8)
    for (const [x, y, r] of [[-44, -42, 25], [46, -24, 17], [12, 54, 30], [-62, 30, 13], [66, 44, 10], [6, -76, 12], [-4, -2, 9]]) {
      disc(g, '#9ba1b5', x, y, r)
      disc(g, '#b5bacb', x + 2.5, y + 3, r - 4)
    }
  },
}

/** Colours of the wood chips thrown up by each design. */
export const CHIPS = {
  maze: ['#fbe265', '#f1c443', '#b9783f'],
  rings: ['#f6cf7a', '#dca753', '#a96a37'],
  spiral: ['#efd9a4', '#cfa462', '#8d5a34'],
  citrus: ['#ffc342', '#fff1c4', '#f29b25'],
  spokes: ['#e5b66d', '#c4904c', '#7d4c2b'],
  melon: ['#f2525c', '#2f8f45', '#d9f2b4'],
  donut: ['#f27ab0', '#d99a4e', '#6ad4e8'],
  cheese: ['#ffd24a', '#e29b1f', '#c98a14'],
  vinyl: ['#3d4757', '#f0a43a', '#15181f'],
  shield: ['#c7ced6', '#b8332f', '#2f5fb3'],
  moon: ['#cfd3e0', '#9ba1b5', '#8d93a8'],
}

export const drawDesign = (g, name) => {
  g.save()
  ;(DESIGNS[name] || DESIGNS.maze)(g)
  g.restore()
}

/** Renders a drawing once into an off-screen canvas, ready to be stamped every frame. */
export function bake(width, height, originX, originY, scale, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(width * scale)
  canvas.height = Math.ceil(height * scale)
  const g = canvas.getContext('2d')
  g.scale(scale, scale)
  g.translate(originX, originY)
  paint(g)
  return {
    canvas,
    draw: (ctx, x = 0, y = 0) => ctx.drawImage(canvas, x - originX, y - originY, width, height),
  }
}
