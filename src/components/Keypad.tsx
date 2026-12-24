import { blurOnPointer } from '../utils/blurOnPointer'

const DIGITS = [0, 1, 2, 3, 4, 5, 6]

/** On-screen 0-6 answer buttons, for phones and for tapping instead of typing. */
export function Keypad({ disabled, onDigit }: { disabled: boolean; onDigit: (n: number) => void }) {
  return (
    <div className="keypad" role="group" aria-label="Answer">
      {DIGITS.map((n) => (
        <button
          key={n}
          type="button"
          disabled={disabled}
          onClick={(e) => {
            blurOnPointer(e)
            onDigit(n)
          }}
        >
          {n}
        </button>
      ))}
    </div>
  )
}
