import { useEffect, useState } from 'react'

/**
 * Live ticking countdown hook for Flash Sales banner.
 */
export function useCountdown(initialSeconds = 5 * 3600 + 24 * 60 + 10) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds)

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : initialSeconds))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [initialSeconds])

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  return { hours, minutes, seconds, formatted: `${hours}h : ${minutes}m : ${seconds}s` }
}
