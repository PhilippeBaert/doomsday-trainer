import type { ReactNode } from 'react'
import { blurOnPointer } from '../utils/blurOnPointer'

/** The round "i" button that shows or hides a module's explanation. Goes inside the ScoreBar. */
export function InfoButton(props: {
  open: boolean
  onToggle: () => void
  /** What the panel explains, for screen readers. */
  label: string
  panelId: string
}) {
  return (
    <button
      type="button"
      className="info-button"
      aria-label={props.label}
      aria-expanded={props.open}
      aria-controls={props.panelId}
      onClick={(e) => {
        blurOnPointer(e)
        props.onToggle()
      }}
    >
      i
    </button>
  )
}

/** The explanation itself, shown between the score bar and the card while open. */
export function InfoPanel(props: { id: string; open: boolean; children: ReactNode }) {
  if (!props.open) return null
  return (
    <section className="info" id={props.id}>
      {props.children}
    </section>
  )
}
