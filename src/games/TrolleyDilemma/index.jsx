import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useGameData, useSound } from '../../hooks/index.js'
import { SCENARIOS } from './scenarios.js'
import Scene, { outcomeOf } from './Scene.jsx'
import './trolley.css'
import { ShareScore } from '../../components/ui.jsx'

const OPTIONS = ['a', 'b']
const rise = (delay) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.35 } })

export default function TrolleyDilemma() {
  const [log, setLog] = useGameData('trolley-dilemma', 'choices', {}, (v) => v && typeof v === 'object')
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [luck, setLuck] = useState(0)
  const [answers, setAnswers] = useState([])
  const play = useSound()
  const done = i >= SCENARIOS.length
  const s = SCENARIOS[Math.min(i, SCENARIOS.length - 1)]

  function choose(opt) {
    if (picked != null) return
    setPicked(opt)
    setLuck(Math.random())
    setAnswers((a) => [...a, opt])
    setLog((l) => ({ ...l, [s.id]: { ...(l[s.id] || { a: 0, b: 0 }), [opt]: ((l[s.id] || { a: 0, b: 0 })[opt] || 0) + 1 } }))
    play('tick')
  }

  function next() {
    setI(i + 1)
    setPicked(null)
  }

  function restart() {
    setI(0)
    setPicked(null)
    setAnswers([])
  }

  if (done) return <Results answers={answers} onRestart={restart} />

  const stat = log[s.id] || { a: 0, b: 0 }
  const total = stat.a + stat.b
  const result = picked && outcomeOf(s.id, picked, luck)
  const uncertain = picked === 'a' && s.id === 'delay'

  return (
    <div className="tp mx-auto max-w-2xl pb-3 pr-2">
      <div className="flex items-end justify-between gap-3">
        <p className="tp-title text-sm">
          Dilemma {i + 1} <span className="opacity-60">of {SCENARIOS.length}</span>
        </p>
        <div className="flex flex-1 justify-end gap-1" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={SCENARIOS.length} aria-valuenow={answers.length}>
          {SCENARIOS.map((x, n) => (
            <span key={x.id} className="h-2 max-w-5 flex-1 border border-current transition-colors duration-500" style={{ background: n < answers.length ? 'currentColor' : 'transparent' }} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.article key={s.id} className="tp-card mt-3" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.28 }}>
          <div className="tp-stage">
            <div className="mx-auto max-w-[min(100%,56dvh)]">
              <Scene id={s.id} result={result} />
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <motion.h2 {...rise(0.1)} id={`trolley-scenario-${s.id}`} className="tp-title text-2xl sm:text-3xl">
              {s.title}
            </motion.h2>
            <motion.p {...rise(0.18)} className="mt-2 leading-relaxed opacity-80">
              {s.text}
            </motion.p>
            <motion.div {...rise(0.26)} className="mt-4 grid gap-3 sm:grid-cols-2">
              {OPTIONS.map((k) => (
                <button key={k} type="button" className="tp-btn" onClick={() => choose(k)} disabled={picked != null} aria-pressed={picked === k}>
                  <span className="tp-key" aria-hidden>
                    {k.toUpperCase()}
                  </span>
                  {s[k].label}
                </button>
              ))}
            </motion.div>

            <div aria-live="polite">
              {picked != null && (
                <motion.div {...rise(0.45)} className="mt-5 border-t-2 border-dashed border-current pt-4">
                  <div className="space-y-2">
                    {OPTIONS.map((k) => {
                      const pct = total ? Math.round(((stat[k] || 0) / total) * 100) : 0
                      return (
                        <div key={k} className="flex items-center gap-3 text-sm font-bold">
                          <span className="w-4" aria-hidden>{k.toUpperCase()}</span>
                          <div className="tp-track flex-1" aria-hidden>
                            <motion.div className="tp-fill" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.6, duration: 0.6 }} />
                          </div>
                          <span className="w-12 text-right tabular-nums">
                            {pct}%<span className="sr-only"> of your past picks chose {s[k].label}</span>
                          </span>
                        </div>
                      )
                    })}
                  </div>
                  <p className="mt-1 text-xs opacity-60">Your own picks on this device</p>
                  {uncertain && <p className="mt-3 font-bold">{result === 'side' ? 'The switch worked.' : 'The switch failed.'}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="tp-title min-w-0 flex-1 basis-48 italic">{s.note}</p>
                    <button type="button" className="tp-next" autoFocus onClick={next}>
                      {i + 1 === SCENARIOS.length ? 'See results' : 'Next'} <ArrowRight size={16} aria-hidden />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.article>
      </AnimatePresence>
    </div>
  )
}

function Results({ answers, onRestart }) {
  const act = answers.filter((a, idx) => SCENARIOS[idx][a].act).length
  const more = answers.filter((a, idx) => SCENARIOS[idx][a].more).length
  const rows = [
    ['Chose the option that saves more lives', more],
    ['Were willing to actively intervene', act],
  ]
  return (
    <div className="tp mx-auto max-w-xl pb-3 pr-2">
      <motion.div className="tp-card p-6 sm:p-8" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}>
        <h2 id="trolley-results-title" className="tp-title text-center text-3xl">Your moral compass</h2>
        <div className="mt-6 space-y-5">
          {rows.map(([label, n], r) => (
            <motion.div key={label} {...rise(0.2 + r * 0.15)}>
              <p className="flex items-baseline justify-between gap-3">
                <span>{label}</span>
                <span className="tp-title text-2xl">{n}/{SCENARIOS.length}</span>
              </p>
              <div className="tp-track mt-1 !h-3" aria-hidden>
                <motion.div className="tp-fill" initial={{ width: 0 }} animate={{ width: `${(n / SCENARIOS.length) * 100}%` }} transition={{ delay: 0.4 + r * 0.15, duration: 0.8 }} />
              </div>
            </motion.div>
          ))}
        </div>
        <ol className="mt-6 border-t-2 border-current text-sm">
          {SCENARIOS.map((x, n) => (
            <motion.li key={x.id} {...rise(0.5 + n * 0.05)} className="flex justify-between gap-3 border-b border-dashed border-current py-1.5">
              <span>{x.title}</span>
              <b className="text-right">{x[answers[n]].label}</b>
            </motion.li>
          ))}
        </ol>
        <p className="mt-4 text-sm opacity-60">Totals for each scenario across your plays are saved only on this device. Nothing is uploaded.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className="tp-next" onClick={onRestart} autoFocus>
            <RotateCcw size={16} aria-hidden /> Go again
          </button>
          <ShareScore slug="trolley-dilemma" className="tp-next" label="Share result" result={`I chose to save more lives ${more}/${SCENARIOS.length} times and to intervene ${act}/${SCENARIOS.length} times`} challenge="What would you do?" />
        </div>
      </motion.div>
    </div>
  )
}
