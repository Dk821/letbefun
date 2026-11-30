import { useCallback, useEffect, useRef, useState } from 'react'
import { useBestScore, useSound } from '../../hooks/index.js'
import { soundStore, useStore } from '../../services/storage/index.js'
import { createAudio } from './audio.js'
import { HEIGHT, WIDTH, render } from './draw.js'
import { createEngine } from './engine.js'
import { CompleteScreen, DPad, GameOverScreen, HelpScreen, PauseButton, PauseScreen, SoundButton, StartScreen } from './Screens.jsx'

const SLUG = 'maze-muncher'
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowLeft: 'left', KeyA: 'left', ArrowDown: 'down', KeyS: 'down', ArrowRight: 'right', KeyD: 'right' }
const SWIPE = 18 // px
const MAX_DPR = 3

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

export default function MazeMuncher() {
  const [best, submit] = useBestScore(SLUG)
  const sound = useStore(soundStore)
  const click = useSound()
  const touch = useMedia('(pointer: coarse)')
  const landscape = useMedia('(orientation: landscape)')
  const [status, setStatus] = useState('menu') // menu | help | playing | paused | complete | over
  const [result, setResult] = useState({ score: 0, level: 1, isRecord: false })
  const [size, setSize] = useState({ w: 0, h: 0 })
  const root = useRef(null)
  const box = useRef(null)
  const canvas = useRef(null)
  const live = useRef({}) // latest values for the loop and the event listeners
  const record = useRef(false) // whether this run has beaten the high score

  const [{ engine, audio }] = useState(() => {
    const effects = createAudio()
    return {
      audio: effects,
      engine: createEngine({ onSound: effects.play, onEvent: (event) => live.current.event(event) }),
    }
  })

  /** Keeps the high score up to date. Only ever raises it, so repeating it is harmless. */
  const commit = useCallback(() => {
    const { score } = engine.state
    if (score > 0 && submit(score)) record.current = true
  }, [engine, submit])

  const start = () => {
    commit()
    record.current = false
    audio.unlock()
    engine.start()
    setStatus('playing')
  }
  const pause = useCallback(() => setStatus((s) => (s === 'playing' ? 'paused' : s)), [])
  const resume = () => {
    audio.unlock()
    setStatus('playing')
  }
  const nextLevel = () => {
    audio.unlock()
    engine.nextLevel()
    setStatus('playing')
  }
  const toMenu = () => {
    commit()
    engine.toMenu()
    setStatus('menu')
  }
  const turn = useCallback((dir) => engine.turn(dir), [engine])
  const onEvent = (event) => {
    commit()
    setResult({ ...event, isRecord: record.current })
    setStatus(event.type === 'over' ? 'over' : 'complete')
  }
  const toggleSound = () => {
    const on = !soundStore.get()
    soundStore.set(on)
    if (on) {
      audio.unlock()
      setTimeout(() => live.current.click('pop'), 0) // after the setting has been applied
    }
    if (status === 'playing') root.current?.focus({ preventScroll: true })
  }

  Object.assign(live.current, { status, best: best ?? 0, start, pause, resume, nextLevel, click, event: onEvent })

  // Canvas sizing (sharp on high-density screens) and the animation loop.
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d', { alpha: false })
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The picture is drawn at a whole-number scale, then fitted to the canvas, so tiles never show seams.
    const buffer = document.createElement('canvas')
    const art = buffer.getContext('2d', { alpha: false })
    let zoom = 1
    let raf = 0
    let last = performance.now()
    if (import.meta.env.DEV) el.engine = engine // for debugging in development only

    const draw = () => {
      art.setTransform(zoom, 0, 0, zoom, 0, 0)
      art.imageSmoothingEnabled = false
      render(art, engine, live.current.best, calm)
      ctx.imageSmoothingEnabled = el.width !== buffer.width
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(buffer, 0, 0, el.width, el.height)
    }
    const fit = () => {
      const { width, height } = box.current.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const exact = Math.min(width / WIDTH, height / HEIGHT) * dpr
      // Whole device pixels per game pixel look crispest; use them unless that wastes much space.
      const whole = Math.floor(exact)
      const scale = whole >= 1 && whole / exact > 0.9 ? whole : exact
      zoom = Math.ceil(scale)
      buffer.width = WIDTH * zoom
      buffer.height = HEIGHT * zoom
      el.width = Math.round(WIDTH * scale)
      el.height = Math.round(HEIGHT * scale)
      setSize({ w: el.width / dpr, h: el.height / dpr })
      draw()
    }
    const loop = (now) => {
      const dt = Math.max(0, (now - last) / 1000)
      last = now
      if (live.current.status === 'playing') {
        engine.update(dt)
        // The score board is drawn on the canvas, so React only re-renders when a screen changes.
        audio.music(engine.state.phase === 'playing')
        draw()
      } else if (live.current.status !== 'paused') {
        audio.music(false)
        draw()
      }
      raf = requestAnimationFrame(loop)
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box.current)
    window.addEventListener('resize', fit) // also covers a change of pixel density
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [engine, audio])

  // Keyboard. Capture phase, so Escape pauses the game before the page's "close game" shortcut sees it.
  useEffect(() => {
    const ours = (e) => e.target === document.body || root.current?.contains(e.target)
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const { status: now } = live.current
      if (e.key === 'Escape' || (e.code === 'KeyP' && ours(e))) {
        if (now !== 'playing' && now !== 'paused') return
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) live.current[now === 'playing' ? 'pause' : 'resume']()
        return
      }
      if (!ours(e)) return
      if (KEYS[e.code] && now === 'playing') {
        e.preventDefault()
        engine.turn(KEYS[e.code])
      } else if ((e.key === 'Enter' || e.code === 'Space') && e.target.tagName !== 'BUTTON') {
        const action = { menu: 'start', over: 'start', complete: 'nextLevel' }[now]
        if (!action) return
        e.preventDefault()
        if (!e.repeat) live.current[action]()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [engine])

  // Swiping anywhere on the playing field steers too.
  useEffect(() => {
    const area = box.current
    let finger = null
    const onDown = (e) => {
      if (live.current.status !== 'playing' || e.pointerType === 'mouse') return
      finger = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const onMove = (e) => {
      if (finger?.id !== e.pointerId) return
      const dx = e.clientX - finger.x
      const dy = e.clientY - finger.y
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return
      engine.turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
      finger = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const onUp = () => {
      finger = null
    }
    // iOS can still scroll or rubber-band the page despite touch-action, so block it while playing.
    const el = root.current
    const block = (e) => live.current.status === 'playing' && e.preventDefault()
    area.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('touchmove', block, { passive: false })
    return () => {
      area.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('touchmove', block)
    }
  }, [engine])

  // Pause when the tab is hidden, the window loses focus, or the player uses the page around the game.
  useEffect(() => {
    const onHidden = () => document.hidden && pause()
    const onOutside = (e) => !root.current?.contains(e.target) && pause()
    document.addEventListener('visibilitychange', onHidden)
    document.addEventListener('pointerdown', onOutside)
    window.addEventListener('blur', pause)
    window.addEventListener('pagehide', commit)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      document.removeEventListener('pointerdown', onOutside)
      window.removeEventListener('blur', pause)
      window.removeEventListener('pagehide', commit)
      commit() // leaving mid-run still keeps the score
      audio.close()
    }
  }, [audio, commit, pause])

  useEffect(() => {
    if (status === 'playing') root.current?.focus({ preventScroll: true })
    if (status === 'paused') {
      commit()
      audio.suspend()
    }
  }, [status, audio, commit])

  const playing = status === 'playing'
  const side = landscape && touch // controls beside the maze, so it stays as large as possible
  const controls = side
    ? 'grid w-52 grid-cols-2 content-center justify-items-center gap-3'
    : `flex items-center gap-3 ${touch ? 'justify-between px-3 pb-2' : 'justify-center pb-1'}`

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`dark relative flex h-full min-h-[24rem] w-full gap-2 rounded-2xl bg-black p-1 focus-visible:!outline-none short:min-h-[14rem] ${side ? 'flex-row' : 'flex-col'} ${playing ? 'no-select touch-none overscroll-none' : ''}`}
      style={{ '--game': '#ffe22e' }}
      onContextMenu={(e) => playing && e.preventDefault()}
    >
      <div ref={box} className="relative min-h-0 min-w-0 flex-1">
        <div className="absolute inset-0 grid place-items-center">
          <canvas ref={canvas} className="block [image-rendering:pixelated]" style={{ width: size.w, height: size.h }} role="img" aria-label="Maze Muncher game field" />
        </div>
      </div>
      {/* Stays in place on every screen so the maze does not change size. */}
      <div className={`shrink-0 ${playing ? '' : 'invisible'} ${controls}`}>
        {touch ? (
          // Portrait: pause, pad, sound across the bottom. Landscape: both buttons above the pad.
          <>
            <PauseButton onPause={pause} className={`size-12 ${side ? 'col-start-1 row-start-1 justify-self-end' : ''}`} />
            <DPad onTurn={turn} className={side ? 'col-span-2 row-start-2 w-[min(100%,58dvh)]' : 'w-[clamp(9.5rem,min(56vw,27dvh),15rem)]'} />
            <SoundButton on={sound} onToggle={toggleSound} className={`grid size-12 place-items-center ${side ? 'col-start-2 row-start-1 justify-self-start' : ''}`} />
          </>
        ) : (
          <>
            <PauseButton onPause={pause} />
            <SoundButton on={sound} onToggle={toggleSound} />
          </>
        )}
      </div>

      {status === 'menu' && <StartScreen best={best ?? 0} sound={sound} onSound={toggleSound} onPlay={start} onHelp={() => setStatus('help')} />}
      {status === 'help' && <HelpScreen onBack={() => setStatus('menu')} onPlay={start} />}
      {status === 'paused' && <PauseScreen sound={sound} onSound={toggleSound} onResume={resume} onRestart={start} onMenu={toMenu} />}
      {status === 'complete' && <CompleteScreen level={result.level} score={result.score} onNext={nextLevel} />}
      {status === 'over' && <GameOverScreen score={result.score} level={result.level} best={Math.max(best ?? 0, result.score)} isRecord={result.isRecord} onRestart={start} onMenu={toMenu} />}
    </div>
  )
}
