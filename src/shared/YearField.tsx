import { useEffect, useState } from 'react'

/** A year field that applies its value on Enter or when you leave it, not on every keystroke. */
export function YearField(props: {
  label: string
  value: number
  min: number
  max: number
  onCommit: (year: number) => void
}) {
  const { label, value, min, max, onCommit } = props
  const [draft, setDraft] = useState(String(value))
  useEffect(() => setDraft(String(value)), [value])

  const commit = () => {
    const year = Math.round(Number(draft))
    if (draft.trim() === '' || !Number.isFinite(year)) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(max, Math.max(min, year))
    setDraft(String(clamped))
    if (clamped !== value) onCommit(clamped)
  }

  return (
    <label className="year-field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
        }}
      />
    </label>
  )
}
