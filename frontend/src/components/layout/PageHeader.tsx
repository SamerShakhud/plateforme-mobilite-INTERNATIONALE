import type { ReactNode } from 'react'

import { useDocumentTitle } from '@/hooks/use-document-title'
import { cn } from '@/utils/cn'

type PageHeaderProps = {
  title: string
  description?: ReactNode
  actions?: ReactNode
  icon?: ReactNode
}

// tabIndex -1 on the h1 so AppLayout can focus it after navigation.
export function PageHeader({ title, description, actions, icon }: PageHeaderProps) {
  useDocumentTitle(title)

  return (
    <header className="relative flex flex-wrap items-center gap-3 px-4 py-5 sm:px-8">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {icon}
        <div className="min-w-0 flex-1">
          <h1 tabIndex={-1} className="text-label-lg text-text-strong-950 outline-none">
            {title}
          </h1>
          {description && <p className="mt-1 text-paragraph-sm text-text-sub-600">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      <div aria-hidden className="absolute inset-x-4 bottom-0 h-px bg-stroke-soft-200 sm:inset-x-8" />
    </header>
  )
}

export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-4 px-4 pt-5 pb-8 sm:px-8', className)}>{children}</div>
}
