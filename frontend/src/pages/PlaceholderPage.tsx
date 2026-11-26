import { RiToolsLine } from '@remixicon/react'

import { PageBody, PageHeader } from '@/components/layout/PageHeader'

// Used by the routes that don't have their screen yet.
export function PlaceholderPage({ title, description }: { title: string; description?: string }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <PageBody>
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-stroke-sub-300 bg-bg-weak-50 p-6">
          <RiToolsLine aria-hidden className="size-5 text-text-sub-600" />
          <p className="text-paragraph-sm text-text-sub-600">This screen is not built yet.</p>
        </div>
      </PageBody>
    </>
  )
}
