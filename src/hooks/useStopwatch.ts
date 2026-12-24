import { useCallback, useEffect, useRef, useState } from 'react'

/** Count-up timer. Idle until start(); pause() and resume() hold and continue it; reset() zeroes it. */
export function useStopwatch() {
  /** Time banked before the current run; startedAt is null while idle or paused. */
  const banked = useRef(0)
  const startedAt = useRef<number | null>(null)
  const [running, setRunning] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)

  /** Exact elapsed time right now; elapsedMs only refreshes ten times a second. */
  const read = useCallback(
    () => banked.current + (startedAt.current === null ? 0 : performance.now() - startedAt.current),
    [],
  )

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setElapsedMs(read()), 100)
    return () => clearInterval(id)
  }, [running, read])

  const start = useCallback(() => {
    banked.current = 0
    startedAt.current = performance.now()
    setElapsedMs(0)
    setRunning(true)
  }, [])

  const pause = useCallback(() => {
    banked.current = read()
    startedAt.current = null
    setElapsedMs(banked.current)
    setRunning(false)
  }, [read])

  const resume = useCallback(() => {
    if (startedAt.current !== null) return
    startedAt.current = performance.now()
    setRunning(true)
  }, [])

  const reset = useCallback(() => {
    banked.current = 0
    startedAt.current = null
    setElapsedMs(0)
    setRunning(false)
  }, [])

  return { running, elapsedMs, read, start, pause, resume, reset }
}

export function formatClock(ms: number) {
  const total = Math.floor(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}
