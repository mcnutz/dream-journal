import { useCallback, useEffect, useRef } from 'react'

/**
 * Gibt eine stabile Funktion zurück, die den Aufruf um `delay` ms verzögert.
 * Mehrfache Aufrufe innerhalb des Fensters lösen nur einen Lauf aus.
 * Beim Unmount wird ein ausstehender Aufruf verworfen.
 */
export function useDebouncedCallback<Args extends unknown[]>(
  fn: (...args: Args) => void,
  delay = 500,
): (...args: Args) => void {
  const timer = useRef<number | null>(null)
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return useCallback(
    (...args: Args) => {
      if (timer.current) clearTimeout(timer.current)
      timer.current = window.setTimeout(() => fnRef.current(...args), delay)
    },
    [delay],
  )
}
