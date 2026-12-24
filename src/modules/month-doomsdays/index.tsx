import { useEffect, useState } from 'react'
import type { TrainingModule } from '../../types'
import { InfoButton, InfoPanel } from '../../components/Info'
import { ScoreBar } from '../../components/ScoreBar'
import { blurOnPointer } from '../../utils/blurOnPointer'
import { useLatest } from '../../hooks/useLatest'
import { usePersistentState } from '../../hooks/usePersistentState'
import { useStopwatch } from '../../hooks/useStopwatch'
import { MONTHS, allDoomsdays, nextMonth } from './logic'

const DEFAULT_SETTINGS = { showRemember: true, showAll: true }

/** idle: waiting to start · asking: month shown · revealed: answer shown */
type Phase = 'idle' | 'asking' | 'revealed'

const NO_STATS = { done: 0, doneAtMs: 0 }

function HowTo() {
  return (
    <>
      <p>
        All these dates fall on the <strong>same weekday</strong> within a given year. That weekday
        is the year&apos;s doomsday. It changes every year, but the dates always share it.
      </p>
      <div className="table-scroll">
        <table className="list wide">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Month</th>
              <th scope="col">Doomsdays</th>
              <th scope="col">How to remember</th>
              <th scope="col">All doomsdays</th>
            </tr>
          </thead>
          <tbody>
            {MONTHS.map((month, m) => (
              <tr key={month.name}>
                <td>{m + 1}</td>
                <td>{month.name}</td>
                <td>
                  <strong>{month.main.join(', ')}</strong>
                  {month.leapMain && (
                    <>
                      {' '}
                      (leap: <strong>{month.leapMain.join(', ')}</strong>)
                    </>
                  )}
                </td>
                <td>{month.remember}</td>
                <td>
                  {allDoomsdays(m).join(', ')}
                  {month.leapMain && ` (leap: ${allDoomsdays(m, true).join(', ')})`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function MonthDoomsdaysTrainer() {
  const [settings, setSettings] = usePersistentState('month-doomsdays.settings', DEFAULT_SETTINGS)
  const [phase, setPhase] = useState<Phase>('idle')
  const [monthIndex, setMonthIndex] = useState<number | null>(null)
  const [stats, setStats] = useState(NO_STATS)
  const [infoOpen, setInfoOpen] = useState(false)
  const stopwatch = useStopwatch()

  const deal = () => {
    setMonthIndex(nextMonth(monthIndex))
    setPhase('asking')
  }

  const reset = () => {
    stopwatch.reset()
    setStats(NO_STATS)
    setMonthIndex(null)
    setPhase('idle')
  }

  /** Space / Enter / tap on the card. */
  const advance = () => {
    if (phase === 'idle') {
      stopwatch.start()
      deal()
    } else if (phase === 'asking') {
      // Only the time to recall counts; reading the answer does not.
      const doneAtMs = stopwatch.read()
      stopwatch.pause()
      setStats((s) => ({ done: s.done + 1, doneAtMs }))
      setPhase('revealed')
    } else {
      stopwatch.resume()
      deal()
    }
  }

  // The listener is attached once; it reaches the current handler through this ref.
  const advanceRef = useLatest(advance)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (e.key !== ' ' && e.key !== 'Enter') return
      // A focused control handles its own Space / Enter.
      if ((e.target as HTMLElement).closest('button, input, select, a')) return
      e.preventDefault()
      advanceRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [advanceRef])

  const month = monthIndex === null ? null : MONTHS[monthIndex]
  let hint: string
  if (phase === 'idle') hint = 'Space or tap to start'
  else if (phase === 'asking') hint = 'Say the doomsdays, then Space or tap to reveal'
  else hint = 'Space or tap for the next one'

  return (
    <div className="trainer">
      <ScoreBar
        stats={[
          { label: 'Cards', value: String(stats.done) },
          {
            label: 'Avg',
            value: stats.done ? `${(stats.doneAtMs / stats.done / 1000).toFixed(2)}s` : '–',
          },
        ]}
        elapsedMs={stopwatch.elapsedMs}
        onReset={reset}
      >
        <InfoButton
          open={infoOpen}
          onToggle={() => setInfoOpen((open) => !open)}
          label="Overview of the doomsdays in every month"
          panelId="month-doomsdays-info"
        />
      </ScoreBar>

      <InfoPanel id="month-doomsdays-info" open={infoOpen}>
        <HowTo />
      </InfoPanel>

      <button type="button" className={`card ${phase}`} onClick={advance} aria-live="polite">
        {month === null || monthIndex === null ? (
          <span className="prompt small">Ready?</span>
        ) : phase === 'revealed' ? (
          <>
            <span className="prompt small">{month.name}</span>
            <span className="answer">
              {month.main.join(', ')}
              {month.leapMain && <span className="leap"> (leap: {month.leapMain.join(', ')})</span>}
            </span>
            {settings.showRemember && <span className="remember">{month.remember}</span>}
            {settings.showAll && (
              <span className="all-days">
                All: {allDoomsdays(monthIndex).join(', ')}
                {month.leapMain && ` (leap: ${allDoomsdays(monthIndex, true).join(', ')})`}
              </span>
            )}
          </>
        ) : (
          <span className="prompt">{month.name}</span>
        )}
        <span className="hint">{hint}</span>
      </button>

      <fieldset className="settings">
        <legend>Settings</legend>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.showRemember}
            onClick={blurOnPointer}
            onChange={(e) => setSettings((s) => ({ ...s, showRemember: e.target.checked }))}
          />
          Show how to remember
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.showAll}
            onClick={blurOnPointer}
            onChange={(e) => setSettings((s) => ({ ...s, showAll: e.target.checked }))}
          />
          Show all doomsdays of the month
        </label>
      </fieldset>
    </div>
  )
}

export const monthDoomsdays: TrainingModule = {
  id: 'month-doomsdays',
  title: 'Doomsdays per month',
  description:
    "For each month, recall the dates that fall on the year's doomsday. All of them share the same weekday within a year.",
  Component: MonthDoomsdaysTrainer,
}
