import type { TrainingModule } from '../../types'
import { useState } from 'react'
import { InfoButton, InfoPanel } from '../../components/Info'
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

function HowTo() {
  return (
    <>
      <p>
        In every year a fixed set of easy dates (4/4, 6/6, 8/8, 10/10, 12/12, the last day of
        February…) all fall on the same weekday: the year&apos;s <strong>doomsday</strong>. Find
        that weekday, then count from the nearest of those dates to the one you were asked.
      </p>
      <p>
        Days are numbers: 0 = Sunday, 1 = Monday, … 6 = Saturday. Whenever a sum goes above 6, take
        away 7s.
      </p>

      <h3>1. Century anchor</h3>
      <p>
        Take the century and recall its anchor: 1700 → 0, 1800 → 5, 1900 → 3, 2000 → 2. The pattern
        repeats every 400 years.
      </p>

      <h3>2. Year offset</h3>
      <p>Take the last two digits of the year and turn them into an offset from 0 to 6.</p>
      <ul>
        <li>
          <strong>Method A:</strong> go back to the nearest zero year (00, 28, 56, 84). Offset =
          years past it + (years past it ÷ 4, rounded down).
        </li>
        <li>
          <strong>Method B:</strong> every full 12 years counts 1 (12 → 1, 24 → 2, … 84 → 7 → 0).
          Add the leftover years and the leftover ÷ 4, rounded down.
        </li>
      </ul>

      <h3>3. Doomsday of the year</h3>
      <p>
        Anchor + offset, minus 7 if needed. That is the weekday of every doomsday date this year.
      </p>

      <h3>4. From the nearest doomsday to your date</h3>
      <p>
        Recall the doomsday date of the month (in a leap year January and February use 4/1 and
        29/2), hop in steps of 7 to get close, and count the remaining days forwards or backwards.
      </p>

      <h3>Example: 14 July 1789</h3>
      <ol>
        <li>Century 1700 → Sunday (0).</li>
        <li>89 is 5 years past 84, plus 5 ÷ 4 = 1 leap year → offset 6.</li>
        <li>0 + 6 = 6 → the doomsday of 1789 is a Saturday.</li>
        <li>11/7 is a doomsday, so a Saturday. 14/7 is 3 days later → Tuesday (2).</li>
      </ol>
      <p>Each step has its own module (tabs 1 to 5) if one of them is slowing you down.</p>
    </>
  )
}

function FullDate() {
  const [settings, setSettings] = usePersistentState('full-date.settings', DEFAULT_SETTINGS)
  const quiz = useDigitQuiz<DateQuestion>({
    next: () => nextDate(settings.from, settings.to),
    answerOf: weekdayOf,
  })
  const { phase, question } = quiz
  const [infoOpen, setInfoOpen] = useState(false)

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
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset}>
        <InfoButton
          open={infoOpen}
          onToggle={() => setInfoOpen((open) => !open)}
          label="How the Doomsday rule works"
          panelId="full-date-info"
        />
      </ScoreBar>

      <InfoPanel id="full-date-info" open={infoOpen}>
        <HowTo />
      </InfoPanel>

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
