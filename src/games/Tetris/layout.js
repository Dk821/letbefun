// Works out which arrangement to use and how big everything can be inside the game area.
import { COLS, ROWS } from './engine.js'

export const BORDER = 3 // board frame thickness, px
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

/**
 * wide      desktop: title, Hold + stats | board | Next, keyboard help
 * portrait  phones upright: title, stats bar, Hold | board | Next, controls underneath
 * landscape touch screens sideways: controls | Hold + stats | board | Next | controls
 */
export function computeLayout(width, height, touch) {
  const mode = touch && width > height ? 'landscape' : !touch && width >= 560 ? 'wide' : 'portrait'
  const L = { mode, width, height, gap: 8, title: 0, button: 0 }
  let cell

  if (mode === 'wide') {
    L.help = 52
    // The title is about 2.3 cells tall; the side panels about 4 cells wide.
    cell = Math.min((height - L.help - BORDER * 2 - 24) / (ROWS + 3), (width - 56) / (COLS + 9))
    cell = Math.max(12, Math.floor(cell))
    L.title = Math.round(cell * 2.3)
    L.side = Math.round(clamp(cell * 3.8, 84, 150))
    L.gap = Math.round(clamp(cell * 0.7, 8, 24))
  } else if (mode === 'portrait') {
    L.gap = 6
    L.button = Math.round(clamp(height * 0.078, 46, 66))
    L.title = height >= 580 ? Math.round(clamp(height * 0.045, 24, 44)) : 0
    L.stats = 44
    const used = L.title + L.stats + L.button * 2 + 8 + L.gap * (L.title ? 3 : 2) + BORDER * 2
    const minSide = 50
    cell = Math.max(10, Math.floor(Math.min((height - used) / ROWS, (width - minSide * 2 - L.gap * 2 - BORDER * 2) / COLS)))
    L.side = Math.floor(clamp((width - cell * COLS - BORDER * 2 - L.gap * 2) / 2, minSide, Math.max(minSide, cell * 4)))
  } else {
    L.button = Math.round(clamp(Math.min(width * 0.082, height * 0.24), 48, 80))
    const pad = L.button * 2 + L.gap
    cell = Math.floor(Math.min((height - BORDER * 2) / ROWS, (width - pad * 2 - 56 * 2 - L.gap * 4 - BORDER * 2) / COLS))
    cell = Math.max(9, cell)
    const spare = (width - pad * 2 - cell * COLS - BORDER * 2 - L.gap * 4) / 2
    L.side = Math.floor(clamp(spare, 56, Math.max(72, cell * 4.5)))
  }

  L.cell = cell
  L.boardWidth = cell * COLS
  L.boardHeight = cell * ROWS
  // Size of one block in the Hold and Next boxes; the second limit keeps five pieces beside the board.
  L.unit = Math.max(6, Math.floor(Math.min((L.side - 14) / 4.4, (L.boardHeight - 34) / 15.5, cell * 0.85)))
  return L
}
