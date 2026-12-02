// Pure Dots and Boxes rules. No React, no DOM, so it can be tested in plain Node.
//
// A board with `dots` x `dots` dots has (dots-1)^2 boxes and 2*dots*(dots-1) edges.
// Edges are numbered: horizontal edges first (row-major), then vertical edges (row-major).
//   horizontal (r, c): r in [0, dots),   c in [0, dots-1)  ->  r*(dots-1) + c
//   vertical   (r, c): r in [0, dots-1), c in [0, dots)    ->  H + r*dots + c
// Box (r, c) is bounded by h(r,c) top, h(r+1,c) bottom, v(r,c) left, v(r,c+1) right.

export const SIZES = {
  small: { key: 'small', label: 'Small', dots: 3 },
  medium: { key: 'medium', label: 'Medium', dots: 4 },
  large: { key: 'large', label: 'Large', dots: 5 },
  expert: { key: 'expert', label: 'Expert', dots: 6 },
}
export const SIZE_KEYS = Object.keys(SIZES)

const topology = new Map()
/** Cached adjacency tables for a board size. */
export function getTopology(dots) {
  let t = topology.get(dots)
  if (t) return t
  const w = dots - 1
  const H = dots * w
  const edges = 2 * H
  const boxes = w * w
  const h = (r, c) => r * w + c
  const v = (r, c) => H + r * dots + c
  const boxEdges = []
  const edgeBoxes = Array.from({ length: edges }, () => [])
  for (let r = 0; r < w; r++) {
    for (let c = 0; c < w; c++) {
      const b = r * w + c
      const e = [h(r, c), h(r + 1, c), v(r, c), v(r, c + 1)]
      boxEdges.push(e)
      for (const x of e) edgeBoxes[x].push(b)
    }
  }
  const geometry = Array.from({ length: edges }, (_, e) => {
    if (e < H) return { r1: Math.floor(e / w), c1: e % w, r2: Math.floor(e / w), c2: (e % w) + 1, horizontal: true }
    const r = Math.floor((e - H) / dots)
    const c = (e - H) % dots
    return { r1: r, c1: c, r2: r + 1, c2: c, horizontal: false }
  })
  t = { dots, w, H, edges, boxes, boxEdges, edgeBoxes, geometry }
  topology.set(dots, t)
  return t
}

/** A fresh game. `lines[e]` is 0 (free) or the player (1 or 2) who drew it. */
export function createGame(dots, first = 1) {
  const t = getTopology(dots)
  return {
    dots,
    lines: new Array(t.edges).fill(0),
    sides: new Array(t.boxes).fill(0), // how many sides each box has
    owners: new Array(t.boxes).fill(0), // 0 or the player who claimed the box
    scores: [0, 0],
    turn: first,
    remaining: t.boxes,
    moves: 0,
    over: false,
    winner: null, // 1 | 2 | 'draw' once over
  }
}

export const isFree = (state, e) => Number.isInteger(e) && e >= 0 && e < state.lines.length && state.lines[e] === 0

export function freeEdges(state) {
  const out = []
  for (let e = 0; e < state.lines.length; e++) if (state.lines[e] === 0) out.push(e)
  return out
}

/**
 * Play edge `e` for the player whose turn it is.
 * Returns { state, completed, valid }. The input state is never mutated.
 * The mover keeps the turn when a box is completed, otherwise the turn passes.
 */
export function applyMove(state, e) {
  if (state.over || !isFree(state, e)) return { state, completed: [], valid: false }
  const t = getTopology(state.dots)
  const player = state.turn
  const lines = state.lines.slice()
  const sides = state.sides.slice()
  const owners = state.owners.slice()
  const scores = state.scores.slice()
  lines[e] = player
  const completed = []
  for (const b of t.edgeBoxes[e]) {
    sides[b] += 1
    if (sides[b] === 4 && owners[b] === 0) {
      owners[b] = player
      scores[player - 1] += 1
      completed.push(b)
    }
  }
  const remaining = state.remaining - completed.length
  const over = remaining === 0
  let winner = null
  if (over) winner = scores[0] === scores[1] ? 'draw' : scores[0] > scores[1] ? 1 : 2
  return {
    valid: true,
    completed,
    state: {
      ...state,
      lines, sides, owners, scores, remaining, over, winner,
      moves: state.moves + 1,
      turn: completed.length > 0 || over ? player : player === 1 ? 2 : 1,
    },
  }
}
