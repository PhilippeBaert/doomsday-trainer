import { useEffect, useState } from 'react'

/** useState that survives reloads. Stored objects are merged over the defaults, so new fields get a value. */
export function usePersistentState<T>(key: string, defaults: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw === null) return defaults
      const stored = JSON.parse(raw)
      const isObject = typeof defaults === 'object' && defaults !== null
      return isObject ? { ...defaults, ...stored } : stored
    } catch {
      return defaults
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage unavailable (private mode): settings just won't persist.
    }
  }, [key, value])

  return [value, setValue] as const
}
