import { motion } from 'framer-motion'
import { Sparkle } from 'lucide-react'
import { CATEGORIES } from '../data/questions.js'
import { CATEGORY_STYLE, QUESTION_ICONS } from './icons.js'

export default function QuestionCard({ question }) {
  const [, tint] = CATEGORY_STYLE[question.category]
  const Icon = QUESTION_ICONS[question.id]
  return (
    <article className="ik-card ik-question" aria-labelledby={`ik-q-${question.id}`} style={{ '--tint': tint }}>
      <span className="ik-tape" aria-hidden />
      <div className="ik-art" aria-hidden>
        <Sparkle className="ik-spark ik-spark-a" size={16} />
        <motion.span className="ik-art-tile" initial={{ scale: 0.6, rotate: -14 }} animate={{ scale: 1, rotate: -4 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.08 }}>
          <Icon size={34} strokeWidth={2} />
        </motion.span>
        <Sparkle className="ik-spark ik-spark-b" size={12} />
      </div>
      <p className="ik-category">
        {CATEGORIES[question.category]}
      </p>
      <h3 id={`ik-q-${question.id}`} className="ik-question-title">{question.title}</h3>
      <p className="ik-description">{question.description} {question.detail}</p>
      <ul className="ik-clues" aria-label="Memory clues">
        {question.clues.map((clue) => <li key={clue}>{clue}</li>)}
      </ul>
      <p className="ik-subtitle"><span className="ik-underline">{question.subtitle}</span></p>
    </article>
  )
}
