// Arcade overlays, the cast list, in-game buttons and the touch D-pad.
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Volume2, VolumeX } from 'lucide-react'
import { textPixels, textWidth } from './pixelFont.js'
import { SPRITE, drawBug, drawHero } from './sprites.js'
import { ShareScore } from '../../components/ui.jsx'

const BUTTON = 'cursor-pointer border-2 bg-black px-4 py-2.5 transition-colors focus-visible:outline-offset-4'

const SHARE = `${BUTTON} flex w-full max-w-52 items-center justify-center gap-2 border-[#2f6bff] font-mono text-sm font-bold uppercase text-white hover:bg-[#0a1166]`

export function PixelText({ text, className = '', color = '#fff' }) {
  const d = useMemo(() => textPixels(text).map(([x, y]) => `M${x} ${y}h1v1h-1z`).join(''), [text])
  return (
    <svg viewBox={`0 0 ${textWidth(text)} 7`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  )
}

function Sprite({ id, className = 'size-7' }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.clearRect(0, 0, SPRITE, SPRITE)
    if (id === 'hero') drawHero(ctx, 2, 'right')
    else drawBug(ctx, id, 'left', 0, id === 'scared' ? 'scared' : 'normal')
  }, [id])
  return <canvas ref={ref} width={SPRITE} height={SPRITE} className={`${className} [image-rendering:pixelated]`} aria-hidden="true" />
}

function Button({ label, onClick, primary = false, autoFocus = false }) {
  return (
    <button
      type="button"
      className={`${BUTTON} flex w-full max-w-52 items-center justify-center ${primary ? 'border-[#ffe22e] hover:bg-[#2a2400]' : 'border-[#2f6bff] hover:bg-[#0a1166]'}`}
      onClick={onClick}
      autoFocus={autoFocus}
      aria-label={label}
    >
      <PixelText text={label.toUpperCase()} className="h-3.5" color={primary ? '#ffe22e' : '#fff'} />
    </button>
  )
}

export function SoundButton({ on, onToggle, className = '' }) {
  const Icon = on ? Volume2 : VolumeX
  return (
    <button type="button" className={`${BUTTON} !p-2 border-[#2f6bff] text-white ${className}`} onClick={onToggle} aria-pressed={on} aria-label={on ? 'Turn sound off' : 'Turn sound on'}>
      <Icon size={16} aria-hidden />
    </button>
  )
}

export function PauseButton({ onPause, className = '' }) {
  return (
    <button type="button" className={`${BUTTON} !p-2 grid place-items-center border-[#2f6bff] text-white ${className}`} onClick={onPause} aria-label="Pause">
      <Pause size={18} fill="currentColor" aria-hidden />
    </button>
  )
}

// Each arrow is one arm of the cross.
const PAD = [
  ['up', ChevronUp, 'left-1/3 top-0 rounded-t-2xl border-b-0'],
  ['left', ChevronLeft, 'left-0 top-1/3 rounded-l-2xl border-r-0'],
  ['right', ChevronRight, 'right-0 top-1/3 rounded-r-2xl border-l-0'],
  ['down', ChevronDown, 'bottom-0 left-1/3 rounded-b-2xl border-t-0'],
]
const DEAD_ZONE = 0.09 // share of the pad's width around the centre that does nothing

/**
 * A cross-shaped thumb pad. The whole square responds: the direction comes from where the thumb is
 * relative to the centre, so there are no gaps to miss and sliding turns without lifting.
 */
export function DPad({ onTurn, className = '' }) {
  const [held, setHeld] = useState(null)
  const finger = useRef(null) // { id, dir }

  const steer = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    if (Math.max(Math.abs(dx), Math.abs(dy)) < r.width * DEAD_ZONE) return
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'
    if (finger.current.dir === dir) return
    finger.current.dir = dir
    setHeld(dir)
    onTurn(dir)
    navigator.vibrate?.(8) // a light tick where the device supports it
  }
  const release = (e) => {
    if (finger.current?.id !== e.pointerId) return
    finger.current = null
    setHeld(null)
  }

  return (
    <div
      className={`relative aspect-square shrink-0 touch-none select-none [-webkit-touch-callout:none] ${className}`}
      onPointerDown={(e) => {
        e.preventDefault()
        // The newest touch takes over, so a resting second thumb never blocks steering.
        finger.current = { id: e.pointerId, dir: null }
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* the pointer is already gone */
        }
        steer(e)
      }}
      onPointerMove={(e) => finger.current?.id === e.pointerId && steer(e)}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      role="group"
      aria-label="Direction pad"
    >
      {PAD.map(([dir, Icon, place]) => (
        <button
          key={dir}
          type="button"
          className={`absolute grid size-1/3 touch-none place-items-center border-2 border-[#2f6bff] text-white ${place} ${held === dir ? 'bg-[#2f6bff]' : 'bg-[#0a1166]'}`}
          onClick={(e) => e.detail === 0 && onTurn(dir)}
          aria-label={`Move ${dir}`}
        >
          <Icon className="size-3/5" strokeWidth={3} aria-hidden />
        </button>
      ))}
      <span className="absolute left-1/3 top-1/3 grid size-1/3 place-items-center bg-[#0a1166]" aria-hidden="true">
        <span className="size-2/5 rounded-full border-2 border-[#2f6bff] bg-black" />
      </span>
    </div>
  )
}

const screen = 'absolute inset-0 flex flex-col items-center overflow-auto p-3 text-center text-white'
// Auto margins centre the content and still allow scrolling when the screen is very short.
const column = 'my-auto flex w-full flex-col items-center gap-3 short:gap-1.5'

export function StartScreen({ best, sound, onSound, onPlay, onHelp }) {
  return (
    <div className={`${screen} bg-black/95`}>
      <SoundButton on={sound} onToggle={onSound} className="absolute right-2 top-2" />
      <div className={column}>
        <h2 className="mt-6 flex w-full max-w-xs flex-col items-center gap-2 short:mt-0" aria-label="Maze Muncher">
          <PixelText text="MAZE" className="w-1/2" color="#ffe22e" />
          <PixelText text="MUNCHER" className="w-4/5" color="#ffe22e" />
        </h2>
        <div className="flex items-end gap-3 py-2 short:py-0">
          <Sprite id="hero" className="size-10" />
          {['red', 'pink', 'cyan', 'orange'].map((id) => (
            <Sprite key={id} id={id} />
          ))}
        </div>
        <Button label="Play" primary autoFocus onClick={onPlay} />
        <Button label="How to play" onClick={onHelp} />
        {best > 0 && <p className="font-mono text-sm">High score: {best}</p>}
      </div>
    </div>
  )
}

export function HelpScreen({ onBack, onPlay }) {
  return (
    <div className={`${screen} bg-black`} role="dialog" aria-label="Instructions">
      <div className={column}>
        <PixelText text="HOW TO PLAY" className="w-3/5 max-w-52 shrink-0" color="#ffe22e" />
        <ul className="max-w-72 space-y-1.5 text-left text-[13px] leading-snug">
          <li>Steer with the arrow keys or WASD, the on-screen pad, or by swiping.</li>
          <li>Press a turn early and your robot takes it at the next opening.</li>
          <li>Eat every pellet to clear the level. The side tunnel wraps around.</li>
          <li>Flashing power pellets make the bugs flee. Chomp them for 200, 400, 800 and 1600.</li>
          <li>Touching a normal bug costs a life.</li>
        </ul>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-left text-xs">
          {[['red', 'Hunter'], ['pink', 'Ambusher'], ['cyan', 'Flanker'], ['orange', 'Drifter']].map(([id, name]) => (
            <li key={id} className="flex items-center gap-2">
              <Sprite id={id} className="size-6" /> {name}
            </li>
          ))}
        </ul>
        <Button label="Play" primary autoFocus onClick={onPlay} />
        <Button label="Back" onClick={onBack} />
      </div>
    </div>
  )
}

function Panel({ title, color, label, children }) {
  return (
    <div className={`${screen} bg-black/80`} role="dialog" aria-label={label}>
      <div className="my-auto flex w-full max-w-64 flex-col items-center gap-3 border-4 border-[#2f6bff] bg-black px-4 py-5 short:gap-1.5 short:py-2">
        <PixelText text={title} className="w-4/5" color={color} />
        {children}
      </div>
    </div>
  )
}

export function PauseScreen({ sound, onSound, onResume, onRestart, onMenu }) {
  return (
    <Panel title="PAUSED" color="#ffe22e" label="Game paused">
      <Button label="Resume" primary autoFocus onClick={onResume} />
      <Button label="Restart" onClick={onRestart} />
      <Button label="Menu" onClick={onMenu} />
      <SoundButton on={sound} onToggle={onSound} />
    </Panel>
  )
}

export function CompleteScreen({ level, score, onNext }) {
  return (
    <Panel title="LEVEL CLEAR!" color="#35e6ff" label={`Level ${level} complete. Score ${score}.`}>
      <p className="font-mono text-sm">Level {level} complete</p>
      <p className="font-mono text-lg font-bold">Score: {score}</p>
      <Button label="Next level" primary autoFocus onClick={onNext} />
      <ShareScore slug="maze-muncher" className={SHARE} result={`I cleared level ${level} with ${score} points`} />
    </Panel>
  )
}

export function GameOverScreen({ score, level, best, isRecord, onRestart, onMenu }) {
  return (
    <Panel title="GAME OVER" color="#ff3b3b" label={`Game over. Final score ${score}.`}>
      {isRecord && <p className="text-sm font-bold text-[#ffe22e]">New high score!</p>}
      <p className="font-mono text-lg font-bold">Final score: {score}</p>
      <p className="font-mono text-sm">
        High score: {best} · Level {level}
      </p>
      <Button label="Restart" primary autoFocus onClick={onRestart} />
      <ShareScore slug="maze-muncher" className={SHARE} result={`I scored ${score} and reached level ${level}`} />
      <Button label="Menu" onClick={onMenu} />
    </Panel>
  )
}
