// Quiz state and rules. The components only draw what this hook returns.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useGameData, useSound } from '../../hooks/index.js'
import { QUESTIONS } from './data/questions.js'
import { estimateAge, pickQuestions } from './utils/ageCalculator.js'

const NEW_STATS = { completed: 0, streak: 0, best: 0, active: false }
const validStats = (v) => !!v && ['completed', 'streak', 'best'].every((k) => Number.isInteger(v[k]) && v[k] >= 0) && typeof v.active === 'boolean'
const ADVANCE_MS = 520 // long enough to see which answer was picked
const SETTLE_MS = 260 // the next card has slid in; taps before that are ignored

export function useQuiz(slug) {
  const [stats, setStats] = useGameData(slug, 'stats', NEW_STATS, validStats)
  const [phase, setPhase] = useState('start') // 'start' | 'quiz' | 'result'
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const locked = useRef(false) // set synchronously, so a double tap can never answer twice
  const timer = useRef(0)
  const play = useSound()
  const currentId = useRef(null)
  currentId.current = questions[index]?.id

  useEffect(() => () => clearTimeout(timer.current), [])

  const start = useCallback(() => {
    clearTimeout(timer.current)
    locked.current = false
    setQuestions(pickQuestions(QUESTIONS))
    setAnswers([])
    setIndex(0)
    setSelected(null)
    setPhase('quiz')
    // A quiz still marked active was abandoned, which ends the completion streak.
    setStats((s) => ({ ...s, streak: s.active ? 0 : s.streak, active: true }))
    play('pop')
  }, [play, setStats])

  // `questionId` rejects taps on a card that is still sliding away, which would skip or overwrite answers.
  const choose = useCallback((answer, questionId) => {
    if (phase !== 'quiz' || locked.current || questionId !== currentId.current) return
    locked.current = true
    setSelected(answer)
    play('tick')
    const next = [...answers, answer]
    timer.current = setTimeout(() => {
      setAnswers(next)
      setSelected(null)
      if (next.length < questions.length) {
        setIndex(next.length)
        timer.current = setTimeout(() => { locked.current = false }, SETTLE_MS)
        return
      }
      setStats((s) => ({ completed: s.completed + 1, streak: s.streak + 1, best: Math.max(s.best, s.streak + 1), active: false }))
      setPhase('result')
      play('win')
    }, ADVANCE_MS)
  }, [phase, answers, questions.length, play, setStats])

  const result = useMemo(
    () => (phase === 'result' ? estimateAge(questions.map((question, i) => ({ question, answer: answers[i] }))) : null),
    [phase, questions, answers],
  )

  return { phase, stats, questions, index, question: questions[index], answered: answers.length, selected, result, start, choose }
}
