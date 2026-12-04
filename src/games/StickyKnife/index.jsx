// Sticky Knife: React owns the screens, input and saved progress; engine.js owns the game.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useBestScore, useGameData } from '../../hooks/index.js'
import { soundStore, useStore } from '../../services/storage/index.js'
import { createAudio } from './audio.js'
import { createRenderer } from './draw.js'
import { createEngine } from './engine.js'
import { STAGE_COUNT } from './levels.js'
import { CONTINUE_COST, CompleteScreen, GameOverScreen, HudButtons, PauseScreen, StageSelect, StartScreen } from './Screens.jsx'
import './sticky.css'

const SLUG = 'sticky-knife'
const MAX_DPR = 2
const BOSS_BONUS = 3
const PORTRAIT = 0.62 // widest the play field gets, as width / height
const PHONE = '(max-width: 639px), (pointer: coarse) and (max-height: 500px)' // the game takes the whole screen
const NEW_PROGRESS = { unlocked: 1, highest: 1, apples: 0 }

const isCount = (n) => Number.isInteger(n) && n >= 0
const isStageNumber = (n) => isCount(n) && n >= 1 && n <= STAGE_COUNT
const validProgress = (v) => !!v && isStageNumber(v.unlocked) && isStageNumber(v.highest) && isCount(v.apples)

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

export default function StickyKnife({ onExit }) {
  const phone = useMedia(PHONE)
  const touch = useMedia('(pointer: coarse)')
  const sound = useStore(soundStore)
  const [music, setMusic] = useGameData(SLUG, 'music', false, (v) => typeof v === 'boolean')
  const [progress, setProgress, progressStore] = useGameData(SLUG, 'progress', NEW_PROGRESS, validProgress)
  const [best, submit] = useBestScore(SLUG)

  const [{ engine, audio, bus }] = useState(() => {
    const bus = { event: () => {} }
    return { bus, audio: createAudio(), engine: createEngine({ onEvent: (name, data) => bus.event(name, data) }) }
  })
  const snapshot = useCallback(() => {
    const { phase, stage, score } = engine.state
    return { phase, stage, score }
  }, [engine])
  const [view, setView] = useState(snapshot)
  const [paused, setPaused] = useState(false)
  const [picking, setPicking] = useState(false)
  const [frame, setFrame] = useState({ w: 0, h: 0, unit: 1 })

  const root = useRef(null)
  const area = useRef(null)
  const canvas = useRef(null)
  const renderer = useRef(null)
  const run = useRef({ bestAtStart: 0, gained: 0, bonus: 0 })

  const { phase, stage, score } = view
  const playing = phase === 'playing' && !paused
  const busy = phase === 'playing' || phase === 'clearing' || phase === 'failing'

  const draw = useCallback(() => renderer.current?.render(engine, { apples: progressStore.get().apples }), [engine, progressStore])

  // Everything the engine reports: sounds, effects, saved progress and screen changes.
  useEffect(() => {
    bus.event = (name, data) => {
      renderer.current?.handle(engine, name, data)
      const s = engine.state
      if (name === 'stage') {
        run.current.gained = 0
        run.current.bonus = 0
      } else if (name === 'apple') {
        run.current.gained += 1
        setProgress((p) => ({ ...p, apples: p.apples + 1 }))
        submit(s.score)
      } else if (name === 'stick') {
        submit(s.score)
      } else if (name === 'phase') {
        if (data === 'playing') {
          // The menu also loads a stage for its background, so progress is recorded only on play.
          setProgress((p) => (s.stage.number > p.highest ? { ...p, highest: s.stage.number } : p))
        } else if (data === 'clearing') {
          // Saved straight away, so leaving during the animation keeps the unlock.
          const bonus = s.stage.boss ? BOSS_BONUS : 0
          run.current.bonus = bonus
          const next = Math.min(STAGE_COUNT, s.stage.number + 1)
          setProgress((p) => ({ ...p, unlocked: Math.max(p.unlocked, next), apples: p.apples + bonus }))
        } else if (data === 'complete' || data === 'over') {
          audio.play(data)
        }
        setView(snapshot())
        return
      }
      audio.play(name)
      setView(snapshot())
    }
    return () => {
      bus.event = () => {}
    }
  }, [engine, audio, bus, snapshot, setProgress, submit])

  useEffect(() => () => audio.close(), [audio])
  useEffect(() => {
    audio.music(music && sound && busy && !paused)
  }, [audio, music, sound, busy, paused])

  const focusGame = () => root.current?.focus({ preventScroll: true })
  const enter = () => {
    audio.unlock()
    setPaused(false)
    setPicking(false)
    focusGame()
  }
  const start = (number) => {
    enter()
    run.current.bestAtStart = best ?? 0
    engine.start(number)
  }
  const next = () => {
    enter()
    engine.nextStage()
  }
  const continueRun = () => {
    if (engine.state.phase !== 'over' || progressStore.get().apples < CONTINUE_COST) return
    enter()
    setProgress((p) => ({ ...p, apples: p.apples - CONTINUE_COST }))
    engine.continueStage()
  }
  const toMenu = () => {
    setPaused(false)
    setPicking(false)
    engine.toMenu()
  }
  const pause = useCallback(() => {
    if (engine.state.phase === 'playing') setPaused(true)
  }, [engine])
  const resume = () => {
    audio.unlock()
    setPaused(false)
    focusGame()
  }
  const toggleSound = () => {
    const on = !soundStore.get()
    soundStore.set(on)
    if (on) {
      audio.unlock()
      setTimeout(() => audio.play('click'), 30)
    }
    if (playing) focusGame()
  }
  const toggleMusic = () => {
    audio.unlock()
    setMusic((m) => !m)
  }
  const throwKnife = () => {
    audio.unlock()
    engine.throwKnife()
  }

  // The canvas keeps a portrait shape and is sharp on high-density screens.
  useLayoutEffect(() => {
    const el = area.current
    renderer.current = createRenderer(canvas.current, { calm: window.matchMedia('(prefers-reduced-motion: reduce)').matches })
    if (import.meta.env.DEV) canvas.current.engine = engine // for debugging in development only
    const measure = () => {
      const h = el.clientHeight
      const w = Math.min(el.clientWidth, Math.round(h * PORTRAIT))
      if (!w || !h) return
      const unit = renderer.current.resize(w, h, Math.min(window.devicePixelRatio || 1, MAX_DPR))
      draw()
      setFrame((f) => (f.w === w && f.h === h ? f : { w, h, unit }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    document.fonts?.ready.then(draw)
    return () => observer.disconnect()
  }, [engine, draw])

  // The one game loop. It stops while paused.
  useEffect(() => {
    if (paused) {
      draw()
      return
    }
    let raf = 0
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(Math.max(0, now - last) / 1000, 0.1) // never jump ahead after a stall
      last = now
      engine.update(dt)
      renderer.current.update(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [engine, paused, draw])

  // Keyboard. Capture phase, so Escape pauses the game before the page's "close game" shortcut sees it.
  const live = useRef({})
  Object.assign(live.current, { paused, picking, throwKnife, resume })
  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const ours = e.target === document.body || root.current?.contains(e.target)
      const now = engine.state.phase
      if (e.key === 'Escape' || (e.code === 'KeyP' && ours)) {
        if (live.current.picking && e.key === 'Escape') setPicking(false)
        else if (now === 'playing') {
          if (!e.repeat) live.current.paused ? live.current.resume() : setPaused(true)
        } else return
        e.preventDefault()
        e.stopPropagation()
        return
      }
      if (!ours || !['Space', 'ArrowUp', 'Enter'].includes(e.code)) return
      if (e.target.tagName === 'BUTTON' && e.code !== 'ArrowUp') {
        if (e.repeat) e.preventDefault() // a held key must not click through screen after screen
        return
      }
      if (now === 'idle') return
      e.preventDefault()
      if (!e.repeat && now === 'playing' && !live.current.paused) live.current.throwKnife()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [engine])

  // Pause when the tab is hidden, the window loses focus, or the player uses the page around the game.
  useEffect(() => {
    const onHidden = () => document.hidden && pause()
    const onOutside = (e) => !root.current?.contains(e.target) && pause()
    document.addEventListener('visibilitychange', onHidden)
    document.addEventListener('pointerdown', onOutside)
    window.addEventListener('blur', pause)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      document.removeEventListener('pointerdown', onOutside)
      window.removeEventListener('blur', pause)
    }
  }, [pause])

  // iOS can still scroll or rubber-band the page despite touch-action, so block it while playing.
  useEffect(() => {
    const el = root.current
    const block = (e) => {
      if (engine.state.phase === 'playing' && !live.current.paused && e.cancelable) e.preventDefault()
    }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
  }, [engine])

  const onPointerDown = (e) => {
    if (!playing || e.button > 0 || e.target.closest('button')) return
    e.preventDefault()
    focusGame()
    throwKnife()
  }

  const menu = phase === 'idle'
  const bestScore = Math.max(best ?? 0, score)

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`sk dark ${phone ? 'sk-full' : ''} ${playing ? 'sk-playing' : ''}`}
      onPointerDown={onPointerDown}
      onContextMenu={(e) => busy && e.preventDefault()}
    >
      <div ref={area} className="sk-area">
        <div className="sk-frame" style={{ width: frame.w || '100%', height: frame.h || '100%', '--u': `${frame.unit}px` }}>
          <canvas ref={canvas} style={{ width: frame.w, height: frame.h }} role="img" aria-label="Sticky Knife play field. Tap, click or press Space to throw a knife." />
          {!menu && <HudButtons sound={sound} onSound={toggleSound} onPause={pause} showPause={playing} />}
          {menu && !picking && (
            <StartScreen progress={progress} best={best ?? 0} music={music} touch={touch} onPlay={start} onStages={() => setPicking(true)} onMusic={toggleMusic} onExit={onExit} />
          )}
          {menu && picking && <StageSelect unlocked={progress.unlocked} onPick={start} onBack={() => setPicking(false)} />}
          {paused && phase === 'playing' && (
            <PauseScreen sound={sound} music={music} onResume={resume} onRestart={() => start(stage.number)} onSound={toggleSound} onMusic={toggleMusic} onMenu={toMenu} onExit={onExit} />
          )}
          {phase === 'complete' && (
            <CompleteScreen stage={stage} score={score} apples={progress.apples} gained={run.current.gained} bonus={run.current.bonus} onNext={next} onReplay={() => start(1)} onMenu={toMenu} />
          )}
          {phase === 'over' && (
            <GameOverScreen
              stage={stage.number}
              score={score}
              best={bestScore}
              isRecord={score > run.current.bestAtStart}
              apples={progress.apples}
              onContinue={continueRun}
              onRestart={() => start(1)}
              onMenu={toMenu}
              onExit={onExit}
            />
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {menu ? '' : `Stage ${stage.number}. Score ${score}.`}
      </p>
    </div>
  )
}
