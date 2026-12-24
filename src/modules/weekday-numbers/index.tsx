import { useEffect, useState } from 'react'
import type { TrainingModule } from '../../types'
import { InfoButton, InfoPanel } from '../../components/Info'
import { ScoreBar, type Stat } from '../../components/ScoreBar'
import { blurOnPointer } from '../../utils/blurOnPointer'
import { useLatest } from '../../hooks/useLatest'
import { usePersistentState } from '../../hooks/usePersistentState'
import { useStopwatch } from '../../hooks/useStopwatch'
import {
  DAYS,
  answerText,
  checkAnswer,
  nextQuestion,
  promptText,
  type Direction,
  type Question,
} from './logic'

interface Settings {
  direction: Direction
  typing: boolean
  mnemonic: boolean
}

const DEFAULT_SETTINGS: Settings = { direction: 'mixed', typing: false, mnemonic: true }

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'num-to-day', label: 'Number → Day' },
  { value: 'day-to-num', label: 'Day → Number' },
  { value: 'mixed', label: 'Mixed' },
]

/** idle: waiting to start · asking: question shown · revealed: answer shown · wrong: typed answer was wrong */
type Phase = 'idle' | 'asking' | 'revealed' | 'wrong'

interface Stats {
  done: number
  graded: number
  correct: number
  /** Stopwatch reading when the last card was completed, for a stable average. */
  doneAtMs: number
}

const NO_STATS: Stats = { done: 0, graded: 0, correct: 0, doneAtMs: 0 }
const DIGITS = [0, 1, 2, 3, 4, 5, 6]

function HowTo() {
  return (
    <>
      <p>
        Every day of the week gets a number, starting with <strong>0 for Sunday</strong> and ending
        with 6 for Saturday. The Doomsday rule does all its sums with these numbers, so the link
        between day and number has to be instant in both directions.
      </p>
      <table className="list">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Day</th>
            <th scope="col">Mnemonic</th>
          </tr>
        </thead>
        <tbody>
          {DAYS.map((day, n) => (
            <tr key={day.name}>
              <td>{n}</td>
              <td>{day.name}</td>
              <td>
                <em>{day.mnemonic}</em>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Whenever a sum goes above 6, take away 7: the week simply starts again, so 8 is the same day
        as 1 (Monday).
      </p>
    </>
  )
}

function WeekdayNumbers() {
  const [settings, setSettings] = usePersistentState('weekday-numbers.settings', DEFAULT_SETTINGS)
  const [phase, setPhase] = useState<Phase>('idle')
  const [question, setQuestion] = useState<Question | null>(null)
  const [given, setGiven] = useState<number | null>(null)
  const [stats, setStats] = useState<Stats>(NO_STATS)
  const [flash, setFlash] = useState(0)
  const [infoOpen, setInfoOpen] = useState(false)
  const stopwatch = useStopwatch()

  const typingAvailable = settings.direction !== 'num-to-day'
  const typingOn = typingAvailable && settings.typing
  const typed = typingOn && question?.kind === 'day-to-num'

  const deal = () => {
    setGiven(null)
    setQuestion(nextQuestion(settings.direction, question))
    setPhase('asking')
  }

  const reset = () => {
    stopwatch.reset()
    setStats(NO_STATS)
    setQuestion(null)
    setGiven(null)
    setPhase('idle')
  }

  const complete = (wasCorrect?: boolean) => {
    const doneAtMs = stopwatch.read()
    setStats((s) => ({
      done: s.done + 1,
      graded: s.graded + (wasCorrect === undefined ? 0 : 1),
      correct: s.correct + (wasCorrect ? 1 : 0),
      doneAtMs,
    }))
  }

  /** Space / Enter / tap on the card. */
  const advance = () => {
    if (phase === 'idle') {
      stopwatch.start()
      deal()
    } else if (phase === 'asking' && !typed) {
      // Only the time to recall counts; reading the answer does not.
      complete()
      stopwatch.pause()
      setPhase('revealed')
    } else if (phase === 'revealed') {
      stopwatch.resume()
      deal()
    } else if (phase === 'wrong') {
      stopwatch.resume()
      deal()
    }
  }

  const submit = (n: number) => {
    if (phase !== 'asking' || !typed || !question) return
    const ok = checkAnswer(question, n)
    complete(ok)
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
  const handlers = useLatest({ advance, submit })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (e.key === ' ' || e.key === 'Enter') {
        // A focused control handles its own Space / Enter.
        if ((e.target as HTMLElement).closest('button, input, select, a')) return
        e.preventDefault()
        handlers.current.advance()
      } else if (/^[0-6]$/.test(e.key)) {
        handlers.current.submit(Number(e.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handlers])

  const change = (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    reset()
  }

  const avg = stats.done ? `${(stats.doneAtMs / stats.done / 1000).toFixed(2)}s` : '–'
  const scoreStats: Stat[] = typingOn
    ? [
        { label: 'Correct', value: `${stats.correct} / ${stats.graded}` },
        {
          label: 'Accuracy',
          value: stats.graded ? `${Math.round((100 * stats.correct) / stats.graded)}%` : '–',
        },
        ...(settings.direction === 'mixed' ? [{ label: 'Cards', value: String(stats.done) }] : []),
        { label: 'Avg', value: avg },
      ]
    : [
        { label: 'Cards', value: String(stats.done) },
        { label: 'Avg', value: avg },
      ]

  const showAnswer = phase === 'revealed' || phase === 'wrong'
  let hint: string
  if (phase === 'idle') hint = 'Space or tap to start'
  else if (phase === 'asking') hint = typed ? 'Type 0–6' : 'Say it, then Space or tap to reveal'
  else if (phase === 'revealed') hint = 'Space or tap for the next one'
  else hint = `You answered ${given} · Space or tap to continue`

  return (
    <div className="trainer">
      <ScoreBar stats={scoreStats} elapsedMs={stopwatch.elapsedMs} onReset={reset}>
        <InfoButton
          open={infoOpen}
          onToggle={() => setInfoOpen((open) => !open)}
          label="How the weekday numbers work"
          panelId="weekday-numbers-info"
        />
      </ScoreBar>

      <InfoPanel id="weekday-numbers-info" open={infoOpen}>
        <HowTo />
      </InfoPanel>

      <button type="button" className={`card ${phase}`} onClick={advance} aria-live="polite">
        {flash > 0 && <span key={flash} className="flash" />}
        {question ? (
          <>
            <span className={showAnswer ? 'prompt small' : 'prompt'}>{promptText(question)}</span>
            {showAnswer && (
              <>
                <span className="answer">{answerText(question)}</span>
                {settings.mnemonic && (
                  <span className="mnemonic">{DAYS[question.day].mnemonic}</span>
                )}
              </>
            )}
          </>
        ) : (
          <span className="prompt small">Ready?</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      {typingOn && (
        <div className="keypad" role="group" aria-label="Answer">
          {DIGITS.map((n) => (
            <button
              key={n}
              type="button"
              disabled={phase !== 'asking' || !typed}
              onClick={(e) => {
                blurOnPointer(e)
                submit(n)
              }}
            >
              {n}
            </button>
          ))}
        </div>
      )}

      <fieldset className="settings">
        <legend>Settings</legend>
        <div className="segmented" role="group" aria-label="Direction">
          {DIRECTIONS.map((d) => (
            <button
              key={d.value}
              type="button"
              aria-pressed={settings.direction === d.value}
              onClick={(e) => {
                blurOnPointer(e)
                if (settings.direction !== d.value) change({ direction: d.value })
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        {typingAvailable && (
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.typing}
              onClick={blurOnPointer}
              onChange={(e) => change({ typing: e.target.checked })}
            />
            Type the number instead of saying it
          </label>
        )}
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.mnemonic}
            onClick={blurOnPointer}
            onChange={(e) => setSettings((s) => ({ ...s, mnemonic: e.target.checked }))}
          />
          Show the mnemonic with the answer
        </label>
      </fieldset>
    </div>
  )
}

export const weekdayNumbers: TrainingModule = {
  id: 'weekday-numbers',
  title: 'Weekday numbers',
  description: 'Link each day of the week to its number: 0 is Sunday, 6 is Saturday.',
  Component: WeekdayNumbers,
}
