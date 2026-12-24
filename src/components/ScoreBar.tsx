import type { ReactNode } from 'react'
import { formatClock } from '../hooks/useStopwatch'

export interface Stat {
  label: string
  value: string
}

interface Props {
  stats: Stat[]
  elapsedMs: number
  onReset: () => void
  /** Extra controls shown next to Reset, such as an info button. */
  children?: ReactNode
}

export function ScoreBar({ stats, elapsedMs, onReset, children }: Props) {
  return (
    <div className="scorebar">
      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
        <div className="stat">
          <dt>Time</dt>
          <dd>{formatClock(elapsedMs)}</dd>
        </div>
      </dl>
      <div className="scorebar-actions">
        {children}
        <button
          type="button"
          className="reset"
          onClick={(e) => {
            e.currentTarget.blur()
            onReset()
          }}
        >
          Reset
        </button>
      </div>
    </div>
  )
}
