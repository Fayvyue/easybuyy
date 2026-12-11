import { useCallback, useState } from 'react'

/**
 * Syncs React state safely with window.localStorage.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      if (item !== null) {
        return JSON.parse(item)
      }
    } catch {
      // Fallback safely if localStorage is unavailable or corrupted
    }
    return typeof initialValue === 'function' ? initialValue() : initialValue
  })

  const setValue = useCallback(
    (valueOrUpdater) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof valueOrUpdater === 'function'
            ? valueOrUpdater(prev)
            : valueOrUpdater
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue))
        } catch {
          // Ignore storage quota errors
        }
        return nextValue
      })
    },
    [key],
  )

  return [storedValue, setValue]
}
