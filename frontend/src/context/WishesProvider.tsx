import { useMemo, useState, type ReactNode } from 'react'

import { MAX_WISHES, STUDENT } from '@/data/student'
import { WishesContext, type WishesState } from './wishes-context'

// Wishes only live in memory until the API exists.
export function WishesProvider({ children }: { children: ReactNode }) {
  const [wishes, setWishes] = useState<string[]>(STUDENT.initialWishes)

  const value = useMemo<WishesState>(
    () => ({
      wishes,
      isFull: wishes.length >= MAX_WISHES,
      has: (id) => wishes.includes(id),
      add: (id) =>
        setWishes((current) =>
          current.includes(id) || current.length >= MAX_WISHES ? current : [...current, id],
        ),
      remove: (id) => setWishes((current) => current.filter((wish) => wish !== id)),
      move: (id, offset) =>
        setWishes((current) => {
          const from = current.indexOf(id)
          const to = from + offset
          if (from === -1 || to < 0 || to >= current.length) return current
          const next = [...current]
          next[from] = current[to]
          next[to] = id
          return next
        }),
    }),
    [wishes],
  )

  return <WishesContext.Provider value={value}>{children}</WishesContext.Provider>
}
