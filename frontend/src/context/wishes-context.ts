import { createContext, useContext } from 'react'

export type WishesState = {
  wishes: string[]
  isFull: boolean
  has: (id: string) => boolean
  add: (id: string) => void
  remove: (id: string) => void
  move: (id: string, offset: -1 | 1) => void
}

export const WishesContext = createContext<WishesState | null>(null)

export function useWishes() {
  const context = useContext(WishesContext)
  if (!context) throw new Error('useWishes must be used inside WishesProvider')
  return context
}
