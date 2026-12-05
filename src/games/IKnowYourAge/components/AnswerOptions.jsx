import { motion } from 'framer-motion'

export default function AnswerOptions({ answers, choice, selected, onChoose }) {
  const locked = selected != null
  return (
    <div className="ik-answers" role="group" aria-label="Answers">
      {answers.map((label, i) => (
        <motion.button
          key={label}
          type="button"
          className="ik-answer"
          data-state={!locked ? 'idle' : selected === i ? 'picked' : 'other'}
          aria-pressed={selected === i}
          aria-disabled={locked}
          onClick={() => onChoose(i)}
          animate={selected === i ? { scale: [1, 0.975, 1.012, 1] } : { scale: 1 }}
          transition={{ duration: 0.32 }}
        >
          {choice ? (
            <span className="ik-letter" aria-hidden>{'ABCD'[i]}</span>
          ) : (
            <span className="ik-dots" aria-hidden>
              {[0, 1, 2].map((d) => <i key={d} data-on={d < 3 - i} />)}
            </span>
          )}
          <span className="ik-answer-label">{label}</span>
          <span className="ik-answer-num" aria-hidden>{i + 1}</span>
        </motion.button>
      ))}
    </div>
  )
}
