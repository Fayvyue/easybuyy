import { useEffect, useState } from 'react'

/**
 * Debounces rapidly changing values (such as live search input).
 */
export function useDebounce(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
