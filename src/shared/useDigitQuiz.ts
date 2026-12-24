import { useCallback, useEffect, useRef, useState } from 'react'
import type { Stat } from './ScoreBar'
import { useStopwatch } from './useStopwatch'

/** idle: waiting to start · asking: question shown · wrong: the answer was wrong, correction shown */
export type QuizPhase = 'idle' | 'asking' | 'wrong'

const NO_STATS = { graded: 0, correct: 0, doneAtMs: 0 }
const DIGIT_KEYS: Record<string, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 }

interface Options<Q> {
  /** Picks the next question, given the previous one. */
  next: (prev: Q | null) => Q
  /** The correct answer for a question: a digit 0-6 unless `keys` says otherwise. */
  answerOf: (question: Q) => number
  /** Keyboard key (lower case) to the answer it gives. Defaults to the digits 0-6. */
  keys?: Record<string, number>
}

/**
 * The flow shared by every "see a question, answer with one key" module:
 * Space/Enter starts, an answer key answers at once, and a wrong answer keeps the
 * correction on screen until Space/Enter/tap.
 */
export function useDigitQuiz<Q>({ next, answerOf, keys = DIGIT_KEYS }: Options<Q>) {
  const [phase, setPhase] = useState<QuizPhase>('idle')
  const [question, setQuestion] = useState<Q | null>(null)
  const [given, setGiven] = useState<number | null>(null)
  const [stats, setStats] = useState(NO_STATS)
  const [flash, setFlash] = useState(0)
  const stopwatch = useStopwatch()
  const nextRef = useRef(next)
  nextRef.current = next

  const deal = useCallback(() => {
    setGiven(null)
    setQuestion((prev) => nextRef.current(prev))
    setPhase('asking')
  }, [])

  const reset = useCallback(() => {
    stopwatch.reset()
    setStats(NO_STATS)
    setQuestion(null)
    setGiven(null)
    setPhase('idle')
  }, [stopwatch.reset])

  /** Space / Enter / tap on the card: start, or move on from a correction. */
  const advance = () => {
    if (phase === 'idle') {
      stopwatch.start()
      deal()
    } else if (phase === 'wrong') {
      stopwatch.resume()
      deal()
    }
  }

  const submit = (n: number) => {
    if (phase !== 'asking' || question === null) return
    const ok = n === answerOf(question)
    const doneAtMs = stopwatch.read()
    setStats((s) => ({ graded: s.graded + 1, correct: s.correct + (ok ? 1 : 0), doneAtMs }))
    if (ok) {
      setFlash((f) => f + 1)
      deal()
    } else {
      // Reviewing a correction is not answering time.
      stopwatch.pause()
      setGiven(n)
      setPhase('wrong')
    }
  }

  // The listener is attached once; it reaches the current handlers through this ref.
  const handlers = useRef({ advance, submit, keys })
  handlers.current = { advance, submit, keys }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (e.key === ' ' || e.key === 'Enter') {
        // A focused control handles its own Space / Enter.
        if ((e.target as HTMLElement).closest('button, input, select, a')) return
        e.preventDefault()
        handlers.current.advance()
      } else {
        // Typing in a settings field is not an answer.
        if ((e.target as HTMLElement).closest('input, select, textarea')) return
        const answer = handlers.current.keys[e.key.toLowerCase()]
        if (answer !== undefined) handlers.current.submit(answer)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const scoreStats: Stat[] = [
    { label: 'Correct', value: `${stats.correct} / ${stats.graded}` },
    {
      label: 'Accuracy',
      value: stats.graded ? `${Math.round((100 * stats.correct) / stats.graded)}%` : '–',
    },
    {
      label: 'Avg',
      value: stats.graded ? `${(stats.doneAtMs / stats.graded / 1000).toFixed(2)}s` : '–',
    },
  ]

  return {
    phase,
    question,
    given,
    flash,
    scoreStats,
    elapsedMs: stopwatch.elapsedMs,
    advance,
    submit,
    reset,
  }
}
