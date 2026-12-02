import { memo } from 'react'
import { getTopology } from './engine.js'

const SPACING = { 3: 110, 4: 96, 5: 84, 6: 72 }
const PAD = 28

/** SVG board. All geometry is in viewBox units, so the whole board scales to fit its container. */
function Board({ dots, lines, owners, turn, canPlay, lastEdge, onEdge }) {
  const t = getTopology(dots)
  const S = SPACING[dots] ?? 80
  const size = (dots - 1) * S + PAD * 2
  const px = (c) => PAD + c * S
  const stroke = Math.max(7, S * 0.09)
  const hitW = S * 0.52
  const trim = S * 0.14 // keeps neighbouring touch targets from overlapping at the dots

  return (
    <svg
      className={`db-board${canPlay ? '' : ' db-locked'}`}
      viewBox={`0 0 ${size} ${size}`}
      role="group"
      aria-label={`Dots and Boxes board, ${dots} by ${dots} dots`}
      style={{ '--turn': turn === 1 ? 'var(--db-p1)' : 'var(--db-p2)' }}
    >
      {owners.map((o, b) =>
        o ? (
          <rect key={b}
              className={`db-box p${o}`}
              x={px(b % t.w) + stroke / 2} y={px(Math.floor(b / t.w)) + stroke / 2}
              width={S - stroke} height={S - stroke} rx={S * 0.1}
            />

        ) : null,
      )}

      {t.geometry.map((g, e) => {
        const x1 = px(g.c1), y1 = px(g.r1), x2 = px(g.c2), y2 = px(g.r2)
        const owner = lines[e]
        if (owner) {
          return (
            <line
              key={e}
              className={`db-line p${owner}${e === lastEdge ? ' last' : ''}`}
              x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={stroke} pathLength="1"
            />
          )
        }
        const dx = g.horizontal ? trim : 0
        const dy = g.horizontal ? 0 : trim
        const act = () => canPlay && onEdge(e)
        return (
          <g
            key={e}
            className="db-edge"
            role="button"
            tabIndex={canPlay ? 0 : -1}
            aria-label={`${g.horizontal ? 'Horizontal' : 'Vertical'} line, row ${g.r1 + 1}, column ${g.c1 + 1}`}
            aria-disabled={!canPlay}
            onClick={act}
            onKeyDown={(ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault()
                act()
              }
            }}
          >
            <line className="db-guide" x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={Math.max(3, stroke * 0.38)} strokeDasharray={`0 ${S / 7}`} />
            <line className={`db-ghost p${turn}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={stroke} />
            <line className="db-hit" x1={x1 + dx} y1={y1 + dy} x2={x2 - dx} y2={y2 - dy} strokeWidth={hitW} />
          </g>
        )
      })}

      {Array.from({ length: dots * dots }, (_, i) => (
        <circle key={i} className="db-dot" cx={px(i % dots)} cy={px(Math.floor(i / dots))} r={Math.max(5.5, S * 0.075)} />
      ))}
    </svg>
  )
}

export default memo(Board)
