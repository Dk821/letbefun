import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CassetteTape, Gamepad2, Mail, Play, Tv, X } from 'lucide-react'
import { useKey } from '../../hooks/index.js'
import { soundStore, useStore } from '../../services/storage/index.js'
import { useQuiz } from './useQuiz.js'
import { AGE_CONFIG } from './utils/ageCalculator.js'
import { CATEGORY_STYLE } from './components/icons.js'
import QuizHeader from './components/QuizHeader.jsx'
import ProgressBar from './components/ProgressBar.jsx'
import QuestionCard from './components/QuestionCard.jsx'
import AnswerOptions from './components/AnswerOptions.jsx'
import ResultScreen from './components/ResultScreen.jsx'
import './styles.css'

const SLUG = 'i-know-your-age'
const START_ART = [[CassetteTape, 'tech'], [Tv, 'tv'], [Gamepad2, 'gaming'], [Mail, 'comms']]

export default function IKnowYourAge({ onExit }) {
  const quiz = useQuiz(SLUG)
  const sound = useStore(soundStore)
  const [panel, setPanel] = useState(null) // null | 'help' | 'language'
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const root = useRef(null)
  const { phase, question, index, questions, selected } = quiz

  // The game covers the page's own game bar, so move focus inside and start each screen at the top.
  useEffect(() => {
    root.current.focus({ preventScroll: true })
    root.current.scrollTop = 0
  }, [phase, index])

  useKey((e) => {
    if (panel || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
    if (phase === 'quiz' && /^[1-4]$/.test(e.key)) quiz.choose(Number(e.key) - 1, question.id)
  }, [panel, phase, question, quiz.choose])

  const slide = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, x: 44 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -44 } }

  return (
    <div ref={root} className="ik" tabIndex={-1}>
      <div className="ik-wrap">
        <QuizHeader onExit={onExit} sound={sound} onSound={() => soundStore.set(!sound)} panel={panel} onPanel={setPanel} />

        {phase === 'start' && <StartScreen stats={quiz.stats} onStart={quiz.start} />}

        {phase === 'quiz' && (
          <>
            <ProgressBar index={index} total={questions.length} answered={quiz.answered} />
            <div aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={question.id} {...slide} transition={{ duration: 0.2, ease: 'easeOut' }}>
                  <QuestionCard question={question} />
                  <AnswerOptions answers={question.answers} choice={question.type === 'choice'} selected={selected} onChoose={(answer) => quiz.choose(answer, question.id)} />
                  <p className="ik-hint">{question.hint}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}

        {phase === 'result' && (
          <ResultScreen slug={SLUG} result={quiz.result} answered={quiz.answered} stats={quiz.stats} onAgain={quiz.start} onGames={() => navigate('/explore')} />
        )}
      </div>

      {panel && <Panel kind={panel} onClose={() => setPanel(null)} />}
    </div>
  )
}

function StartScreen({ stats, onStart }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <article className="ik-card ik-question ik-start">
        <span className="ik-tape" aria-hidden />
        <div className="ik-art" aria-hidden>
          {START_ART.map(([Icon, category]) => (
            <span key={category} className="ik-art-tile" style={{ '--tint': CATEGORY_STYLE[category][1] }}><Icon size={28} /></span>
          ))}
        </div>
        <p className="ik-category">Memory quiz</p>
        <h3 id="ik-start-title" className="ik-question-title">I Know Your Age</h3>
        <p className="ik-description">Answer {AGE_CONFIG.questionsPerQuiz} questions about old gadgets, toys, music, television and early internet life, and we will guess your generation.</p>
        <p className="ik-subtitle"><span className="ik-underline">Your memories reveal your age!</span></p>
        <button type="button" className="ik-button ik-button-primary" onClick={onStart}><Play size={16} className="fill-current" aria-hidden /> Start quiz</button>
      </article>
      <p className="ik-hint">
        {stats.completed ? `Quizzes completed: ${stats.completed} · Best streak: ${stats.best}` : 'For entertainment only. Nothing you answer is saved or sent anywhere.'}
      </p>
    </motion.div>
  )
}

function Panel({ kind, onClose }) {
  const close = useRef(null)
  useEffect(() => {
    const before = document.activeElement
    close.current.focus()
    return () => before?.focus?.({ preventScroll: true })
  }, [])
  // Stop Escape here, otherwise the game page would also treat it as "exit the game".
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
    } else if (e.key === 'Tab') {
      e.preventDefault() // the close button is the only control
      close.current.focus()
    }
  }
  return (
    <div className="ik-overlay" onClick={onClose} onKeyDown={onKeyDown}>
      <motion.div className="ik-card ik-panel" role="dialog" aria-modal="true" aria-labelledby="ik-panel-title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} onClick={(e) => e.stopPropagation()}>
        <button ref={close} type="button" className="ik-icon-btn ik-close" aria-label="Close" onClick={onClose}><X size={17} strokeWidth={2.4} aria-hidden /></button>
        {kind === 'help' ? (
          <>
            <h3 id="ik-panel-title" className="ik-panel-title"><span className="ik-mark">How to play</span></h3>
            <ol>
              <li>Pick how familiar each memory feels. Some questions ask which one fits your life.</li>
              <li>Tap an answer, or press 1, 2, 3 or 4. The next question follows on its own.</li>
              <li>After {AGE_CONFIG.questionsPerQuiz} questions you get a generation and an approximate age range.</li>
            </ol>
            <p>This is a game for fun, not a scientific or real age check.</p>
          </>
        ) : (
          <>
            <h3 id="ik-panel-title" className="ik-panel-title"><span className="ik-mark">Language</span></h3>
            <p><strong>English</strong> (selected)</p>
            <p>More languages are not available yet.</p>
          </>
        )}
      </motion.div>
    </div>
  )
}
