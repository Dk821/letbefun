// The 30 stages. Every fifth stage is a boss with its own target design.
export const STAGES_PER_GROUP = 5
const DEG = Math.PI / 180

// [knives to throw, knives already stuck, iron studs, apples, speed (rad/s), motion, design]
const TABLE = [
  [6, 0, 0, 2, 1.5, 'steady', 'maze'],
  [7, 2, 0, 2, 1.65, 'steady', 'maze'],
  [7, 2, 0, 2, 1.8, 'reverse', 'rings'],
  [8, 2, 0, 3, 1.9, 'pulse', 'rings'],
  [8, 3, 0, 4, 2.0, 'reverse', 'melon'],

  [7, 3, 0, 2, 2.0, 'steady', 'spiral'],
  [8, 3, 0, 2, 2.0, 'pulse', 'spiral'],
  [8, 3, 0, 3, 2.15, 'reverse', 'citrus'],
  [9, 3, 0, 2, 2.1, 'stopgo', 'citrus'],
  [9, 3, 1, 4, 2.2, 'reverse', 'donut'],

  [8, 3, 1, 2, 2.2, 'steady', 'spokes'],
  [8, 4, 1, 2, 2.25, 'swing', 'spokes'],
  [9, 3, 1, 3, 2.3, 'reverse', 'maze'],
  [9, 3, 2, 2, 2.3, 'pulse', 'rings'],
  [10, 3, 2, 4, 2.4, 'chaos', 'cheese'],

  [9, 4, 1, 2, 2.4, 'stopgo', 'spiral'],
  [9, 4, 2, 2, 2.5, 'reverse', 'citrus'],
  [10, 3, 2, 3, 2.5, 'swing', 'spokes'],
  [10, 4, 2, 2, 2.55, 'chaos', 'maze'],
  [10, 4, 2, 4, 2.65, 'swing', 'vinyl'],

  [9, 5, 2, 2, 2.6, 'reverse', 'rings'],
  [10, 4, 3, 2, 2.65, 'pulse', 'spiral'],
  [10, 5, 2, 3, 2.7, 'stopgo', 'citrus'],
  [11, 4, 3, 2, 2.75, 'chaos', 'spokes'],
  [11, 4, 3, 4, 2.8, 'chaos', 'shield'],

  [10, 5, 3, 2, 2.85, 'swing', 'maze'],
  [11, 5, 3, 2, 2.9, 'reverse', 'rings'],
  [11, 5, 3, 3, 2.95, 'stopgo', 'spiral'],
  [12, 5, 3, 2, 3.0, 'chaos', 'citrus'],
  [12, 5, 4, 5, 3.1, 'chaos', 'moon'],
]

export const STAGE_COUNT = TABLE.length

/** Small seeded generator, so a stage always has the same layout. */
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const angleGap = (a, b) => {
  const d = Math.abs(a - b) % (Math.PI * 2)
  return d > Math.PI ? Math.PI * 2 - d : d
}

/** Picks an angle that keeps every [angle, gap in degrees] pair apart. */
function freeAngle(random, taken) {
  let best = 0
  let bestRoom = -Infinity
  for (let i = 0; i < 60; i++) {
    const a = random() * Math.PI * 2
    const room = Math.min(Math.PI, ...taken.map(([b, gap]) => angleGap(a, b) - gap * DEG))
    if (room >= 0) return a
    if (room > bestRoom) {
      best = a
      bestRoom = room
    }
  }
  return best
}

export function getStage(number) {
  const index = Math.min(Math.max(1, Math.floor(number) || 1), STAGE_COUNT)
  const [knives, preset, studs, appleCount, speed, motion, design] = TABLE[index - 1]
  const random = seeded(index * 7919 + 13)
  const taken = []
  const place = (gap) => {
    const a = freeAngle(random, taken.map((b) => [b, gap]))
    taken.push(a)
    return a
  }

  // Stage 2 reproduces the classic opening picture: two knives low on the sides, two apples on the left.
  if (index === 2) {
    return {
      number: index, knives, speed, motion, design, boss: false,
      preset: [137 * DEG, 36 * DEG],
      studs: [],
      apples: [215 * DEG, 160 * DEG],
    }
  }

  const presetAngles = Array.from({ length: preset }, () => place(30))
  const studAngles = Array.from({ length: studs }, () => place(30))
  const apples = []
  // From stage 8 on, one apple sits right beside an obstacle and needs a precise throw.
  if (index >= 8 && presetAngles.length) {
    const tight = index >= 18 ? 14 : 16
    const a = presetAngles[Math.floor(random() * presetAngles.length)] + tight * DEG * (random() < 0.5 ? -1 : 1)
    apples.push(a)
    taken.push(a)
  }
  while (apples.length < appleCount) apples.push(place(18))

  return { number: index, knives, speed, motion, design, boss: index % STAGES_PER_GROUP === 0, preset: presetAngles, studs: studAngles, apples }
}
