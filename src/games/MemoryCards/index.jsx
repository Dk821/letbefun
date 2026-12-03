import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Clock, Layers, MousePointerClick, Pause, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import { useGameData, useSound, useStopwatch } from '../../hooks/index.js'
import { ShareScore } from '../../components/ui.jsx'

const EMOJI = ['🦊', '🐙', '🌵', '🍄', '🚀', '🎸', '🍩', '🧊', '🦉', '🪐', '🍋', '🎲']
const SIZES = { small: { label: '4 × 3', pairs: 6, cols: 4 }, medium: { label: '4 × 4', pairs: 8, cols: 4 }, large: { label: '6 × 4', pairs: 12, cols: 6 } }

const deal = (pairs) => {
  const cards = EMOJI.slice(0, pairs).flatMap((e, i) => [{ id: i * 2, e }, { id: i * 2 + 1, e }])
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

function Tile({ icon: Icon, label, value }) {
  return (
    <div className="min-w-0 rounded-2xl border border-line bg-card px-1 py-2 text-center">
      <p className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted">
        <Icon size={12} className="text-game" aria-hidden /> {label}
      </p>
      <p className="truncate font-mono text-base font-bold sm:text-xl" aria-live="polite">{value}</p>
    </div>
  )
}

/** A two-sided card that turns over in 3D. */
function Card({ card, shown, matched, wrong, onClick }) {
  const face = 'absolute inset-0 grid place-items-center rounded-[18%] border-2 [backface-visibility:hidden]'
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={shown ? card.e : 'Hidden card'}
      aria-pressed={shown}
      className={`group relative aspect-square cursor-pointer rounded-[18%] [container-type:inline-size] [perspective:700px] ${wrong ? 'mm-shake' : ''} ${matched ? 'mm-pop' : ''}`}
    >
      <span className="absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: shown ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
        <span className={`${face} border-white/25 bg-game transition-[filter] group-hover:brightness-110`} aria-hidden>
          <span className="absolute inset-[9%] rounded-[16%] border-2 border-dashed border-white/35" />
          <Sparkles className="size-[34%] text-white/90" />
        </span>
        <span className={`${face} [transform:rotateY(180deg)] ${matched ? 'border-green-500 bg-green-500/15' : wrong ? 'border-red-500 bg-red-500/10' : 'border-game bg-card'}`}>
          <span className="text-[52cqw] leading-none" style={{ visibility: shown ? 'visible' : 'hidden' }}>{card.e}</span>
          {matched && (
            <span className="absolute right-[7%] top-[7%] grid size-[24%] place-items-center rounded-full bg-green-500 text-white" aria-hidden>
              <Check className="size-[70%]" strokeWidth={3.5} />
            </span>
          )}
        </span>
      </span>
    </button>
  )
}

export default function MemoryCards() {
  const [size, setSize] = useState('medium')
  const [cards, setCards] = useState(() => deal(SIZES.medium.pairs))
  const [open, setOpen] = useState([])
  const [matched, setMatched] = useState(new Set())
  const [moves, setMoves] = useState(0)
  const [paused, setPaused] = useState(false)
  const [bests, setBests] = useGameData('memory-cards', 'bests', {}, (v) => v && typeof v === 'object')
  const [newBest, setNewBest] = useState(false)
  const sw = useStopwatch(250)
  const play = useSound()
  const lock = useRef(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const done = matched.size === cards.length
  useEffect(() => {
    if (!done) return
    sw.pause()
    play('win')
    const t = Math.round(sw.elapsed / 1000)
    setNewBest(bests[size] == null || t < bests[size].time) // a tie is not a new best
    setBests((b) => (b[size] == null || t < b[size].time ? { ...b, [size]: { time: t, moves } } : b))
  }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  function reset(s = size) {
    clearTimeout(timer.current)
    lock.current = false
    setSize(s)
    setCards(deal(SIZES[s].pairs))
    setOpen([])
    setMatched(new Set())
    setMoves(0)
    setPaused(false)
    setNewBest(false)
    sw.reset()
  }

  function flip(i) {
    if (lock.current || paused || done || open.includes(i) || matched.has(cards[i].id)) return
    if (!sw.running) sw.start()
    play('pop')
    const next = [...open, i]
    setOpen(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = next
      if (cards[a].e === cards[b].e) {
        setMatched((m) => new Set([...m, cards[a].id, cards[b].id]))
        setOpen([])
        play('good')
      } else {
        lock.current = true
        timer.current = setTimeout(() => {
          setOpen([])
          lock.current = false
        }, 800)
      }
    }
  }

  function togglePause() {
    if (paused) {
      sw.start()
      setPaused(false)
    } else {
      sw.pause()
      setPaused(true)
    }
  }

  const secs = Math.round(sw.elapsed / 1000)
  const best = bests[size]
  const { cols, pairs } = SIZES[size]
  const rows = (pairs * 2) / cols
  const found = matched.size / 2

  return (
    <div className="mx-auto max-w-2xl lg:grid lg:max-w-5xl lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-5">
      {/* A top panel on small screens, a sidebar beside the board on wide ones. */}
      <div className="card p-3 sm:p-4 lg:flex lg:flex-col">
        <div className="flex flex-wrap items-center gap-2 lg:contents">
          <div className="grid flex-1 grid-cols-3 gap-1 rounded-2xl border border-line bg-soft/50 p-1 lg:w-full lg:flex-none" role="group" aria-label="Board size">
            {Object.entries(SIZES).map(([k, s]) => (
              <button
                key={k}
                type="button"
                aria-pressed={size === k}
                onClick={() => reset(k)}
                className={`min-h-10 cursor-pointer rounded-xl border-2 px-1 py-1 transition active:scale-95 ${size === k ? 'border-game bg-game/15' : 'border-transparent hover:border-line hover:bg-card'}`}
              >
                <span className="block text-sm font-bold leading-tight">{s.label}</span>
                <span className="block text-[11px] leading-tight text-muted">{s.pairs} pairs</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2 max-sm:w-full lg:order-last lg:mt-1 lg:w-full">
            <button type="button" className="btn btn-sm flex-1 whitespace-nowrap" onClick={togglePause} disabled={!sw.running && !paused}>
              {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />} {paused ? 'Resume' : 'Pause'}
            </button>
            <button type="button" className="btn btn-sm flex-1 whitespace-nowrap" onClick={() => reset()}>
              <RotateCcw size={14} aria-hidden /> New deal
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 lg:grid-cols-2">
          <Tile icon={MousePointerClick} label="Moves" value={moves} />
          <Tile icon={Clock} label="Time" value={`${secs}s`} />
          <Tile icon={Layers} label="Pairs" value={`${found}/${pairs}`} />
          <Tile icon={Trophy} label="Best" value={best ? `${best.time}s` : '—'} />
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-label="Pairs found" aria-valuemin={0} aria-valuemax={pairs} aria-valuenow={found}>
          <div className="h-full rounded-full bg-game transition-[width] duration-500" style={{ width: `${(found / pairs) * 100}%` }} />
        </div>
      </div>

      {/* The board is also limited by screen height so it fits without scrolling. */}
      <div
        className="relative mx-auto mt-4 w-full max-w-[max(18rem,calc((100dvh-19rem)*var(--mm-ratio)))] lg:mt-0 lg:max-w-[max(18rem,calc((100dvh-6rem)*var(--mm-ratio)))]"
        style={{ '--mm-ratio': cols / rows }}
      >
        <div
          className={`grid gap-2 transition sm:gap-3 ${paused ? 'pointer-events-none opacity-20 blur-sm' : ''}`}
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Memory cards"
        >
          {cards.map((c, i) => {
            const isMatched = matched.has(c.id)
            const shown = open.includes(i) || isMatched
            return <Card key={c.id} card={c} shown={shown} matched={isMatched} wrong={open.length === 2 && open.includes(i)} onClick={() => flip(i)} />
          })}
        </div>

        {paused && (
          <div className="absolute inset-0 grid place-items-center">
            <button type="button" className="btn btn-primary !px-8 !py-3 !shadow-none" onClick={togglePause} autoFocus>
              <Play size={16} className="fill-current" aria-hidden /> Resume game
            </button>
          </div>
        )}

        <div aria-live="polite">
          {done && (
            <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }} className="absolute inset-0 grid place-items-center rounded-2xl bg-bg/70 p-3">
              <div className="card w-full max-w-xs p-5 text-center">
                <Trophy size={36} className="mx-auto text-yellow-500" aria-hidden />
                <h2 id="memory-result" className="mt-2 text-2xl font-black">Board cleared!</h2>
                {newBest && <p className="text-sm font-bold text-green-500">New best time</p>}
                <p className="mt-1 text-muted">Cleared in <b className="text-ink">{moves} moves</b> and <b className="text-ink">{secs}s</b></p>
                <button type="button" className="btn btn-primary mt-4 w-full !shadow-none" onClick={() => reset()} autoFocus>
                  <RotateCcw size={15} aria-hidden /> Play again
                </button>
                <ShareScore slug="memory-cards" className="btn mt-2 w-full" result={`I cleared the ${SIZES[size].label} board in ${moves} moves and ${secs}s`} />
              </div>
            </motion.div>
          )}
        </div>
      </div>
      <style>{`@keyframes mmShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@keyframes mmPop{50%{transform:scale(1.08)}}
.mm-shake{animation:mmShake .3s ease .35s}.mm-pop{animation:mmPop .4s ease .25s}`}</style>
    </div>
  )
}
