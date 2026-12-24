import type { MouseEvent } from 'react'

/**
 * Drops focus after a mouse or touch click, so Space and Enter go back to the
 * trainer instead of re-pressing the control. Keyboard users keep their focus.
 */
export function blurOnPointer(e: MouseEvent<HTMLElement>) {
  if (e.detail > 0) e.currentTarget.blur()
}
