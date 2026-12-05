import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { ShareScore } from '../../../components/ui.jsx'
import { GENERATIONS, RESULT_PROFILES } from '../utils/ageCalculator.js'
import { RESULT_ICONS } from './icons.js'

const BARS = { Low: 1, Medium: 2, High: 3 }

export default function ResultScreen({ slug, result, answered, stats, onAgain, onGames }) {
  const profile = RESULT_PROFILES[result.generation]
  const { name } = GENERATIONS[result.generation]
  const Icon = RESULT_ICONS[result.generation]
  const rise = (delay) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.35 } })
  return (
    <>
      <motion.article className="ik-card ik-result" initial={{ opacity: 0, scale: 0.94, rotate: -1 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }} aria-labelledby="ik-result-title">
        <span className="ik-tape" aria-hidden />
        <div className="ik-art" aria-hidden><span className="ik-art-tile"><Icon size={34} /></span></div>
        <p className="ik-eyebrow">Your memory profile is…</p>
        <motion.h3 {...rise(0.15)} id="ik-result-title" className="ik-result-title" tabIndex={-1}>
          <span className="ik-underline">“{profile.title}”</span>
        </motion.h3>
        <motion.div {...rise(0.25)} className="ik-range">
          <span>Estimated age range</span>
          <strong>{result.range}</strong>
        </motion.div>
        <motion.p {...rise(0.35)} className="ik-description">{profile.description}</motion.p>
        <motion.dl {...rise(0.45)} className="ik-facts">
          <div><dt>Generation</dt><dd>{name}</dd></div>
          <div>
            <dt>Confidence</dt>
            <dd>
              <span className="ik-dots" aria-hidden>{[0, 1, 2].map((d) => <i key={d} data-on={d < BARS[result.confidence.level]} />)}</span>
              {result.confidence.level}
            </dd>
          </div>
          <div><dt>Answered</dt><dd>{answered} questions</dd></div>
        </motion.dl>
        <p className="ik-small">Just for fun: a guess from your memories, not a real age check · letbe.fun</p>
      </motion.article>

      <div className="ik-actions">
        <button type="button" className="ik-button ik-button-primary" onClick={onAgain}><RotateCcw size={16} aria-hidden /> Play Again</button>
        <ShareScore slug={slug} className="ik-button" label="Share Result" result={`My memories say “${profile.title}” (${result.range})`} challenge="How old do your memories sound?" />
        <button type="button" className="ik-button" onClick={onGames}><ArrowLeft size={16} aria-hidden /> Back to Games</button>
      </div>
      <p className="ik-hint">Quizzes completed: {stats.completed} · Best streak: {stats.best}</p>
    </>
  )
}
