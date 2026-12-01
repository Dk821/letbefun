// The seven tetrominoes, their colours and the standard (SRS) rotation wall kicks.

export const TYPES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']

export const COLORS = {
  I: '#08d3e6',
  O: '#f2c40c',
  T: '#8c2fd8',
  S: '#4cc414',
  Z: '#dd1c1f',
  J: '#1d55df',
  L: '#ee720c',
}

// Spawn orientation as [x, y] cells inside a size×size box (y grows downwards).
const SPAWN = {
  I: { size: 4, cells: [[0, 1], [1, 1], [2, 1], [3, 1]] },
  O: { size: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  T: { size: 3, cells: [[1, 0], [0, 1], [1, 1], [2, 1]] },
  S: { size: 3, cells: [[1, 0], [2, 0], [0, 1], [1, 1]] },
  Z: { size: 3, cells: [[0, 0], [1, 0], [1, 1], [2, 1]] },
  J: { size: 3, cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
  L: { size: 3, cells: [[2, 0], [0, 1], [1, 1], [2, 1]] },
}

/** SHAPES[type][rotation] -> cells. Rotation 0..3 goes clockwise. */
export const SHAPES = Object.fromEntries(
  TYPES.map((type) => {
    const { size, cells } = SPAWN[type]
    const turns = [cells]
    for (let i = 1; i < 4; i++) turns.push(turns[i - 1].map(([x, y]) => [size - 1 - y, x]))
    return [type, turns]
  }),
)

export const SPAWN_X = { I: 3, O: 4, T: 3, S: 3, Z: 3, J: 3, L: 3 }

// Kick tests keyed by "from>to", written in the usual SRS notation where +y is UP.
const JLSTZ = {
  '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
}
const LINE = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
}

/** Offsets to try, in order, as [dx, dy] with +y DOWN (board coordinates). */
export function kicks(type, from, to) {
  if (type === 'O') return [[0, 0]]
  return (type === 'I' ? LINE : JLSTZ)[`${from}>${to}`].map(([x, y]) => [x, 0 - y])
}
