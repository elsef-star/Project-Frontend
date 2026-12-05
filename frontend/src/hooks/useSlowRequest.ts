import { useEffect, useState } from 'react'

export function useSlowRequest(isPending: boolean, delay = 3000): boolean {
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    if (!isPending) {
      setIsSlow(false)
      return
    }

    const timer = window.setTimeout(() => setIsSlow(true), delay)

    return () => window.clearTimeout(timer)
  }, [isPending, delay])

  return isSlow
}
