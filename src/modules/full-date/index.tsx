import type { TrainingModule } from '../../types'
import { Keypad } from '../../components/Keypad'
import { ScoreBar } from '../../components/ScoreBar'
import { YearField } from '../../components/YearField'
import { useDigitQuiz } from '../../hooks/useDigitQuiz'
import { usePersistentState } from '../../hooks/usePersistentState'
import { DAYS } from '../weekday-numbers/logic'
import {
  MAX_YEAR,
  MIN_YEAR,
  explain,
  formatDate,
  nextDate,
  weekdayOf,
  type DateQuestion,
} from './logic'

const DEFAULT_SETTINGS = { from: 1700, to: 2099 }

/** The worked solution shown after a wrong answer: every step, with both year-offset methods. */
function Steps({ question }: { question: DateQuestion }) {
  const e = explain(question)
  return (
    <span className="steps">
      <span className="step">
        <b>1</b>
        <span>{e.century}</span>
      </span>
      <span className="step">
        <b>2</b>
        <span>
          {e.year}
          <span className="method">
            <b>A</b> {e.methodA}
          </span>
          <span className="method">
            <b>B</b> {e.methodB}
          </span>
        </span>
      </span>
      <span className="step">
        <b>3</b>
        <span>{e.doomsday}</span>
      </span>
      <span className="step">
        <b>4</b>
        <span>{e.date}</span>
      </span>
    </span>
  )
}

function FullDate() {
  const [settings, setSettings] = usePersistentState('full-date.settings', DEFAULT_SETTINGS)
  const quiz = useDigitQuiz<DateQuestion>({
    next: () => nextDate(settings.from, settings.to),
    answerOf: weekdayOf,
  })
  const { phase, question } = quiz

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
  else if (phase === 'asking') hint = 'Type or tap the day: 0 = Sunday … 6 = Saturday'
  else {
    const given = quiz.given ?? 0
    hint = `You answered ${given} (${DAYS[given].name}) · Space or tap to continue`
  }

  return (
    <div className="trainer">
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset} />

      <button type="button" className={`card ${phase}`} onClick={quiz.advance} aria-live="polite">
        {quiz.flash > 0 && <span key={quiz.flash} className="flash" />}
        {question === null ? (
          <span className="prompt small">Ready?</span>
        ) : phase === 'wrong' ? (
          <>
            <span className="prompt small">{formatDate(question)}</span>
            <span className="answer verdict">
              {DAYS[weekdayOf(question)].name} ({weekdayOf(question)})
            </span>
            <Steps question={question} />
          </>
        ) : (
          <span className="prompt date">{formatDate(question)}</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      <Keypad disabled={phase !== 'asking'} onDigit={quiz.submit} />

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

export const fullDate: TrainingModule = {
  id: 'full-date',
  title: 'Full date',
  description: 'The whole Doomsday rule: given any date, find its day of the week.',
  Component: FullDate,
}
