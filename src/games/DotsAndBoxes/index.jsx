import { Bot, FilePlus2, Play, RotateCcw, Trophy, Users, Volume2, VolumeX, X, Zap } from 'lucide-react'
import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { ShareScore, Stat } from '../../components/ui.jsx'
import { useGameData, useSound } from '../../hooks/index.js'
import { soundStore, useStore } from '../../services/storage/index.js'
import { chooseMove, DIFFICULTIES } from './ai.js'
import Board from './Board.jsx'
import { applyMove, createGame, SIZE_KEYS, SIZES } from './engine.js'
import './dots.css'

const SLUG = 'dots-and-boxes'

/** How long the computer "thinks" before each move. Change a value here to tune the pace. */
const CPU_DELAYS = { fast: 300, normal: 650, slow: 1100 }
const CHAIN_DELAY_FACTOR = 0.6 // follow-up moves in a chain come a little quicker
const DEFAULTS = { mode: 'cpu', size: 'small', difficulty: 'medium', speed: 'normal' } // used by Quick Game

const initialSettings = { ...DEFAULTS, size: 'medium' }
const validSettings = (v) =>
  v && ['cpu', '2p'].includes(v.mode) && v.size in SIZES && DIFFICULTIES.includes(v.difficulty) && v.speed in CPU_DELAYS
const initialStats = { played: 0, wins: 0, losses: 0, draws: 0, twoPlayer: 0, best: {} }
const validStats = (v) => v && typeof v.played === 'number' && v.best && typeof v.best === 'object'

const cap = (s) => s[0].toUpperCase() + s.slice(1)

// ---- game state -------------------------------------------------------------------------------

const freshRound = (settings, id) => ({ game: createGame(SIZES[settings.size].dots), last: null, id })

function reducer(state, action) {
  if (action.type === 'new') return freshRound(action.settings, state.id + 1)
  if (action.type === 'move') {
    const res = applyMove(state.game, action.edge)
    if (!res.valid) return state
    return { ...state, game: res.state, last: { edge: action.edge, player: state.game.turn, captured: res.completed.length, n: state.game.moves } }
  }
  return state
}

// ---- small pieces -----------------------------------------------------------------------------

function Chips({ label, value, options, onChange }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map(([key, text]) => (
          <button key={key} type="button" className="chip" aria-pressed={value === key} onClick={() => onChange(key)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}

function PlayerCard({ n, name, score, active, thinking }) {
  return (
    <div className={`db-player p${n}${active ? ' active' : ''}`} aria-current={active ? 'true' : undefined}>
      <span className={`db-swatch p${n}${active ? ' db-pulse' : ''}`} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{name}</span>
        <span className="block text-[11px] text-muted">{thinking ? 'Thinking…' : active ? 'Playing' : 'Waiting'}</span>
      </span>
      <span className="font-mono text-2xl font-bold tabular-nums" aria-label={`${name} score`}>{score}</span>
    </div>
  )
}

// ---- main component ---------------------------------------------------------------------------

export default function DotsAndBoxes({ onExit }) {
  const [settings, setSettings] = useGameData(SLUG, 'settings', initialSettings, validSettings)
  const [stats, setStats] = useGameData(SLUG, 'stats', initialStats, validStats)
  const soundOn = useStore(soundStore)
  const play = useSound()
  const [phase, setPhase] = useState('menu') // 'menu' | 'play'
  const [cfg, setCfg] = useState(settings) // settings of the round in progress
  const [round, dispatch] = useReducer(reducer, null, () => freshRound(settings, 1))
  const { game, last } = round
  const recorded = useRef(0)

  const vsCpu = cfg.mode === 'cpu'
  const names = vsCpu ? ['You', 'Computer'] : ['Player 1', 'Player 2']
  const cpuTurn = vsCpu && game.turn === 2
  const canPlay = phase === 'play' && !game.over && !cpuTurn

  const start = useCallback((next) => {
    setCfg(next)
    dispatch({ type: 'new', settings: next })
    setPhase('play')
  }, [])

  const humanMove = useCallback((edge) => dispatch({ type: 'move', edge }), [])

  // Computer moves, after a short pause.
  useEffect(() => {
    if (phase !== 'play' || !vsCpu || game.over || game.turn !== 2) return undefined
    const base = CPU_DELAYS[cfg.speed] ?? CPU_DELAYS.normal
    const delay = last?.player === 2 && last.captured > 0 ? base * CHAIN_DELAY_FACTOR : base
    const id = setTimeout(() => {
      const edge = chooseMove(game, cfg.difficulty)
      if (edge !== null) dispatch({ type: 'move', edge })
    }, delay)
    return () => clearTimeout(id)
  }, [phase, vsCpu, game, last, cfg.speed, cfg.difficulty])

  // Sound for each move (keyed on the move counter so a render never repeats it).
  useEffect(() => {
    if (!last || game.over) return
    play(last.captured > 0 ? 'good' : 'pop')
  }, [last?.n]) // eslint-disable-line react-hooks/exhaustive-deps

  // Result: sound and saved statistics, exactly once per round.
  useEffect(() => {
    if (!game.over || recorded.current === round.id) return
    recorded.current = round.id
    const [a, b] = game.scores
    const humanWon = game.winner === 1
    play(game.winner === 'draw' ? 'pop' : vsCpu && !humanWon ? 'bad' : 'win')
    setStats((s) => {
      const next = { ...s, played: s.played + 1, best: { ...s.best } }
      if (!vsCpu) next.twoPlayer = s.twoPlayer + 1
      else if (game.winner === 'draw') next.draws = s.draws + 1
      else if (humanWon) {
        next.wins = s.wins + 1
        const key = `${cfg.size}-${cfg.difficulty}`
        next.best[key] = Math.max(s.best[key] ?? 0, a - b)
      } else next.losses = s.losses + 1
      return next
    })
  }, [game.over]) // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (p) => setSettings((s) => ({ ...s, ...p }))
  const begin = () => start(settings)
  const quick = () => {
    setSettings((s) => ({ ...s, ...DEFAULTS }))
    start(DEFAULTS)
  }
  const restart = () => dispatch({ type: 'new', settings: cfg })
  const toMenu = () => setPhase('menu')
  const changeSize = (size) => {
    if (size === cfg.size) return
    if (game.moves > 0 && !game.over && !window.confirm('Start a new game with this board size?')) return
    const next = { ...cfg, size }
    setSettings((s) => ({ ...s, size }))
    start(next)
  }
  const toggleSound = () => soundStore.set(!soundStore.get())

  // ---- menu ----
  if (phase === 'menu') {
    const bestKey = `${settings.size}-${settings.difficulty}`
    return (
      <div className="db-root mx-auto w-full max-w-xl pb-6">
        <div className="db-panel p-4 sm:p-6">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Dots &amp; Boxes</h2>
          <p className="mt-1 text-sm text-muted">Join the dots, close the boxes. Finish a box to score and play again.</p>

          <div className="mt-5 grid gap-4">
            <Chips label="Mode" value={settings.mode} onChange={(mode) => patch({ mode })} options={[['2p', '2 Players'], ['cpu', 'Play vs Computer']]} />
            <Chips label="Board size" value={settings.size} onChange={(size) => patch({ size })}
              options={SIZE_KEYS.map((k) => [k, `${SIZES[k].label} ${SIZES[k].dots}×${SIZES[k].dots}`])} />
            {settings.mode === 'cpu' && (
              <>
                <Chips label="Difficulty" value={settings.difficulty} onChange={(difficulty) => patch({ difficulty })} options={DIFFICULTIES.map((d) => [d, cap(d)])} />
                <Chips label="Computer speed" value={settings.speed} onChange={(speed) => patch({ speed })} options={Object.keys(CPU_DELAYS).map((d) => [d, cap(d)])} />
              </>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={begin}><Play size={16} className="fill-current" aria-hidden /> Start game</button>
            <button className="btn" onClick={quick}><Zap size={16} aria-hidden /> Quick Game</button>
            {onExit && <button className="btn btn-ghost sm:hidden" onClick={onExit}><X size={16} aria-hidden /> Exit</button>}
          </div>
          <p className="mt-2 text-xs text-muted">Quick Game: Small board against a Medium computer.</p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Played" value={stats.played} />
          <Stat label="Wins vs CPU" value={stats.wins} />
          <Stat label="Losses" value={stats.losses} />
          <Stat label="Best margin" value={stats.best[bestKey] ? `+${stats.best[bestKey]}` : '–'} hint={`${cap(settings.size)}, ${cap(settings.difficulty)}`} />
        </div>
      </div>
    )
  }

  // ---- game ----
  const [s1, s2] = game.scores
  const turnName = names[game.turn - 1]
  const extra = last && !game.over && last.player === game.turn && last.captured > 0
  const status = game.over
    ? game.winner === 'draw' ? "It's a draw" : `${names[game.winner - 1]} ${vsCpu && game.winner === 1 ? 'win' : 'wins'}!`
    : cpuTurn ? 'Computer is thinking…' : vsCpu ? 'Your turn' : `${turnName}'s turn`
  const turnColor = game.over ? 'var(--ink)' : game.turn === 1 ? 'var(--db-p1)' : 'var(--db-p2)'

  return (
    <div className="db-root mx-auto w-full max-w-5xl">
      <div className="db-layout">
        <div className="db-score grid gap-2">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            <PlayerCard n={1} name={names[0]} score={s1} active={!game.over && game.turn === 1} />
            <PlayerCard n={2} name={names[1]} score={s2} active={!game.over && game.turn === 2} thinking={cpuTurn && !game.over} />
          </div>
          <div className="db-panel flex items-center justify-between gap-3 px-3 py-2">
            <div className="min-w-0">
              <div className="truncate font-display text-base font-bold" style={{ color: turnColor }} aria-live="polite">{status}</div>
              <div className="text-xs text-muted" aria-live="polite">{extra ? `Extra turn for ${vsCpu ? (game.turn === 1 ? 'you' : 'the computer') : turnName}!` : `${cap(SIZES[cfg.size].label)} · ${SIZES[cfg.size].dots}×${SIZES[cfg.size].dots} dots${vsCpu ? ` · ${cap(cfg.difficulty)}` : ''}`}</div>
            </div>
            <div className="text-right">
              <div className="font-mono text-xl font-bold leading-none tabular-nums">{game.remaining}</div>
              <div className="text-[11px] uppercase tracking-wider text-muted">boxes left</div>
            </div>
          </div>
        </div>

        <div className="db-stage">
          <Board dots={game.dots} lines={game.lines} owners={game.owners} turn={game.turn} canPlay={canPlay} lastEdge={last?.edge} onEdge={humanMove} />
          {game.over && (
            <div className="db-over" role="dialog" aria-label="Game over">
              <div className="db-panel w-full max-w-xs p-5 text-center">
                <Trophy className="mx-auto" size={28} style={{ color: game.winner === 'draw' ? 'var(--muted)' : game.winner === 1 ? 'var(--db-p1)' : 'var(--db-p2)' }} aria-hidden />
                <h3 className="mt-1 font-display text-2xl font-extrabold">{status}</h3>
                <div className="mt-3 flex items-center justify-center gap-4 font-mono text-3xl font-bold tabular-nums">
                  <span style={{ color: 'var(--db-p1)' }}>{s1}</span>
                  <span className="text-lg text-muted">–</span>
                  <span style={{ color: 'var(--db-p2)' }}>{s2}</span>
                </div>
                <div className="mt-1 text-xs text-muted">{names[0]} vs {names[1]}</div>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button className="btn btn-primary" onClick={restart} autoFocus><RotateCcw size={15} aria-hidden /> Play again</button>
                  <button className="btn" onClick={toMenu}><FilePlus2 size={15} aria-hidden /> New game</button>
                  <ShareScore slug={SLUG} result={game.winner === 'draw' ? `I drew ${s1}–${s2}` : !vsCpu ? `We finished a match ${s1}–${s2}` : game.winner === 1 ? `I beat the computer ${s1}–${s2}` : `I played the computer to ${s1}–${s2}`} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="db-side db-panel grid gap-3 p-3">
          <Chips label="Board size" value={cfg.size} onChange={changeSize} options={SIZE_KEYS.map((k) => [k, `${SIZES[k].dots}×${SIZES[k].dots}`])} />
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-sm" onClick={restart}><RotateCcw size={14} aria-hidden /> Restart</button>
            <button className="btn btn-sm" onClick={toMenu}><FilePlus2 size={14} aria-hidden /> New Game</button>
            <button className="btn btn-sm btn-ghost" onClick={toggleSound} aria-pressed={soundOn} aria-label={soundOn ? 'Mute sound' : 'Unmute sound'}>
              {soundOn ? <Volume2 size={14} aria-hidden /> : <VolumeX size={14} aria-hidden />} Sound
            </button>
            {vsCpu ? <span className="inline-flex items-center gap-1 text-xs text-muted"><Bot size={13} aria-hidden /> vs computer</span>
              : <span className="inline-flex items-center gap-1 text-xs text-muted"><Users size={13} aria-hidden /> 2 players</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
