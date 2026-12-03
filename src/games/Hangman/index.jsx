import { useState } from 'react'
import { ArrowRight, Heart, Lightbulb, Tag } from 'lucide-react'
import { ShareScore, Stat } from '../../components/ui.jsx'
import { useGameData, useKey, useSound } from '../../hooks/index.js'
import Scene from './Scene.jsx'
import { pickWord } from './words.js'
import './hangman.css'

const LIVES = 6
const HINTS = 2 // per word
const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

export default function Hangman() {
  const [round, setRound] = useState(() => pickWord())
  const [guessed, setGuessed] = useState([])
  const [hints, setHints] = useState(0)
  const [stats, setStats] = useGameData('hangman', 'stats', { w: 0, l: 0 }, (v) => v && typeof v.w === 'number')
  const [streak, setStreak] = useGameData('hangman', 'streak', { now: 0, best: 0 }, (v) => v && typeof v.now === 'number')
  const play = useSound()

  const { word, question, category } = round
  const wrong = guessed.filter((c) => !word.includes(c))
  const won = [...word].every((c) => guessed.includes(c))
  const lost = wrong.length >= LIVES
  const over = won || lost
  const left = LIVES - wrong.length
  const missing = [...new Set(word)].filter((c) => !guessed.includes(c))
  const hintsLeft = HINTS - hints
  // A hint never gives away the last letter: finishing the word is up to the player.
  const canHint = !over && hintsLeft > 0 && missing.length > 1

  const guess = (c) => {
    if (over || guessed.includes(c)) return
    const next = [...guessed, c]
    setGuessed(next)
    const nowWon = [...word].every((x) => next.includes(x))
    const nowLost = next.filter((x) => !word.includes(x)).length >= LIVES
    if (nowWon) {
      setStats((s) => ({ ...s, w: s.w + 1 }))
      setStreak((s) => ({ now: s.now + 1, best: Math.max(s.best, s.now + 1) }))
      play('win')
    } else if (nowLost) {
      setStats((s) => ({ ...s, l: s.l + 1 }))
      setStreak((s) => ({ ...s, now: 0 }))
      play('bad')
    } else play(word.includes(c) ? 'good' : 'tick')
  }

  const hint = () => {
    if (!canHint) return
    setHints((n) => n + 1)
    guess(missing[Math.floor(Math.random() * missing.length)])
  }

  const again = () => {
    setRound(pickWord(word))
    setGuessed([])
    setHints(0)
  }

  useKey(
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const c = e.key.toLowerCase()
      if (/^[a-z]$/.test(c)) guess(c)
      else if (e.key === 'Enter' && over && e.target.tagName !== 'BUTTON') again()
    },
    [guessed, round],
  )

  return (
    <div className="mx-auto max-w-xl lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-6">
      <div>
        <div className="hm-stats mb-2 grid grid-cols-3 gap-2">
          <Stat label="Wins" value={stats.w} />
          <Stat label="Losses" value={stats.l} />
          <Stat label="Streak" value={streak.now} hint={`Best ${streak.best}`} />
        </div>
        {/* A new key restarts the shake on every mistake. */}
        <div key={wrong.length} className={`hm-scene mx-auto aspect-[260/220] w-full max-w-[min(100%,34dvh)] lg:max-w-none ${wrong.length && !over ? 'hm-shake' : ''}`}>
          <Scene wrong={wrong.length} lives={LIVES} won={won} lost={lost} />
        </div>
      </div>

      <div className="text-center">
        <div className="hm-info mt-3 flex flex-wrap items-center justify-between gap-2 lg:mt-0">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-sm font-bold">
            <Tag size={14} className="text-game" aria-hidden /> {category}
          </p>
          <p className="flex gap-1" role="img" aria-label={`${left} lives left`}>
            {Array.from({ length: LIVES }, (_, i) => (
              <Heart key={i} size={20} className={`transition-all duration-300 ${i < left ? 'fill-rose-500 text-rose-500' : 'scale-75 text-muted opacity-40'}`} aria-hidden />
            ))}
          </p>
        </div>

        {/* A new key makes each new question glow. */}
        <div key={question} className="hm-question">
          <p className="hm-badge">Question</p>
          <p className="hm-question-text" aria-live="polite">{question}</p>
          <button type="button" className="hm-hint" onClick={hint} disabled={!canHint}>
            <Lightbulb size={16} aria-hidden /> Hint: reveal a letter
            <span className="hm-count" aria-label={`${hintsLeft} left`}>{hintsLeft}</span>
          </button>
        </div>

        {/* The word. Tiles are keyed by round so that each new word starts blank. */}
        <div key={word} className="hm-word my-4 flex justify-center gap-1 sm:gap-1.5" role="group" aria-label="Word">
          {[...word].map((c, i) => {
            const found = guessed.includes(c)
            const show = found || lost
            return (
              <span key={i} className="hm-tile min-w-0 max-w-12 flex-1">
                <span
                  key={`${show}-${won}`}
                  className={`grid aspect-[4/5] place-items-center rounded-lg border-2 font-mono text-xl font-bold uppercase sm:text-2xl ${show ? (won ? 'hm-hop border-green-500 bg-green-500/15' : found ? 'hm-reveal border-game bg-game/15' : 'hm-reveal border-red-500 bg-red-500/10 text-red-500') : 'border-line border-b-[5px] bg-card'}`}
                  style={{ animationDelay: won ? `${i * 70}ms` : lost && !found ? `${i * 60}ms` : undefined }}
                >
                  {show ? c : <span className="sr-only">blank</span>}
                </span>
              </span>
            )
          })}
        </div>

        <div aria-live="polite">
          {over && (
            <div className="hm-reveal mb-3">
              <p className={`font-display text-2xl font-black ${won ? 'text-green-500' : 'text-red-500'}`}>{won ? 'You got it!' : 'Out of lives'}</p>
              <p className="text-sm text-muted">
                The word was <b className="uppercase text-ink">{word}</b>
              </p>
              <button type="button" className="btn btn-primary mt-2 !px-8 !py-3" onClick={again} autoFocus>
                Next word <ArrowRight size={16} aria-hidden />
              </button>
              <ShareScore slug="hangman" className="btn ml-2 mt-2 !py-3" result={won ? `I solved a word with ${left} lives left (streak ${streak.now})` : 'I ran out of lives'} />
            </div>
          )}
        </div>

        <div className="space-y-1.5" role="group" aria-label="Letters">
          {ROWS.map((row) => (
            <div key={row} className="flex justify-center gap-1 sm:gap-1.5">
              {[...row].map((c) => {
                const used = guessed.includes(c)
                const hit = used && word.includes(c)
                return (
                  <button
                    key={c}
                    type="button"
                    disabled={used || over}
                    onClick={() => guess(c)}
                    aria-label={used ? `${c}, ${hit ? 'in the word' : 'not in the word'}` : c}
                    className={`hm-key h-12 min-w-0 max-w-11 flex-1 cursor-pointer rounded-lg border-2 text-base font-bold uppercase disabled:cursor-default ${used ? (hit ? 'border-green-600 bg-green-500 text-white' : 'border-transparent bg-soft text-muted line-through opacity-50') : 'border-line bg-card enabled:hover:border-game disabled:opacity-60'}`}
                  >
                    {c}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
