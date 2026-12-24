import { useLayoutEffect, useRef } from 'react'

/**
 * A ref that always holds the value from the latest render. Lets a listener that is
 * attached once (such as a window keydown handler) call the current handlers.
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useLayoutEffect(() => {
    ref.current = value
  })
  return ref
}
