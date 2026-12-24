import type { TrainingModule } from '../../types'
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

function CenturyAnchors() {
  const [settings, setSettings] = usePersistentState('century-anchors.settings', DEFAULT_SETTINGS)
  const quiz = useDigitQuiz<number>({
    next: (prev) => nextCentury(settings.min, settings.max, prev),
    answerOf: centuryAnchor,
  })
  const { phase, question: century } = quiz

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
      <ScoreBar stats={quiz.scoreStats} elapsedMs={quiz.elapsedMs} onReset={quiz.reset} />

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
