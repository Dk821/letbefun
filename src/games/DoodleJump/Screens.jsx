// Sketched overlays: start, pause and game over, plus the in-game buttons.
// They keep the paper look in both site themes, so colours here are fixed.
import { useMemo } from 'react'
import { Pause, Volume2, VolumeX, X } from 'lucide-react'
import { layoutText } from './lettering.js'
import { ShareScore } from '../../components/ui.jsx'

const SKETCH = 'border-[2.5px] border-[#1d1b18] text-[#1d1b18] [border-radius:255px_18px_225px_18px/18px_225px_18px_255px]'
const BUTTON = `${SKETCH} flex w-full max-w-52 cursor-pointer items-center justify-center px-6 py-3 shadow-[3px_4px_0_#1d1b18] transition-transform hover:-rotate-1 active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_2px_0_#1d1b18] focus-visible:outline-offset-4`

export function Lettering({ text, className = '', color = '#1d1b18', weight = 0.9 }) {
  const { d, width } = useMemo(() => {
    const layout = layoutText(text)
    return { width: layout.width, d: layout.strokes.map((s) => `M${s.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`).join('') }
  }, [text])
  return (
    <svg viewBox={`-1 -1 ${width + 2} 8`} className={className} fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} stroke={color} strokeWidth={weight} />
    </svg>
  )
}

function Button({ label, onClick, primary = false, autoFocus = false, className = '' }) {
  return (
    <button type="button" className={`${BUTTON} ${primary ? 'bg-[#8ee03a]' : 'bg-[#fffdf6]'} ${className}`} onClick={onClick} autoFocus={autoFocus} aria-label={label}>
      <Lettering text={label.toUpperCase()} className={primary ? 'h-6' : 'h-4'} weight={1} />
    </button>
  )
}

export function SoundButton({ on, onToggle, className = '' }) {
  const Icon = on ? Volume2 : VolumeX
  return (
    <button
      type="button"
      className={`${SKETCH} grid size-10 cursor-pointer place-items-center bg-[#fffdf6] ${className}`}
      onClick={onToggle}
      aria-pressed={on}
      aria-label={on ? 'Turn sound off' : 'Turn sound on'}
    >
      <Icon size={18} aria-hidden />
    </button>
  )
}

export function HudButtons({ sound, onSound, onPause }) {
  return (
    <div className="absolute left-1/2 top-2 flex -translate-x-1/2 gap-2">
      <button type="button" className={`${SKETCH} grid size-10 cursor-pointer place-items-center bg-[#fffdf6]`} onClick={onPause} aria-label="Pause">
        <Pause size={18} fill="currentColor" aria-hidden />
      </button>
      <SoundButton on={sound} onToggle={onSound} />
    </div>
  )
}

export function StartScreen({ best, sound, onSound, onPlay, onExit }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center overflow-auto px-4 pb-2 pt-[7%] short:pt-0">
      <SoundButton on={sound} onToggle={onSound} className="absolute right-3 top-3" />
      {onExit && (
        <button type="button" className={`${SKETCH} absolute left-3 top-3 grid size-10 cursor-pointer place-items-center bg-[#fffdf6]`} onClick={onExit} aria-label="Exit game">
          <X size={18} aria-hidden />
        </button>
      )}
      <h2 className="mt-5 flex w-full max-w-sm shrink-0 flex-col items-center gap-2 short:mt-3 short:gap-1" aria-label="Doodle Jump">
        <Lettering text="DOODLE" className="w-[72%] -rotate-3 short:w-[54%]" weight={1.15} />
        <Lettering text="JUMP!" className="w-[54%] rotate-2 short:w-[40%]" color="#4fae12" weight={1.25} />
      </h2>
      <div className="mt-[6%] flex w-full flex-1 flex-col items-center gap-2 short:mt-2 short:gap-1">
        <Button label="Play" primary autoFocus onClick={onPlay} className="short:!max-w-32 short:!py-1.5" />
        {best > 0 && <p className="rounded-full bg-[#fcf3e9]/90 px-3 text-sm font-bold text-[#1d1b18]">Best score: {best}</p>}
        <p className="mt-auto rounded-xl bg-[#fcf3e9]/90 px-2 py-0.5 text-center text-[11px] font-semibold text-[#4a443b]">
          Arrows or A / D. Touch: hold a side or drag.
        </p>
      </div>
    </div>
  )
}

function Modal({ title, label, children }) {
  return (
    <div className="absolute inset-0 grid place-items-center overflow-auto bg-[#fcf3e9]/70 p-4" role="dialog" aria-label={label}>
      <div className={`${SKETCH} flex w-full max-w-72 -rotate-1 flex-col items-center gap-3 bg-[#fffdf6] px-5 py-6 shadow-[5px_7px_0_rgba(29,27,24,0.2)]`}>
        <Lettering text={title} className="w-4/5" weight={1.1} />
        {children}
      </div>
    </div>
  )
}

export function PauseScreen({ sound, onSound, onResume, onRestart, onMenu, onExit }) {
  return (
    <Modal title="PAUSED" label="Game paused">
      <Button label="Resume" primary autoFocus onClick={onResume} />
      <Button label="Restart" onClick={onRestart} />
      <Button label="Menu" onClick={onMenu} />
      {onExit && <Button label="Exit" onClick={onExit} />}
      <SoundButton on={sound} onToggle={onSound} />
    </Modal>
  )
}

export function GameOverScreen({ score, best, isRecord, onRestart, onMenu, onExit }) {
  return (
    <Modal title="GAME OVER" label={`Game over. Final score ${score}. Best score ${best}.`}>
      {isRecord && <p className="-rotate-3 rounded-full bg-[#ffe45c] px-3 py-0.5 text-sm font-extrabold">New best score!</p>}
      <dl className="flex w-full justify-around text-center">
        {[['Score', score], ['Best', best]].map(([name, value]) => (
          <div key={name}>
            <dt className="text-xs font-bold uppercase tracking-wider text-[#6b6459]">{name}</dt>
            <dd className="mt-1 flex justify-center">
              <Lettering text={String(value)} className="h-7" weight={1} />
              <span className="sr-only">{value}</span>
            </dd>
          </div>
        ))}
      </dl>
      <Button label="Restart" primary autoFocus onClick={onRestart} />
      <ShareScore slug="doodle-jump" className={`${BUTTON} gap-2 bg-[#fffdf6] text-sm font-extrabold uppercase`} result={`I scored ${score}`} />
      <Button label="Menu" onClick={onMenu} />
      {onExit && <Button label="Exit" onClick={onExit} />}
    </Modal>
  )
}
