import type { TrainingModule } from '../../types'
import { ScoreBar } from '../../components/ScoreBar'
import { YearField } from '../../components/YearField'
import { blurOnPointer } from '../../utils/blurOnPointer'
import { useDigitQuiz } from '../../hooks/useDigitQuiz'
import { usePersistentState } from '../../hooks/usePersistentState'
import { MAX_YEAR, MIN_YEAR, isLeapYear, leapReason, nextLeapQuestion } from './logic'

const DEFAULT_SETTINGS = { from: 1700, to: 2099 }

/** Answers are passed around as 1 (leap) and 0 (not leap). */
const LEAP = 1
const NOT_LEAP = 0
const KEYS = { l: LEAP, y: LEAP, n: NOT_LEAP }

function LeapYears() {
  const [settings, setSettings] = usePersistentState('leap-years.settings', DEFAULT_SETTINGS)
  const quiz = useDigitQuiz<number>({
    next: (prev) => nextLeapQuestion(settings.from, settings.to, prev),
    answerOf: (year) => (isLeapYear(year) ? LEAP : NOT_LEAP),
    keys: KEYS,
  })
  const { phase, question: year } = quiz

  // Moving one end past the other drags the other end along.
  const setFrom = (from: number) => {
    setSettings((s) => ({ from, to: Math.max(s.to, from) }))
    quiz.reset()
  }
  const setTo = (to: number) => {
    setSettings((s) => ({ from: Math.min(s.from, to), to }))
    quiz.reset()
  }

  let hint: string
  if (phase === 'idle') hint = 'Space or tap to start'
  else if (phase === 'asking') hint = 'Leap year or not?'
  else {
    const said = quiz.given === LEAP ? 'leap year' : 'not a leap year'
    hint = `You answered ${said} · Space or tap to continue`
  }

  return (
    <div className="trainer">
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset} />

      <button type="button" className={`card ${phase}`} onClick={quiz.advance} aria-live="polite">
        {quiz.flash > 0 && <span key={quiz.flash} className="flash" />}
        {year === null ? (
          <span className="prompt small">Ready?</span>
        ) : phase === 'wrong' ? (
          <>
            <span className="prompt small">{year}</span>
            <span className="answer verdict">
              {isLeapYear(year) ? 'Leap year' : 'Not a leap year'}
            </span>
            <span className="remember">{leapReason(year)}</span>
          </>
        ) : (
          <span className="prompt">{year}</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      <div className="choices" role="group" aria-label="Answer">
        <button
          type="button"
          disabled={phase !== 'asking'}
          onClick={(e) => {
            blurOnPointer(e)
            quiz.submit(LEAP)
          }}
        >
          Leap year <kbd>L</kbd>
        </button>
        <button
          type="button"
          disabled={phase !== 'asking'}
          onClick={(e) => {
            blurOnPointer(e)
            quiz.submit(NOT_LEAP)
          }}
        >
          Not a leap year <kbd>N</kbd>
        </button>
      </div>

      <fieldset className="settings">
        <legend>Settings</legend>
        <div className="steppers">
          <YearField
            label="From"
            value={settings.from}
            min={MIN_YEAR}
            max={MAX_YEAR}
            onCommit={setFrom}
          />
          <YearField
            label="To"
            value={settings.to}
            min={MIN_YEAR}
            max={MAX_YEAR}
            onCommit={setTo}
          />
        </div>
      </fieldset>
    </div>
  )
}

export const leapYears: TrainingModule = {
  id: 'leap-years',
  title: 'Leap years',
  description:
    'Is the year a leap year? Leap years are divisible by 4, except century years, which must be divisible by 400.',
  Component: LeapYears,
}
