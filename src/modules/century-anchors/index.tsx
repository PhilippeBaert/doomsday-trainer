import type { TrainingModule } from '../../types'
import { useState } from 'react'
import { InfoButton, InfoPanel } from '../../components/Info'
import { Keypad } from '../../components/Keypad'
import { ScoreBar } from '../../components/ScoreBar'
import { blurOnPointer } from '../../utils/blurOnPointer'
import { useDigitQuiz } from '../../hooks/useDigitQuiz'
import { usePersistentState } from '../../hooks/usePersistentState'
import { DAYS } from '../weekday-numbers/logic'
import { MAX_CENTURY, MIN_CENTURY, centuryAnchor, nextCentury } from './logic'

interface Settings {
  min: number
  max: number
  showDay: boolean
}

const DEFAULT_SETTINGS: Settings = { min: 1700, max: 2000, showDay: true }

function Stepper(props: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  const { label, value, min, max, onChange } = props
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <button
        type="button"
        aria-label={`${label}: one century earlier`}
        disabled={value <= min}
        onClick={(e) => {
          blurOnPointer(e)
          onChange(value - 100)
        }}
      >
        −
      </button>
      <output>{value}</output>
      <button
        type="button"
        aria-label={`${label}: one century later`}
        disabled={value >= max}
        onClick={(e) => {
          blurOnPointer(e)
          onChange(value + 100)
        }}
      >
        +
      </button>
    </div>
  )
}

/** The four anchors in the order they repeat, each with its centuries from 1300 to 2400. */
const ANCHOR_ROWS = [1700, 1800, 1900, 2000].map((first) => ({
  anchor: centuryAnchor(first),
  centuries: [first - 400, first, first + 400],
}))

function HowTo() {
  return (
    <>
      <p>
        Each century has an anchor day: the doomsday of its year 00. Everything else in the rule is
        counted from it. The pattern <strong>Sunday → Friday → Wednesday → Tuesday</strong> repeats
        every 400 years.
      </p>
      <table className="list">
        <thead>
          <tr>
            <th scope="col">Anchor</th>
            <th scope="col">#</th>
            <th scope="col">Centuries</th>
          </tr>
        </thead>
        <tbody>
          {ANCHOR_ROWS.map((row) => (
            <tr key={row.anchor}>
              <td>{DAYS[row.anchor].name}</td>
              <td>{row.anchor}</td>
              <td>
                {row.centuries[0]} · <strong>{row.centuries[1]}</strong> · {row.centuries[2]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Learn the four in bold (0, 5, 3, 2). For any other century, add or subtract 400 years until
        you land on one of them.
      </p>
    </>
  )
}

function CenturyAnchors() {
  const [settings, setSettings] = usePersistentState('century-anchors.settings', DEFAULT_SETTINGS)
  const quiz = useDigitQuiz<number>({
    next: (prev) => nextCentury(settings.min, settings.max, prev),
    answerOf: centuryAnchor,
  })
  const { phase, question: century } = quiz
  const [infoOpen, setInfoOpen] = useState(false)

  const change = (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    quiz.reset()
  }

  const anchor = century === null ? null : centuryAnchor(century)
  let hint: string
  if (phase === 'idle') hint = 'Space or tap to start'
  else if (phase === 'asking') hint = 'Type or tap the anchor number'
  else hint = `You answered ${quiz.given} · Space or tap to continue`

  return (
    <div className="trainer">
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset}>
        <InfoButton
          open={infoOpen}
          onToggle={() => setInfoOpen((open) => !open)}
          label="How the century anchors work"
          panelId="century-anchors-info"
        />
      </ScoreBar>

      <InfoPanel id="century-anchors-info" open={infoOpen}>
        <HowTo />
      </InfoPanel>

      <button type="button" className={`card ${phase}`} onClick={quiz.advance} aria-live="polite">
        {quiz.flash > 0 && <span key={quiz.flash} className="flash" />}
        {century === null ? (
          <span className="prompt small">Ready?</span>
        ) : phase === 'wrong' && anchor !== null ? (
          <>
            <span className="prompt small">{century}</span>
            <span className="answer">{anchor}</span>
            {settings.showDay && <span className="mnemonic">{DAYS[anchor].name}</span>}
          </>
        ) : (
          <span className="prompt">{century}</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      <Keypad disabled={phase !== 'asking'} onDigit={quiz.submit} />

      <fieldset className="settings">
        <legend>Settings</legend>
        <div className="steppers">
          <Stepper
            label="From"
            value={settings.min}
            min={MIN_CENTURY}
            max={settings.max}
            onChange={(min) => change({ min })}
          />
          <Stepper
            label="To"
            value={settings.max}
            min={settings.min}
            max={MAX_CENTURY}
            onChange={(max) => change({ max })}
          />
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.showDay}
            onClick={blurOnPointer}
            onChange={(e) => setSettings((s) => ({ ...s, showDay: e.target.checked }))}
          />
          Show the day name with the correction
        </label>
      </fieldset>
    </div>
  )
}

export const centuryAnchors: TrainingModule = {
  id: 'century-anchors',
  title: 'Century anchors',
  description:
    'Give the anchor number of each century. The pattern 2, 0, 5, 3 (Tuesday, Sunday, Friday, Wednesday) repeats every 400 years.',
  Component: CenturyAnchors,
}
