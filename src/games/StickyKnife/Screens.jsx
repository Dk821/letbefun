// Menus and overlays. Presentation only: all actions come in as props.
import { useEffect, useRef } from 'react'
import { ArrowRight, Home, LogOut, Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { ShareScore } from '../../components/ui.jsx'
import { STAGES_PER_GROUP, STAGE_COUNT } from './levels.js'

export const CONTINUE_COST = 5

export function AppleIcon({ className = '' }) {
  return (
    <svg viewBox="-26 -32 52 58" className={`inline-block h-[1.1em] w-[1em] align-[-.18em] ${className}`} aria-hidden>
      <path d="M0-11C8-19 23-13 22 2 21 15 11 24 4 20Q0 18-4 20C-11 24-21 15-22 2-23-13-8-19 0-11Z" fill="#e63b30" />
      <path d="M2-18Q10-30 22-23 14-12 2-18Z" fill="#55b04b" />
      <path d="M0-10Q0-18 4-22" stroke="#8a5a34" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function HudButtons({ sound, onSound, onPause, showPause }) {
  return (
    <>
      {showPause && (
        <button type="button" className="sk-hud sk-hud-left" onClick={onPause} aria-label="Pause">
          <Pause aria-hidden />
        </button>
      )}
      <button type="button" className="sk-hud sk-hud-right" onClick={onSound} aria-label="Sound" aria-pressed={sound}>
        {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
      </button>
    </>
  )
}

/**
 * Overlay shell. Focus moves into it so keyboards work, but the main button only takes focus after
 * a moment: a player still hammering Space must not skip the screen or spend apples by accident.
 */
function Screen({ label, children, className = '', delay = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const box = ref.current
    box.focus({ preventScroll: true })
    const id = setTimeout(() => {
      if (document.activeElement === box) box.querySelector('[data-first]')?.focus({ preventScroll: true })
    }, delay)
    return () => clearTimeout(id)
  }, [delay])
  return (
    <div ref={ref} tabIndex={-1} className={`sk-screen ${className}`} role="dialog" aria-label={label}>
      <div className="sk-column">{children}</div>
    </div>
  )
}

function Button({ children, primary, first, className = '', ...props }) {
  return (
    <button type="button" className={`sk-btn ${primary ? 'sk-btn-primary' : ''} ${className}`} data-first={first || undefined} {...props}>
      {children}
    </button>
  )
}

const ExitButton = ({ onExit }) =>
  onExit ? (
    <Button onClick={onExit}>
      <LogOut size={16} aria-hidden /> Exit
    </Button>
  ) : null

export function StartScreen({ progress, best, music, touch, onPlay, onStages, onMusic, onExit }) {
  return (
    <Screen label="Sticky Knife menu" className="sk-start">
      <h2 className="sk-logo">
        <span>STICKY</span>
        <span>KNIFE</span>
      </h2>
      <div className="sk-spacer" aria-hidden />
      <Button primary first className="sk-play" onClick={() => onPlay(1)}>
        <Play size={22} className="fill-current" aria-hidden /> Play
      </Button>
      <div className="sk-row">
        {progress.unlocked > 1 && (
          <Button onClick={() => onPlay(progress.unlocked)}>
            Stage {progress.unlocked} <ArrowRight size={16} aria-hidden />
          </Button>
        )}
        <Button onClick={onStages}>All stages</Button>
      </div>
      <div className="sk-row">
        <Button onClick={onMusic} aria-pressed={music}>
          <Music size={16} aria-hidden /> Music {music ? 'on' : 'off'}
        </Button>
        <ExitButton onExit={onExit} />
      </div>
      <p className="sk-stats">
        Best {best} · Highest stage {progress.highest} · <AppleIcon /> {progress.apples}
      </p>
      <p className="sk-hint">{touch ? 'Tap anywhere to throw. Never hit another knife.' : 'Click or press Space to throw. Never hit another knife.'}</p>
    </Screen>
  )
}

export function StageSelect({ unlocked, onPick, onBack }) {
  return (
    <Screen label="Choose a stage" className="sk-solid">
      <h2 className="sk-heading">STAGES</h2>
      <div className="sk-grid">
        {Array.from({ length: STAGE_COUNT }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`sk-stage ${n % STAGES_PER_GROUP === 0 ? 'sk-stage-boss' : ''}`}
            disabled={n > unlocked}
            data-first={n === unlocked || undefined}
            aria-label={`Stage ${n}${n % STAGES_PER_GROUP === 0 ? ', boss' : ''}${n > unlocked ? ', locked' : ''}`}
            onClick={() => onPick(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <Button onClick={onBack}>Back</Button>
    </Screen>
  )
}

export function PauseScreen({ sound, music, onResume, onRestart, onSound, onMusic, onMenu, onExit }) {
  return (
    <Screen label="Game paused" className="sk-shade">
      <h2 className="sk-heading">PAUSED</h2>
      <Button primary first onClick={onResume}>
        <Play size={18} className="fill-current" aria-hidden /> Resume
      </Button>
      <Button onClick={onRestart}>
        <RotateCcw size={16} aria-hidden /> Restart stage
      </Button>
      <div className="sk-row">
        <Button onClick={onSound} aria-pressed={sound}>
          {sound ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />} Sound {sound ? 'on' : 'off'}
        </Button>
        <Button onClick={onMusic} aria-pressed={music} disabled={!sound}>
          <Music size={16} aria-hidden /> Music {music ? 'on' : 'off'}
        </Button>
      </div>
      <div className="sk-row">
        <Button onClick={onMenu}>
          <Home size={16} aria-hidden /> Menu
        </Button>
        <ExitButton onExit={onExit} />
      </div>
    </Screen>
  )
}

export function CompleteScreen({ stage, score, apples, gained, bonus, onNext, onReplay, onMenu }) {
  const last = stage.number >= STAGE_COUNT
  return (
    <Screen label="Stage complete" className="sk-shade" delay={450}>
      <h2 className="sk-heading sk-gold">{last ? 'YOU BEAT THEM ALL!' : stage.boss ? 'BOSS DEFEATED!' : 'STAGE CLEAR!'}</h2>
      <p className="sk-sub">{last ? `All ${STAGE_COUNT} stages complete` : `Stage ${stage.number} complete`}</p>
      <dl className="sk-results">
        <div><dt>Score</dt><dd>{score}</dd></div>
        <div><dt>Apples</dt><dd><AppleIcon /> {apples}</dd></div>
      </dl>
      {(gained > 0 || bonus > 0) && (
        <p className="sk-sub">
          +{gained + bonus} <AppleIcon /> this stage{bonus > 0 ? ` (boss bonus ${bonus})` : ''}
        </p>
      )}
      {last ? (
        <Button primary first onClick={onReplay}>
          <RotateCcw size={18} aria-hidden /> Play again
        </Button>
      ) : (
        <Button primary first onClick={onNext}>
          Next stage <ArrowRight size={18} aria-hidden />
        </Button>
      )}
      <div className="sk-row">
        <Button onClick={onMenu}>
          <Home size={16} aria-hidden /> Menu
        </Button>
        <ShareScore slug="sticky-knife" result={`I cleared stage ${stage.number} with ${score} points`} className="sk-btn" label="Share" />
      </div>
    </Screen>
  )
}

export function GameOverScreen({ stage, score, best, isRecord, apples, onContinue, onRestart, onMenu, onExit }) {
  const short = CONTINUE_COST - apples
  return (
    <Screen label="Game over" className="sk-shade" delay={700}>
      <h2 className="sk-heading sk-red">GAME OVER</h2>
      <p className="sk-sub">Stage {stage}{isRecord ? ' · New best score!' : ''}</p>
      <dl className="sk-results">
        <div><dt>Score</dt><dd>{score}</dd></div>
        <div><dt>Best</dt><dd>{best}</dd></div>
      </dl>
      <Button primary first={short <= 0} onClick={onContinue} disabled={short > 0}>
        <Play size={18} className="fill-current" aria-hidden /> Continue · <AppleIcon /> {CONTINUE_COST}
      </Button>
      <p className="sk-hint">
        {short > 0 ? `Collect ${short} more ${short === 1 ? 'apple' : 'apples'} to continue.` : `You have ${apples} apples. Continue retries this stage and keeps your score.`}
      </p>
      <Button first={short > 0} onClick={onRestart}>
        <RotateCcw size={16} aria-hidden /> Restart
      </Button>
      <div className="sk-row">
        <Button onClick={onMenu}>
          <Home size={16} aria-hidden /> Menu
        </Button>
        <ShareScore slug="sticky-knife" result={`I scored ${score} and reached stage ${stage}`} className="sk-btn" label="Share" />
        <ExitButton onExit={onExit} />
      </div>
    </Screen>
  )
}
