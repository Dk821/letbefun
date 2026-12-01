// The chunky two-tone heading, built from our own square-cell lettering.
import { useId } from 'react'

const GLYPHS = {
  T: ['######', '######', '  ##  ', '  ##  ', '  ##  ', '  ##  '],
  E: ['#####', '##   ', '#### ', '#### ', '##   ', '#####'],
  R: ['##### ', '##  ##', '##  ##', '##### ', '## ## ', '##  ##'],
  I: ['##', '##', '##', '##', '##', '##'],
  S: ['#####', '##   ', '#####', '#####', '   ##', '#####'],
}
// [letter, top colour, bottom colour]
const WORD = [
  ['T', '#f4413f', '#d9151b'],
  ['E', '#fb8a26', '#e86406'],
  ['T', '#ffd426', '#edb400'],
  ['R', '#69d62c', '#40ae0c'],
  ['I', '#2fd0ec', '#0aa6c9'],
  ['S', '#3f79f4', '#1749cf'],
]

const TALL = 1.25 // cells are a little taller than wide

let offset = 0
const LETTERS = WORD.map(([letter, top, bottom]) => {
  const rows = GLYPHS[letter]
  const path = rows.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${offset + x} ${y * TALL}h1.03v${TALL + 0.03}h-1.03z` : ''))).join('')
  offset += rows[0].length + 0.6
  return { path, top, bottom }
})
const WIDTH = offset - 0.6
const HEIGHT = 6 * TALL

export default function Logo({ className = '', style }) {
  const id = useId()
  return (
    <svg viewBox={`0 0 ${WIDTH + 0.03} ${HEIGHT + 0.03}`} className={className} style={style} shapeRendering="crispEdges" role="img" aria-label="Tetris">
      <defs>
        {LETTERS.map(({ top, bottom }, i) => (
          <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="0" y2={HEIGHT} gradientUnits="userSpaceOnUse">
            <stop offset="0.5" stopColor={top} />
            <stop offset="0.5" stopColor={bottom} />
          </linearGradient>
        ))}
      </defs>
      {LETTERS.map(({ path }, i) => (
        <path key={i} d={path} fill={`url(#${id}-${i})`} />
      ))}
    </svg>
  )
}
