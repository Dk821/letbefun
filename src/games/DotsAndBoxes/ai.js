// Computer opponent. Pure functions over the engine state.
//
//  easy   - takes a box about half the time it can, otherwise plays at random.
//  medium - always takes boxes, avoids handing out a third side, and when it must
//           give boxes away it gives the fewest.
//  hard   - medium, plus: it keeps control of long chains by declining the last two
//           boxes of a chain (the "double-cross"), and it solves the endgame exactly.
import { getTopology, freeEdges } from './engine.js'

export const DIFFICULTIES = ['easy', 'medium', 'hard']
const SOLVE_LIMIT = 16 // free edges at or below which hard play is exact

const pick = (list) => list[Math.floor(Math.random() * list.length)]

/** Edges that would complete at least one box. */
const capturing = (state, t, free) => free.filter((e) => t.edgeBoxes[e].some((b) => state.sides[b] === 3))

/** An edge is safe when it leaves no box with three sides. */
const isSafe = (state, t, e) => t.edgeBoxes[e].every((b) => state.sides[b] < 2)

/** Boxes the opponent could take in a row if they grabbed everything after `e` is drawn. */
function sacrificeCost(state, t, e) {
  const sides = state.sides.slice()
  const used = new Set([e])
  for (const b of t.edgeBoxes[e]) sides[b] += 1
  let taken = 0
  for (let progress = true; progress; ) {
    progress = false
    for (let b = 0; b < sides.length; b++) {
      if (sides[b] !== 3) continue
      const missing = t.boxEdges[b].find((x) => state.lines[x] === 0 && !used.has(x))
      used.add(missing)
      for (const nb of t.edgeBoxes[missing]) sides[nb] += 1
      sides[b] = 4
      taken += 1
      progress = true
    }
  }
  return taken
}

/** Exact solve over the free edges. Returns the edges that give the best score difference. */
function solve(state, t, free) {
  const n = free.length
  const sides = state.sides.slice()
  const memo = new Map()
  const play = (i, mask) => {
    let got = 0
    for (const b of t.edgeBoxes[free[i]]) if (++sides[b] === 4) got += 1
    const next = mask | (1 << i)
    const val = got > 0 ? got + rec(next) : -rec(next)
    for (const b of t.edgeBoxes[free[i]]) sides[b] -= 1
    return val
  }
  const rec = (mask) => {
    if (mask === (1 << n) - 1) return 0
    const hit = memo.get(mask)
    if (hit !== undefined) return hit
    let best = -Infinity
    for (let i = 0; i < n; i++) if (!(mask & (1 << i))) best = Math.max(best, play(i, mask))
    memo.set(mask, best)
    return best
  }
  const scores = free.map((_, i) => play(i, 0))
  const top = Math.max(...scores)
  return free.filter((_, i) => scores[i] === top)
}

/**
 * When the box about to be taken is the second-last of a chain, drawing the far end of its
 * neighbour instead hands over two boxes but keeps control. Returns that edge, or null.
 */
function doubleDeal(state, t, free, takeEdge) {
  if (free.some((e) => isSafe(state, t, e))) return null // safe moves remain: no need yet
  const targets = t.edgeBoxes[takeEdge].filter((b) => state.sides[b] === 3)
  if (targets.length !== 1) return null
  const other = t.edgeBoxes[takeEdge].find((b) => b !== targets[0])
  if (other === undefined || state.sides[other] !== 2) return null
  const exit = t.boxEdges[other].find((e) => e !== takeEdge && state.lines[e] === 0)
  if (exit === undefined) return null
  // Only the last pair: nothing else may be capturable right now.
  if (free.some((e) => e !== takeEdge && t.edgeBoxes[e].some((b) => state.sides[b] === 3))) return null
  // Worth it only if enough remains afterwards to win.
  return state.remaining - 2 >= 3 ? exit : null
}

/** Choose an edge for the player to move. Returns null when the board is full. */
export function chooseMove(state, difficulty = 'medium') {
  const t = getTopology(state.dots)
  const free = freeEdges(state)
  if (free.length === 0) return null
  const take = capturing(state, t, free)

  if (difficulty === 'easy') {
    if (take.length && Math.random() < 0.55) return pick(take)
    return pick(free)
  }

  if (difficulty === 'hard' && free.length <= SOLVE_LIMIT) return pick(solve(state, t, free))

  if (take.length) {
    // Prefer an edge that completes two boxes at once.
    const doubles = take.filter((e) => t.edgeBoxes[e].filter((b) => state.sides[b] === 3).length === 2)
    const choice = doubles.length ? pick(doubles) : pick(take)
    if (difficulty === 'hard') {
      const decline = doubleDeal(state, t, free, choice)
      if (decline !== null) return decline
    }
    return choice
  }

  const safe = free.filter((e) => isSafe(state, t, e))
  if (safe.length) return pick(safe)

  // Every move gives something away: give the least.
  let best = Infinity
  let picks = []
  for (const e of free) {
    const cost = sacrificeCost(state, t, e)
    if (cost < best) { best = cost; picks = [e] } else if (cost === best) picks.push(e)
  }
  return pick(picks)
}
