import type { ReactNode } from 'react'

import { cn } from '@/utils/cn'

type CardProps = {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, aside, className, children }: CardProps) {
  return (
    <section className={cn('flex flex-col gap-4 rounded-2xl border border-stroke-soft-200 bg-bg-white-0 p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-label-md text-text-strong-950">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
