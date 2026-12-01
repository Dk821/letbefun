import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useBestScore } from '../../hooks/index.js'
import buildControls from './Controls.jsx'
import { createRenderer } from './draw.js'
import { createEngine } from './engine.js'
import { BORDER, computeLayout } from './layout.js'
import Logo from './Logo.jsx'
import { HoldBox, KeyHelp, NextBox, Stats } from './Panels.jsx'
import { GameOverScreen, LevelUp, PauseScreen, StartScreen } from './Screens.jsx'
import './tetris.css'

const SLUG = 'tetris'
const MAX_DPR = 3
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowDown: 'soft', KeyS: 'soft',
  ArrowUp: 'cw', KeyX: 'cw',
  KeyZ: 'ccw',
  Space: 'hard',
  KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold',
}
const TAP = 10 // px of travel still counted as a tap
const FLICK = 0.65 // px per millisecond that turns a downward swipe into a hard drop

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

export default function Tetris() {
  const [best, submit] = useBestScore(SLUG)
  const touch = useMedia('(pointer: coarse)')
  const [{ engine, bus }] = useState(() => {
    const bus = { change: () => {} }
    return { bus, engine: createEngine({ onChange: () => bus.change() }) }
  })
  // The component only re-renders when something outside the board changes.
  const [view, setView] = useState(() => engine.snapshot())
  const [size, setSize] = useState({ w: 0, h: 0 })
  const root = useRef(null)
  const board = useRef(null)
  const renderer = useRef(null)
  const bestAtStart = useRef(0)

  const { phase } = view
  const playing = phase === 'playing' || phase === 'levelup'
  const layout = size.w ? computeLayout(size.w, size.h, touch) : null

  useEffect(() => {
    bus.change = () => setView(engine.snapshot())
    return () => {
      bus.change = () => {}
    }
  }, [engine, bus])

  const start = useCallback(() => {
    bestAtStart.current = best ?? 0
    engine.start()
  }, [engine, best])
  const pause = useCallback(() => engine.pause(), [engine])

  // Saved as the score grows, so leaving mid-game keeps it.
  useEffect(() => {
    if (view.score > 0) submit(view.score)
  }, [view.score, submit])

  useLayoutEffect(() => {
    const el = root.current
    const measure = () => {
      const w = el.clientWidth - 8
      const h = el.clientHeight - 8
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // The board is recreated when the arrangement changes (e.g. the phone is turned).
  const mode = layout?.mode
  const cell = layout?.cell
  useLayoutEffect(() => {
    const canvas = board.current
    if (!canvas) return
    if (renderer.current?.canvas !== canvas) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      renderer.current = { canvas, ...createRenderer(canvas, { calm }) }
      if (import.meta.env.DEV) canvas.engine = engine // for debugging in development only
    }
    renderer.current.resize(Math.round(cell * Math.min(window.devicePixelRatio || 1, MAX_DPR)))
    renderer.current.render(engine)
  }, [engine, mode, cell, view])

  // The one game loop. It only exists while a game is running.
  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(Math.max(0, now - last), 100) // never jump ahead after a stall
      last = now
      engine.update(dt)
      renderer.current?.render(engine, dt)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [engine, playing])

  // Keyboard. Capture phase, so Escape pauses the game before the page's "close game" shortcut sees it.
  const live = useRef({})
  Object.assign(live.current, { phase, start })
  useEffect(() => {
    const ours = (e) => e.target === document.body || root.current?.contains(e.target)
    const keysDown = new Set()
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const now = engine.snapshot().phase
      const inGame = now === 'playing' || now === 'levelup'
      if (e.key === 'Escape' || (e.code === 'KeyP' && ours(e))) {
        if (!inGame && now !== 'paused') return
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) engine[inGame ? 'pause' : 'resume']()
        return
      }
      if (!ours(e)) return
      if (e.key === 'Enter' && (now === 'ready' || now === 'over') && e.target.tagName !== 'BUTTON') {
        e.preventDefault()
        if (!e.repeat) live.current.start()
        return
      }
      const action = KEYS[e.code]
      if (!action) return
      if (!inGame) {
        if (now === 'over' && action === 'hard') e.preventDefault()
        return
      }
      e.preventDefault()
      if (e.repeat) return // the engine does its own repeating
      keysDown.add(e.code)
      if (action === 'left') engine.press(-1)
      else if (action === 'right') engine.press(1)
      else if (action === 'soft') engine.softDrop(true)
      else if (action === 'cw') engine.rotate(1)
      else if (action === 'ccw') engine.rotate(-1)
      else if (action === 'hard') engine.hardDrop()
      else engine.holdPiece()
    }
    const onKeyUp = (e) => {
      if (!keysDown.delete(e.code)) return
      e.preventDefault()
      const action = KEYS[e.code]
      // Two keys can share an action; only let go once both are up.
      if ([...keysDown].some((code) => KEYS[code] === action)) return
      if (action === 'left') engine.release(-1)
      else if (action === 'right') engine.release(1)
      else if (action === 'soft') engine.softDrop(false)
    }
    const forget = () => keysDown.clear() // key-up events are lost while the window is away
    window.addEventListener('blur', forget)
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    return () => {
      window.removeEventListener('blur', forget)
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('keyup', onKeyUp, true)
    }
  }, [engine])

  // Swipes on the board: drag sideways or down to move, tap to rotate, flick down to drop, swipe up to hold.
  useEffect(() => {
    const area = board.current
    if (!area) return
    let swipe = null
    const onDown = (e) => {
      if (e.pointerType === 'mouse' || engine.snapshot().phase !== 'playing') return
      e.preventDefault()
      swipe = { id: e.pointerId, piece: engine.state.piece?.id, x: e.clientX, y: e.clientY, anchorX: e.clientX, anchorY: e.clientY, at: e.timeStamp, trail: [[e.clientY, e.timeStamp]], axis: null }
    }
    const onMove = (e) => {
      if (swipe?.id !== e.pointerId) return
      // A gesture belongs to the piece it began on.
      if (engine.state.piece?.id !== swipe.piece) return
      swipe.trail.push([e.clientY, e.timeStamp])
      while (swipe.trail.length > 2 && e.timeStamp - swipe.trail[0][1] > 90) swipe.trail.shift()
      const dx = e.clientX - swipe.x
      const dy = e.clientY - swipe.y
      if (!swipe.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < TAP) return
        swipe.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      }
      const step = Math.max(16, area.clientWidth / 10)
      if (swipe.axis === 'x') {
        while (Math.abs(e.clientX - swipe.anchorX) >= step) {
          const dir = Math.sign(e.clientX - swipe.anchorX)
          engine.move(dir)
          swipe.anchorX += dir * step
        }
      } else {
        while (e.clientY - swipe.anchorY >= step) {
          engine.softStep()
          swipe.anchorY += step
        }
      }
    }
    const onUp = (e) => {
      if (swipe?.id !== e.pointerId) return
      const { piece, x, y, at, trail, axis } = swipe
      swipe = null
      if (e.type === 'pointercancel' || engine.state.piece?.id !== piece) return
      const dx = e.clientX - x
      const dy = e.clientY - y
      if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) < TAP) {
        if (e.timeStamp - at < 350) engine.rotate(1)
        return
      }
      if (axis !== 'y') return
      const [fromY, fromTime] = trail[0]
      const recent = (e.clientY - fromY) / Math.max(16, e.timeStamp - fromTime)
      // A short, quick swipe also counts, even if the finger rested a moment before lifting.
      const quick = e.timeStamp - at < 260 && dy / Math.max(16, e.timeStamp - at) > FLICK
      if (dy > 40 && (recent > FLICK || quick)) engine.hardDrop()
      else if (dy < -40) engine.holdPiece()
    }
    area.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      area.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [engine, mode])

  // iOS can still scroll or rubber-band the page despite touch-action, so block it while playing.
  useEffect(() => {
    const el = root.current
    const block = (e) => {
      const now = engine.snapshot().phase
      if ((now === 'playing' || now === 'levelup') && e.cancelable) e.preventDefault()
    }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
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

  // Turning the device swaps the buttons under the player's thumbs: stop and let them settle.
  const lastMode = useRef(null)
  useEffect(() => {
    if (!mode) return
    if (lastMode.current && lastMode.current !== mode) pause()
    lastMode.current = mode
  }, [mode, pause])

  useEffect(() => {
    if (playing) root.current?.focus({ preventScroll: true })
  }, [playing])

  const controls = layout && layout.mode !== 'wide' ? buildControls({ engine, onPause: pause, layout, canHold: view.canHold }) : {}

  let stage = null
  if (layout) {
    const wide = layout.mode === 'wide'
    const portrait = layout.mode === 'portrait'
    const sideStyle = { width: layout.side, height: layout.boardHeight + BORDER * 2, gap: layout.gap }
    const stats = <Stats score={view.score} lines={view.lines} level={view.level} row={portrait} />
    stage = (
      <div className="tetris-stage" style={{ gap: layout.gap, padding: 4 }}>
        {layout.title > 0 && <Logo className="block shrink-0" style={{ height: layout.title }} />}
        {portrait && (
          <div className="shrink-0" style={{ width: Math.min(layout.width, layout.boardWidth + layout.side * 2 + layout.gap * 2 + BORDER * 2) }}>
            {stats}
          </div>
        )}
        <div className={`tetris-row ${layout.mode === 'landscape' ? 'w-full !justify-between' : ''}`} style={{ gap: layout.gap }}>
          {controls.left}
          <div className="tetris-row" style={{ gap: layout.gap }}>
            <div className="tetris-side" style={sideStyle}>
              <HoldBox type={view.hold} canHold={view.canHold} layout={layout} />
              {!portrait && <div className="mt-auto">{stats}</div>}
            </div>
            <div className="tetris-frame">
              <canvas ref={board} style={{ width: layout.boardWidth, height: layout.boardHeight }} role="img" aria-label="Tetris board" />
              {phase === 'levelup' && <LevelUp level={view.level} />}
            </div>
            <div className="tetris-side" style={sideStyle}>
              <NextBox types={view.next} layout={layout} />
            </div>
          </div>
          {controls.right}
        </div>
        {controls.bottom}
        {wide && (
          <div className="grid shrink-0 place-items-center" style={{ minHeight: layout.help - layout.gap }}>
            <KeyHelp />
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={`tetris dark relative h-full w-full overflow-hidden rounded-2xl focus-visible:!outline-none ${touch ? 'min-h-[27rem] short:min-h-[15rem]' : 'min-h-[30rem] short:min-h-[18rem]'} ${playing ? 'tetris-playing' : ''}`}
      style={{ '--game': '#ffd426', '--cell': `${cell || 20}px` }}
      onContextMenu={(e) => playing && e.preventDefault()}
    >
      {stage}
      <p className="sr-only" aria-live="polite">
        {view.lines > 0 ? `${view.lines} lines, score ${view.score}, level ${view.level}` : ''}
      </p>
      {phase === 'ready' && <StartScreen best={best ?? 0} touch={touch} onPlay={start} />}
      {phase === 'paused' && <PauseScreen onResume={() => engine.resume()} onRestart={start} onMenu={() => engine.reset()} />}
      {phase === 'over' && (
        <GameOverScreen
          score={view.score}
          lines={view.lines}
          level={view.level}
          best={Math.max(best ?? 0, view.score)}
          isRecord={view.score > bestAtStart.current}
          onRestart={start}
          onMenu={() => engine.reset()}
        />
      )}
    </div>
  )
}
