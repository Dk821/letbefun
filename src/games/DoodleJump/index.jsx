import { useCallback, useEffect, useRef, useState } from 'react'
import { useBestScore, useSound } from '../../hooks/index.js'
import { soundStore, useStore } from '../../services/storage/index.js'
import { createAudio } from './audio.js'
import { PAPER, render } from './draw.js'
import { MAX_DRAG, MAX_VIEW_H, MAX_WORLD_W, MIN_VIEW_H, WORLD_W, createEngine, createInput } from './engine.js'
import { GameOverScreen, HudButtons, PauseScreen, StartScreen } from './Screens.jsx'

const SLUG = 'doodle-jump'
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' }
const DRAG_START = 8 // px a finger must travel before a hold turns into a drag
const DRAG_GAIN = 1.35
const MAX_DPR = 2.5
const FRAME = 5 // px taken by the border around the canvas
const PHONE = '(max-width: 639px), (pointer: coarse) and (max-height: 500px)' // the game takes the whole screen

/** World size with the same shape as the space available, so the canvas can fill it. */
function fieldSize(width, height) {
  const ratio = height / width
  if (ratio >= MIN_VIEW_H / WORLD_W) return { w: WORLD_W, h: Math.round(Math.min(MAX_VIEW_H, WORLD_W * ratio)) }
  return { h: MIN_VIEW_H, w: Math.round(Math.min(MAX_WORLD_W, MIN_VIEW_H / ratio)) }
}

function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const query = window.matchMedia(PHONE)
    const update = () => setPhone(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return phone
}

export default function DoodleJump({ onExit }) {
  const phone = usePhone()
  const [best, submit] = useBestScore(SLUG)
  const sound = useStore(soundStore)
  const click = useSound()
  const [status, setStatus] = useState('menu') // menu | playing | paused | over
  const [result, setResult] = useState({ score: 0, isRecord: false })
  const [size, setSize] = useState({ w: 0, h: 0 })
  const root = useRef(null)
  const box = useRef(null)
  const canvas = useRef(null)
  const live = useRef({}) // latest values for the loop and the event listeners
  const saved = useRef(true) // whether the current run's score is already stored

  const [{ engine, audio }] = useState(() => {
    const effects = createAudio()
    return {
      audio: effects,
      engine: createEngine({ onSound: effects.play, onGameOver: (score) => live.current.gameOver(score) }),
    }
  })

  /** Stores the score of the current run, at most once. */
  const commit = useCallback(() => {
    if (saved.current) return false
    saved.current = true
    const { score } = engine.state
    return score > 0 && submit(score)
  }, [engine, submit])

  const releaseInput = () => Object.assign(engine.input, createInput())

  const start = () => {
    commit()
    audio.unlock()
    saved.current = false
    engine.start()
    setStatus('playing')
  }
  const pause = useCallback(() => setStatus((s) => (s === 'playing' ? 'paused' : s)), [])
  const resume = () => {
    audio.unlock()
    releaseInput()
    setStatus('playing')
  }
  const toMenu = () => {
    commit()
    engine.toMenu()
    setStatus('menu')
  }
  const gameOver = (score) => {
    const isRecord = commit()
    releaseInput()
    setResult({ score, isRecord })
    setStatus('over')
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

  Object.assign(live.current, { status, best: best ?? 0, start, pause, resume, gameOver, click })

  // Canvas sizing (sharp on high-density screens) and the animation loop.
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d', { alpha: false })
    let scale = 1
    let fittedWidth = 0
    let raf = 0
    let last = performance.now()
    if (import.meta.env.DEV) el.engine = engine // for debugging in development only

    const draw = () => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      render(ctx, engine, live.current.best)
    }
    const fit = () => {
      const rect = box.current.getBoundingClientRect()
      const frame = window.matchMedia(PHONE).matches ? 0 : FRAME
      const width = rect.width - frame
      const height = rect.height - frame
      if (width <= 0 || height <= 0) return
      const field = fieldSize(width, height)
      engine.resize(field.h, field.w)
      fittedWidth = engine.width
      const k = Math.min(width / engine.width, height / engine.viewH)
      const css = { w: Math.floor(engine.width * k), h: Math.floor(engine.viewH * k) }
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      el.width = Math.round(css.w * dpr)
      el.height = Math.round(css.h * dpr)
      scale = el.width / engine.width
      setSize(css)
      draw()
    }
    const loop = (now) => {
      const dt = Math.max(0, (now - last) / 1000)
      last = now
      if (live.current.status !== 'paused') {
        engine.update(dt)
        // A new run may use a different field width than the last one.
        if (engine.width !== fittedWidth) fit()
        else draw()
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
  }, [engine])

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
      const action = KEYS[e.code]
      if (action && now === 'playing') {
        e.preventDefault()
        engine.input[action] = true
      } else if ((e.key === 'Enter' || e.code === 'Space') && e.target.tagName !== 'BUTTON' && (now === 'menu' || now === 'over')) {
        e.preventDefault()
        if (!e.repeat) live.current.start()
      }
    }
    const onKeyUp = (e) => {
      const action = KEYS[e.code]
      if (action) engine.input[action] = false
    }
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
    }
  }, [engine])

  // Touch and mouse: hold the left or right half to steer, or drag to move directly.
  useEffect(() => {
    const area = box.current
    let finger = null

    const onDown = (e) => {
      if (live.current.status !== 'playing' || finger || e.button > 0 || e.target.closest('button')) return
      e.preventDefault()
      root.current?.focus({ preventScroll: true })
      const r = area.getBoundingClientRect()
      finger = { id: e.pointerId, x: e.clientX, startX: e.clientX, dragging: false }
      engine.input.touch = e.clientX < r.left + r.width / 2 ? -1 : 1
      try {
        area.setPointerCapture(e.pointerId)
      } catch {
        /* the pointer is already gone */
      }
    }
    const onMove = (e) => {
      if (finger?.id !== e.pointerId || live.current.status !== 'playing') return
      if (!finger.dragging && Math.abs(e.clientX - finger.startX) > DRAG_START) {
        finger.dragging = true
        engine.input.touch = 0
      }
      if (finger.dragging) {
        const width = canvas.current.getBoundingClientRect().width || engine.width
        const moved = ((e.clientX - finger.x) / width) * engine.width * DRAG_GAIN
        engine.input.drag = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, engine.input.drag + moved))
      }
      finger.x = e.clientX
    }
    const onUp = (e) => {
      if (finger?.id !== e.pointerId) return
      finger = null
      engine.input.touch = 0
    }
    // iOS can still scroll or rubber-band the page despite touch-action, so block it while playing.
    const block = (e) => live.current.status === 'playing' && e.preventDefault()

    area.addEventListener('pointerdown', onDown)
    area.addEventListener('pointermove', onMove)
    area.addEventListener('pointerup', onUp)
    area.addEventListener('pointercancel', onUp)
    area.addEventListener('lostpointercapture', onUp)
    area.addEventListener('touchmove', block, { passive: false })
    return () => {
      area.removeEventListener('pointerdown', onDown)
      area.removeEventListener('pointermove', onMove)
      area.removeEventListener('pointerup', onUp)
      area.removeEventListener('pointercancel', onUp)
      area.removeEventListener('lostpointercapture', onUp)
      area.removeEventListener('touchmove', block)
    }
  }, [engine])

  // Pause when the tab is hidden, the window loses focus, or the player uses the page around the game.
  useEffect(() => {
    const onHidden = () => document.hidden && pause()
    const onOutside = (e) => !root.current?.contains(e.target) && pause()
    // Closing the page or leaving the game mid-run still keeps the score.
    document.addEventListener('visibilitychange', onHidden)
    document.addEventListener('pointerdown', onOutside)
    window.addEventListener('blur', pause)
    window.addEventListener('pagehide', commit)
    return () => {
      document.removeEventListener('visibilitychange', onHidden)
      document.removeEventListener('pointerdown', onOutside)
      window.removeEventListener('blur', pause)
      window.removeEventListener('pagehide', commit)
      commit()
      audio.close()
    }
  }, [audio, commit, pause])

  useEffect(() => {
    if (status === 'playing') root.current?.focus({ preventScroll: true })
    if (status === 'paused') {
      releaseInput()
      audio.suspend()
    }
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  const playing = status === 'playing'
  // Full screen covers the page's own game bar, so the menus offer the way out.
  const exit = phone ? onExit : undefined

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`flex focus-visible:!outline-none ${phone ? 'fixed inset-0 z-20' : 'h-full min-h-[24rem] w-full short:min-h-[14rem]'} ${playing ? 'no-select touch-none overscroll-none' : ''}`}
      style={phone ? { background: PAPER, padding: 'env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)' } : undefined}
      onContextMenu={(e) => playing && e.preventDefault()}
    >
      <div ref={box} className={`relative min-h-0 flex-1 ${playing ? 'touch-none' : ''}`}>
        <div className="absolute inset-0 grid place-items-center">
          <div
            className={`relative overflow-hidden ${phone ? '' : 'rounded-2xl border-[2.5px] border-[#1d1b18] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] dark:border-[#8d8577]'}`}
            style={{ width: size.w || undefined, height: size.h || undefined, background: PAPER, boxSizing: 'content-box' }}
          >
            <canvas ref={canvas} className={`block h-full w-full ${playing ? 'touch-none' : ''}`} role="img" aria-label="Doodle Jump game field" />
            {playing && <HudButtons sound={sound} onSound={toggleSound} onPause={pause} />}
            {status === 'menu' && <StartScreen onExit={exit} best={best ?? 0} sound={sound} onSound={toggleSound} onPlay={start} />}
            {status === 'paused' && <PauseScreen onExit={exit} sound={sound} onSound={toggleSound} onResume={resume} onRestart={start} onMenu={toMenu} />}
            {status === 'over' && <GameOverScreen onExit={exit} score={result.score} best={Math.max(best ?? 0, result.score)} isRecord={result.isRecord} onRestart={start} onMenu={toMenu} />}
          </div>
        </div>
      </div>
    </div>
  )
}
