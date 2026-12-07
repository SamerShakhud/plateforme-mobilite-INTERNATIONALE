import { RiArrowRightSLine, RiCheckLine, RiCloseLine, RiInformationLine } from '@remixicon/react'
import { Link } from 'react-router'

import { Card } from '@/components/Card'
import { Flag } from '@/components/Flag'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Button from '@/components/ui/button'
import * as StatusBadge from '@/components/ui/status-badge'
import { getDestination } from '@/data/destinations'
import { RESULT, type WishOutcome } from '@/data/result'
import { cn } from '@/utils/cn'

const OUTCOME = {
  allocated: { badge: 'Allocated', status: 'completed', icon: RiCheckLine, iconBg: 'bg-success-base' },
  refused: { badge: 'Not allocated', status: 'failed', icon: RiCloseLine, iconBg: 'bg-error-base' },
  'not-needed': { badge: 'Not needed', status: 'disabled', icon: RiInformationLine, iconBg: 'bg-text-muted' },
} as const

export function ResultPage() {
  const destination = getDestination(RESULT.destinationId)

  return (
    <>
      <PageHeader
        title="My result"
        description={`Published ${RESULT.publishedOn} · ${RESULT.summary}`}
        actions={
          <Button.Root variant="primary" mode="filled" size="medium" onClick={() => window.print()}>
            Download summary (PDF)
          </Button.Root>
        }
      />

      <PageBody className="gap-6 pt-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          {destination && (
            <section
              aria-labelledby="assignment"
              className="flex flex-wrap items-center gap-4 rounded-2xl bg-success-lighter p-6"
            >
              <Flag code={destination.countryCode} className="size-12" />
              <div className="min-w-0 flex-1">
                <h2 id="assignment" className="text-subheading-xs text-success-dark uppercase">
                  You are going to
                </h2>
                <p className="text-title-h5 text-text-strong-950">
                  {destination.name}, {destination.city}, {destination.country}
                </p>
                <p className="mt-1 text-paragraph-sm text-text-sub-600">
                  Your wish no. {RESULT.wishRank} · {RESULT.semester} · Taught in {destination.languages.join(', ')}
                </p>
              </div>
              <Button.Root asChild variant="neutral" mode="stroke" size="small">
                <Link to={`/destinations/${destination.id}`}>
                  View destination
                  <Button.Icon as={RiArrowRightSLine} />
                </Link>
              </Button.Root>
            </section>
          )}

          <section aria-labelledby="why" className="rounded-2xl border border-stroke-soft-200 bg-bg-white-0 px-5 pt-5 pb-1">
            <h2 id="why" className="text-label-md text-text-strong-950">
              Why this result
            </h2>
            <p className="mb-3 text-paragraph-sm text-text-sub-600">
              Each wish is checked in your order. You get the first one where your score is high enough for the places
              left.
            </p>
            <ul>
              {RESULT.wishes.map((wish) => (
                <WishRow key={wish.ranks.join('-')} wish={wish} />
              ))}
            </ul>
          </section>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-85">
          <Card title="Your score" aside={<span className="text-title-h5 text-text-strong-950">{RESULT.score.total} / 100</span>}>
            <ul className="flex flex-col gap-4">
              {RESULT.score.criteria.map((criterion) => (
                <li key={criterion.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between gap-2 text-paragraph-sm">
                    <span className="text-text-sub-600">
                      {criterion.label} · weight {criterion.weight}%
                    </span>
                    <span className="text-label-sm text-text-strong-950">+{criterion.points.toFixed(1)}</span>
                  </div>
                  <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-bg-soft-200">
                    <div
                      className="h-full rounded-full bg-primary-base"
                      style={{ width: `${(criterion.points / criterion.weight) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-paragraph-xs text-text-muted">Bars show how much of each criterion's weight you earned.</p>
          </Card>

          <Card title="Allocation run">
            <dl className="flex flex-col gap-2.5 text-paragraph-sm">
              {[
                ['Algorithm', RESULT.run.algorithm],
                ['Rules', RESULT.run.configuration],
                ['Run ID', RESULT.run.id],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-text-sub-600">{label}</dt>
                  <dd className="text-right text-label-sm text-text-strong-950">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-paragraph-xs text-text-sub-600">
              Question about your result? Contact the mobility office from the{' '}
              <Link to="/help" className="underline underline-offset-2">
                Help page
              </Link>
              .
            </p>
          </Card>
        </div>
      </PageBody>
    </>
  )
}

function WishRow({ wish }: { wish: WishOutcome }) {
  const outcome = OUTCOME[wish.status]
  const Icon = outcome.icon
  const name = wish.destinationId ? getDestination(wish.destinationId)?.name : undefined
  const ranks = wish.ranks.length > 1 ? `${wish.ranks[0]} to ${wish.ranks.at(-1)}` : wish.ranks[0]

  return (
    <li className="flex items-start gap-3 border-t border-stroke-soft-200 py-3.5">
      <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-static-white', outcome.iconBg)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-label-sm text-text-strong-950">
            Wish {ranks}
            {name && ` · ${name}`}
          </h3>
          <StatusBadge.Root variant="light" status={outcome.status}>
            <StatusBadge.Dot />
            {outcome.badge}
          </StatusBadge.Root>
        </div>
        <p className="text-paragraph-sm text-text-sub-600">{wish.reason}</p>
      </div>
    </li>
  )
}

