// The maze: layout, tile queries and breadth-first search. Original design, mirrored left to right.

// Left half including the middle column.
// # wall   . pellet   o power pellet   (space) path   H den   - den door   P hero start
const HALF = [
  '###########',
  '#.........#',
  '#o##.####.#',
  '#..........',
  '#.##.#.####',
  '#....#.....',
  '###.###.###',
  '###.###.###',
  '###.#      ',
  '###.# ####-',
  '   .  #HHHH',
  '###.# #####',
  '###.#      ',
  '###.#.#####',
  '#..........',
  '#.##.###.##',
  '#o.#......P',
  '##.#.#.####',
  '#....#....#',
  '#.#######.#',
  '#..........',
  '###########',
]

export const GRID = HALF.map((row) => row + [...row.slice(0, -1)].reverse().join(''))
export const COLS = GRID[0].length
export const ROWS = GRID.length

export const DIRS = {
  up: { x: 0, y: -1, back: 'down' },
  left: { x: -1, y: 0, back: 'right' },
  down: { x: 0, y: 1, back: 'up' },
  right: { x: 1, y: 0, back: 'left' },
}
export const DIR_NAMES = Object.keys(DIRS)

export const HERO_START = { x: 10, y: 16 }
export const DOOR = { x: 10, y: 9 }
export const EXIT = { x: 10, y: 8 }
export const HOME = { x: 10, y: 10 }

/** Columns wrap, so the open ends of a row form a tunnel. */
export const wrapX = (x) => ((x % COLS) + COLS) % COLS

export const tileAt = (x, y) => (y < 0 || y >= ROWS ? '#' : GRID[y][wrapX(x)])

/** `den` lets enemies use their den and its door. */
export function isOpen(x, y, den = false) {
  const t = tileAt(x, y)
  if (t === '#') return false
  return den || (t !== 'H' && t !== '-')
}

export const step = (x, y, dir) => ({ x: wrapX(x + DIRS[dir].x), y: y + DIRS[dir].y })

export const exits = (x, y, den = false) => DIR_NAMES.filter((d) => isOpen(x + DIRS[d].x, y + DIRS[d].y, den))

const cache = new Map()

/** Walking distance from every tile to the target (breadth-first search). Unreachable tiles are Infinity. */
export function distances(target, den = false) {
  const key = `${target.x},${target.y},${den}`
  let found = cache.get(key)
  if (found) return found
  found = new Array(COLS * ROWS).fill(Infinity)
  found[target.y * COLS + target.x] = 0
  const queue = [target]
  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i]
    const next = found[y * COLS + x] + 1
    for (const d of exits(x, y, den)) {
      const n = step(x, y, d)
      if (found[n.y * COLS + n.x] <= next) continue
      found[n.y * COLS + n.x] = next
      queue.push(n)
    }
  }
  cache.set(key, found)
  return found
}

const OPEN_TILES = []
for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (isOpen(x, y)) OPEN_TILES.push({ x, y })

/** The path tile closest to any point, which may be inside a wall or off the board. */
export function nearestOpen(x, y) {
  let best = OPEN_TILES[0]
  let score = Infinity
  for (const t of OPEN_TILES) {
    const d = (t.x - x) ** 2 + (t.y - y) ** 2
    if (d < score) {
      score = d
      best = t
    }
  }
  return best
}
