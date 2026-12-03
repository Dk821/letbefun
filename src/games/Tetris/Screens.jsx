// Start, pause, level-up and game-over overlays.
import { useEffect, useRef } from 'react'
import { Home, Play, RotateCcw, Trophy } from 'lucide-react'
import Logo from './Logo.jsx'
import { KeyHelp } from './Panels.jsx'
import { ShareScore } from '../../components/ui.jsx'

const format = (n) => n.toLocaleString('en-US')

function Button({ children, onClick, primary = false, autoFocus = false }) {
  return (
    <button type="button" className={`btn w-full ${primary ? 'btn-primary font-bold' : ''}`} onClick={onClick} autoFocus={autoFocus}>
      {children}
    </button>
  )
}

export function StartScreen({ best, touch, onPlay }) {
  return (
    <div className="tetris-screen bg-black/95">
      <div className="tetris-column">
        <h2 className="w-full max-w-80" aria-label="Tetris">
          <Logo className="block w-full" />
        </h2>
        <p className="tetris-label">CLASSIC BLOCK PUZZLE</p>
        <div className="mt-2 w-full max-w-56 short:mt-0">
          <Button primary autoFocus onClick={onPlay}>
            <Play size={16} className="fill-current" aria-hidden /> Play
          </Button>
        </div>
        {best > 0 && (
          <p className="inline-flex items-center gap-1.5 text-sm text-white/80">
            <Trophy size={14} className="text-[#ffd426]" aria-hidden /> Best score: <b className="text-white">{format(best)}</b>
          </p>
        )}
        {touch ? (
          <p className="max-w-72 text-sm text-white/65">
            Use the buttons, or swipe on the board: drag to move, tap to rotate, flick down to drop and swipe up to hold.
          </p>
        ) : (
          <KeyHelp className="mt-2 max-w-md" />
        )}
      </div>
    </div>
  )
}

export function PauseScreen({ onResume, onRestart, onMenu }) {
  return (
    <div className="tetris-screen bg-black/85" role="dialog" aria-label="Game paused">
      <div className="tetris-column">
        <div className="tetris-dialog">
          <h2 className="tetris-heading">PAUSED</h2>
          <Button primary autoFocus onClick={onResume}>
            <Play size={16} className="fill-current" aria-hidden /> Resume
          </Button>
          <Button onClick={onRestart}>
            <RotateCcw size={16} aria-hidden /> Restart
          </Button>
          <Button onClick={onMenu}>
            <Home size={16} aria-hidden /> Menu
          </Button>
        </div>
      </div>
    </div>
  )
}

export function GameOverScreen({ score, lines, level, best, isRecord, onRestart, onMenu }) {
  const ref = useRef(null)
  // Focus the panel rather than a button, so a late Space (hard drop) cannot restart by accident.
  useEffect(() => ref.current.focus({ preventScroll: true }), [])
  return (
    <div ref={ref} tabIndex={-1} className="tetris-screen tetris-over bg-black/80 focus-visible:!outline-none" role="dialog" aria-label={`Game over. Final score ${score}.`}>
      <div className="tetris-column">
        <div className="tetris-dialog">
          <h2 className="tetris-heading text-[#ff4d4d]">GAME OVER</h2>
          {isRecord && (
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ffd426]">
              <Trophy size={14} aria-hidden /> New best score!
            </p>
          )}
          <dl className="tetris-results">
            {[
              ['Score', format(score)],
              ['Best', format(best)],
              ['Lines', lines],
              ['Level', level],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Button primary onClick={onRestart}>
            <RotateCcw size={16} aria-hidden /> Play again
          </Button>
          <ShareScore slug="tetris" className="btn w-full" result={`I scored ${format(score)} (${lines} lines, level ${level})`} />
          <Button onClick={onMenu}>
            <Home size={16} aria-hidden /> Menu
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Sits over the board for a moment; play carries on by itself. */
export function LevelUp({ level }) {
  return (
    <div className="tetris-levelup" role="status">
      <p>LEVEL UP</p>
      <strong>{level}</strong>
      <span>Speed increased</span>
    </div>
  )
}
