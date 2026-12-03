import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, RotateCcw } from 'lucide-react'
import { ShareScore, Stat } from '../../components/ui.jsx'
import { useBestScore, useSound } from '../../hooks/index.js'
import PlayingCard, { SUITS, cardName } from './PlayingCard.jsx'
import './cards.css'

const START_MESSAGE = 'Will the next card be higher or lower?'
// Milliseconds; these match the durations in cards.css.
const FLIP = 650
const READ = 600
const SLIDE = 500

/** A random card that is never identical to the one on the table. */
function draw(previous) {
  let next
  do next = { v: 1 + Math.floor(Math.random() * 13), s: SUITS[Math.floor(Math.random() * 4)] }
  while (previous && next.v === previous.v && next.s === previous.s)
  return next
}

export default function HigherLower() {
  const [cur, setCur] = useState(() => draw())
  const [next, setNext] = useState(null)
  const [stage, setStage] = useState('ready') // ready | flip | result | slide | over
  const [outcome, setOutcome] = useState(null) // right | tie | wrong
  const [round, setRound] = useState(0)
  const [deal, setDeal] = useState(0)
  const [streak, setStreak] = useState(0)
  const [msg, setMsg] = useState(START_MESSAGE)
  const [best, submit] = useBestScore('higher-lower')
  const play = useSound()
  const timers = useRef([])
  const busy = useRef(false) // blocks a second guess before React has re-rendered

  const clearTimers = () => timers.current.splice(0).forEach(clearTimeout)
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => clearTimers, [])

  const guess = (higher) => {
    if (busy.current || stage !== 'ready') return
    busy.current = true
    const n = draw(cur)
    const tie = n.v === cur.v
    const ok = tie || (higher ? n.v > cur.v : n.v < cur.v)
    setNext(n)
    setStage('flip')
    setMsg(higher ? 'Higher…' : 'Lower…')
    play('tick')
    // The verdict waits until the card has turned over.
    later(() => {
      setOutcome(!ok ? 'wrong' : tie ? 'tie' : 'right')
      if (!ok) {
        setStage('over')
        submit(streak)
        setMsg(`Wrong! It was the ${cardName(n)}. Streak ended at ${streak}`)
        play('bad')
        return
      }
      setStage('result')
      if (!tie) setStreak(streak + 1)
      setMsg(tie ? 'A tie, you are safe!' : 'Correct!')
      play('good')
      later(() => setStage('slide'), READ)
      later(() => {
        setCur(n)
        setNext(null)
        setOutcome(null)
        setRound((r) => r + 1)
        setStage('ready')
        setMsg(START_MESSAGE)
        busy.current = false
      }, READ + SLIDE)
    }, FLIP)
  }

  const reset = () => {
    clearTimers()
    busy.current = false
    setCur(draw(cur))
    setNext(null)
    setOutcome(null)
    setStage('ready')
    setRound((r) => r + 1)
    setDeal((d) => d + 1)
    setStreak(0)
    setMsg(START_MESSAGE)
  }

  const turned = stage !== 'ready'
  const over = stage === 'over'

  return (
    <div className="mx-auto max-w-lg text-center">
      <div className="mb-4 grid grid-cols-2 gap-3 text-left">
        <Stat label="Streak" value={streak} />
        <Stat label="Best streak" value={best ?? '—'} />
      </div>

      <div className="hl-table">
        <div>
          <div className="hl-slot">
            {/* A new key deals the card in again after a restart. */}
            <div key={deal} className="hl-card hl-deal">
              <PlayingCard card={cur} />
            </div>
          </div>
          <p className="hl-label">Current</p>
        </div>

        <div>
          <div className="hl-slot">
            {/* The rest of the deck */}
            {[2, 1].map((n) => (
              <div key={n} className="hl-card" style={{ transform: `translate(${n * 3}px, ${n * 3}px)` }} aria-hidden="true">
                <PlayingCard />
              </div>
            ))}
            {/* The top card: turns over, then slides onto the current card. Remounted every round. */}
            <div key={round} className={`hl-card hl-mover ${stage === 'slide' ? 'hl-slide' : ''}`}>
              <div className={`hl-lift ${turned ? 'hl-lifting' : ''} ${outcome === 'wrong' ? 'hl-wrong' : ''}`}>
                <div className={`hl-flipper ${turned ? 'hl-turned' : ''} ${outcome ? `hl-${outcome}-glow` : ''}`}>
                  <div className="hl-side">
                    <PlayingCard />
                  </div>
                  <div className="hl-side hl-front" aria-hidden={!next}>
                    {next && <PlayingCard card={next} />}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="hl-label">Next</p>
        </div>
      </div>

      <p className={`mt-5 min-h-14 font-display text-xl font-bold ${over ? 'text-red-500' : ''}`} aria-live="polite">{msg}</p>
      <div className="mt-2 flex justify-center gap-3">
        {over ? (
          <>
            <button className="btn btn-primary !px-8 !py-3" onClick={reset} autoFocus>
              <RotateCcw size={16} aria-hidden /> Play again
            </button>
            <ShareScore slug="higher-lower" className="btn !px-6 !py-3" result={`I got a streak of ${streak}`} />
          </>
        ) : (
          <>
            <button className="btn btn-primary !px-6 !py-3" disabled={stage !== 'ready'} onClick={() => guess(true)}>
              <ArrowUp size={16} aria-hidden /> Higher
            </button>
            <button className="btn !px-6 !py-3" disabled={stage !== 'ready'} onClick={() => guess(false)}>
              <ArrowDown size={16} aria-hidden /> Lower
            </button>
          </>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">Aces are low, kings are high. Ties are safe.</p>
    </div>
  )
}
