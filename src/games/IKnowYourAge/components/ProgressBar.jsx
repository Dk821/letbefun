import { motion } from 'framer-motion'

// How sure the quiz claims to be, by number of questions already answered.
const LABELS = [[9, 'Certain'], [6, 'Very sure'], [2, 'Sure'], [0, 'Hmm']]

export default function ProgressBar({ index, total, answered }) {
  const percent = Math.round(((index + 1) / total) * 100)
  const label = LABELS.find(([min]) => answered >= min)[1]
  return (
    <div className="ik-progress">
      <span className="ik-qnum">Q.{index + 1}</span>
      <span className="ik-sure">{label}</span>
      <div className="ik-track" role="progressbar" aria-label={`Question ${index + 1} of ${total}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <motion.div className="ik-fill" initial={false} animate={{ width: `${percent}%` }} transition={{ duration: 0.45, ease: 'easeOut' }} />
      </div>
      <span className="ik-percent">{percent}%</span>
    </div>
  )
}
