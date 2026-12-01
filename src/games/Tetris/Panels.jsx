// The Hold, Next and Score boxes around the board, and the keyboard help.
import { useEffect, useRef } from 'react'
import { drawPreview } from './draw.js'
import { PREVIEW } from './engine.js'

/** A canvas listing one or more pieces. Redrawn only when its pieces or size change. */
function Pieces({ types, unit, width, slot, dim = false }) {
  const ref = useRef(null)
  const dpr = Math.min(window.devicePixelRatio || 1, 3)
  const height = slot * types.length
  const key = types.join(',')
  useEffect(() => {
    drawPreview(ref.current, key.split(','), { unit: Math.round(unit * dpr), slotWidth: width * dpr, slotHeight: slot * dpr, dim })
  }, [key, unit, width, slot, dim, dpr])
  return <canvas ref={ref} width={Math.round(width * dpr)} height={Math.round(height * dpr)} style={{ width, height }} className="mx-auto block" aria-hidden="true" />
}

function Box({ title, label, children, className = '' }) {
  return (
    <section className={`tetris-box ${className}`} aria-label={label}>
      <h3 className="tetris-box-title">{title}</h3>
      {children}
    </section>
  )
}

export function HoldBox({ type, canHold, layout }) {
  const width = layout.side - 8
  return (
    <Box title="HOLD" label={type ? `Held piece: ${type}` : 'Nothing held'}>
      <Pieces types={[type || '']} unit={layout.unit} width={width} slot={Math.round(layout.unit * 3.6)} dim={!canHold} />
    </Box>
  )
}

export function NextBox({ types, layout }) {
  const width = layout.side - 8
  const list = types.length ? types : Array(PREVIEW).fill('')
  // Spread the five previews out, without ever growing past the board.
  const slot = Math.floor(Math.min(layout.unit * 3.8, (layout.boardHeight - 34) / PREVIEW))
  return (
    <Box title="NEXT" label={types.length ? `Next pieces: ${types.join(', ')}` : 'Next pieces'}>
      <Pieces types={list} unit={layout.unit} width={width} slot={slot} />
    </Box>
  )
}

export function Stats({ score, lines, level, row = false }) {
  return (
    <dl className={`tetris-box tetris-stats ${row ? 'tetris-stats-row' : ''}`}>
      {[
        ['SCORE', score.toLocaleString('en-US')],
        ['LINES', lines],
        ['LEVEL', level],
      ].map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const KEYS = [
  [['←', '→', 'A', 'D'], 'Move'],
  [['↓', 'S'], 'Soft drop'],
  [['↑', 'X'], 'Rotate'],
  [['Z'], 'Rotate back'],
  [['Space'], 'Hard drop'],
  [['C', 'Shift'], 'Hold'],
  [['P', 'Esc'], 'Pause'],
]

export function KeyHelp({ className = '' }) {
  return (
    <ul className={`tetris-keys ${className}`} aria-label="Keyboard controls">
      {KEYS.map(([keys, action]) => (
        <li key={action}>
          {keys.map((k) => (
            <kbd key={k}>{k}</kbd>
          ))}
          <span>{action}</span>
        </li>
      ))}
    </ul>
  )
}
