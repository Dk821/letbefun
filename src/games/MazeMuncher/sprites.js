// Original pixel-art cast, built from small bitmaps: a robot muncher and four beetle bugs.
export const COLORS = {
  red: '#ff3b3b',
  pink: '#ff8ad8',
  cyan: '#35e6ff',
  orange: '#ff9f1c',
  scared: '#2f45ff',
  flash: '#f4f4ff',
}
const YELLOW = '#ffe22e'
const DARK = '#10102a'
const WHITE = '#ffffff'

export const SPRITE = 14

/** Draws a bitmap whose characters name colours in `palette`. */
function bitmap(ctx, rows, palette, ox = 0, oy = 0) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row[x]]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(ox + x, oy + y, 1, 1)
    }
  })
}

// The muncher: a boxy robot with an antenna and a hinged jaw.
const HEAD = [
  '......rr......',
  '......ss......',
  '..yyyyyyyyyy..',
  '.yyyyyyyyyyyy.',
  '.yywwyyyywwyy.',
  '.yywkyyyywkyy.',
  '.yyyyyyyyyyyy.',
]
const JAWS = [
  // closed, half open, wide open
  ['.yyyyyyyyyyyy.', '.ykkkkkkkkkky.', '.yyyyyyyyyyyy.', '..yyyyyyyyyy..'],
  ['.ywkwkwkwkwky.', '.ykkkkkkkkkky.', '.ykwkwkwkwkwy.', '..yyyyyyyyyy..'],
  ['.ywkwkwkwkwky.', '.ykkkkkkkkkky.', '.ykkkkmmkkkky.', '.ykkkmmmmkkky.', '.ykwkwkwkwkwy.', '..yyyyyyyyyy..'],
]
const HERO_PALETTE = { y: YELLOW, w: WHITE, k: DARK, r: '#ff4d6d', s: '#9aa0c8', m: '#ff4d6d' }

/** `jaw` is 0 to 2; the pupils follow the direction of travel. */
export function drawHero(ctx, jaw, dir) {
  bitmap(ctx, HEAD, { ...HERO_PALETTE, k: YELLOW, w: WHITE })
  const px = dir === 'left' ? 0 : 1
  const py = dir === 'down' ? 1 : 0
  ctx.fillStyle = WHITE
  ctx.fillRect(3, 4, 2, 2)
  ctx.fillRect(9, 4, 2, 2)
  ctx.fillStyle = DARK
  ctx.fillRect(3 + px, 4 + py, 1, 1)
  ctx.fillRect(9 + px, 4 + py, 1, 1)
  bitmap(ctx, JAWS[jaw], HERO_PALETTE, 0, jaw === 2 ? 7 : 8)
}

// Beetle bodies: a shell with a centre seam, side legs and a different pair of feelers each.
const FEELERS = {
  red: ['..h........h..', '...h......h...'],
  pink: ['.hh........hh.', '...h......h...'],
  cyan: ['....h....h....', '....h....h....'],
  orange: ['..............', '..hh......hh..'],
}
const SHELL = [
  '....cccccc....',
  '..cccccccccc..',
  '.cccccccccccc.',
  '.cccccccccccc.',
  'cccccccccccccc',
  '.cccccddccccc.',
  'cccccddddccccc',
  '.cccccddccccc.',
  'ccccccddcccccc',
  '..cccccccccc..',
]
const LEGS = [
  ['.ll..l..l..ll.', 'l....l..l....l'],
  ['..ll.l..l.ll..', '..l..l..l..l..'],
]
// Eyebrows give each bug its own expression: angry, sly, curious, sleepy.
const BROWS = {
  red: [[2, 2], [3, 2], [4, 3], [11, 2], [10, 2], [9, 3]],
  pink: [[2, 2], [3, 2], [4, 2], [9, 3], [10, 2], [11, 2]],
  cyan: [[2, 2], [3, 1], [4, 1], [9, 1], [10, 1], [11, 2]],
  orange: [[2, 3], [3, 3], [4, 3], [9, 3], [10, 3], [11, 3]],
}

function eyes(ctx, dir) {
  const dx = dir === 'left' ? -1 : dir === 'right' ? 1 : 0
  const dy = dir === 'up' ? -1 : dir === 'down' ? 1 : 0
  for (const x of [2, 8]) {
    ctx.fillStyle = WHITE
    ctx.fillRect(x + 1, 3, 2, 5)
    ctx.fillRect(x, 4, 4, 3)
    ctx.fillStyle = DARK
    ctx.fillRect(x + 1 + dx, 4 + (dy > 0 ? 1 : 0) + (dy < 0 ? -1 : 0), 2, 2)
  }
}

/** `look` is 'normal', 'scared', 'flash' or 'eyes' (just the eyes, on the way home). */
export function drawBug(ctx, id, dir, frame, look = 'normal') {
  if (look === 'eyes') return eyes(ctx, dir)
  const scared = look !== 'normal'
  const color = look === 'scared' ? COLORS.scared : look === 'flash' ? COLORS.flash : COLORS[id]
  const trim = look === 'flash' ? '#ff2d55' : '#ffffff'
  const palette = { c: color, d: 'rgba(0,0,0,0.28)', h: color, l: color }
  bitmap(ctx, FEELERS[id], palette)
  ctx.fillStyle = color
  bitmap(ctx, SHELL, palette, 0, 2)
  bitmap(ctx, LEGS[frame], palette, 0, 12)
  if (!scared) {
    eyes(ctx, dir)
    ctx.fillStyle = DARK
    for (const [x, y] of BROWS[id]) ctx.fillRect(x, y, 1, 1)
    return undefined
  }
  ctx.fillStyle = trim
  ctx.fillRect(3, 5, 2, 2)
  ctx.fillRect(9, 5, 2, 2)
  for (let x = 2; x < 12; x++) ctx.fillRect(x, x % 4 < 2 ? 9 : 10, 1, 1)
  return undefined
}
