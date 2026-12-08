import { RiAddLine, RiArrowLeftLine, RiCheckLine, RiCloseLine, RiImageLine } from '@remixicon/react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'

import { formatEuros } from '@/components/catalogue/filters'
import { Card } from '@/components/Card'
import { Flag } from '@/components/Flag'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Badge from '@/components/ui/badge'
import * as Button from '@/components/ui/button'
import * as StatusBadge from '@/components/ui/status-badge'
import { useWishes } from '@/context/wishes-context'
import { getDestination, IELTS_FOR_LEVEL, monthlyCost, type Destination } from '@/data/destinations'
import { STUDENT } from '@/data/student'
import { cn } from '@/utils/cn'
import { NotFoundPage } from './NotFoundPage'

export function DestinationPage() {
  const { id } = useParams()
  const destination = getDestination(id)
  const wishes = useWishes()

  if (!destination) return <NotFoundPage />

  const inWishes = wishes.has(destination.id)
  const title = destination.fullName ? `${destination.name} (${destination.fullName})` : destination.name

  return (
    <>
      <PageHeader
        title={title}
        description={`${destination.city}, ${destination.country} · ${destination.continent}`}
        icon={<Flag code={destination.countryCode} className="size-12" />}
        actions={
          <>
            <Button.Root asChild variant="neutral" mode="stroke" size="medium">
              <Link to="/catalogue">
                <Button.Icon as={RiArrowLeftLine} />
                Back to catalogue
              </Link>
            </Button.Root>
            {inWishes ? (
              <Button.Root variant="primary" mode="lighter" size="medium" onClick={() => wishes.remove(destination.id)}>
                <Button.Icon as={RiCheckLine} />
                In my wishes
              </Button.Root>
            ) : (
              <Button.Root
                variant="primary"
                mode="filled"
                size="medium"
                disabled={wishes.isFull}
                onClick={() => wishes.add(destination.id)}
              >
                <Button.Icon as={RiAddLine} />
                Add to my wishes
              </Button.Root>
            )}
          </>
        }
      />

      <PageBody className="gap-6 pt-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <figure className="flex flex-col gap-2">
            <div className="flex h-70 flex-col items-center justify-center gap-2 rounded-2xl bg-bg-soft-200 px-4 text-center">
              <RiImageLine className="size-8 text-text-sub-600" aria-hidden />
              <p className="text-paragraph-sm text-text-sub-600">Campus photo coming soon, free licence only</p>
            </div>
            <figcaption className="text-paragraph-xs text-text-muted">Photo credit and licence will be shown here.</figcaption>
          </figure>

          <Card title="About the university">
            <p className="text-paragraph-sm text-text-sub-600">
              {destination.about ?? 'Description not written yet.'}
            </p>
            <h3 className="text-subheading-xs text-text-muted uppercase">Fields taught</h3>
            <ul className="flex flex-wrap gap-1.5">
              {destination.fields.map((field) => (
                <li key={field}>
                  <Badge.Root variant="stroke" color="gray" size="medium" className="text-text-sub-600">
                    {field}
                  </Badge.Root>
                </li>
              ))}
            </ul>
            {destination.localLife && (
              <>
                <hr className="border-stroke-soft-200" />
                <h3 className="text-subheading-xs text-text-muted uppercase">Local life</h3>
                <p className="text-paragraph-sm text-text-sub-600">{destination.localLife}</p>
              </>
            )}
            <p className="text-paragraph-xs text-text-muted">
              Sources: {destination.sources?.join(' · ') ?? 'to be added'}
            </p>
          </Card>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-90">
          <Eligibility destination={destination} />

          <Card title="Access conditions" aside={<Badge.Root variant="lighter" color="purple" size="medium">Fictional</Badge.Root>}>
            <dl className="flex flex-col gap-4">
              <Row label="Places available" value={destination.places} />
              <Row label="Minimum GPA" value={`${destination.minGpa.toFixed(1)} / 4`} />
              <Row
                label="Minimum English"
                value={`${destination.minEnglish} · IELTS ${IELTS_FOR_LEVEL[destination.minEnglish].toFixed(1)}`}
              />
              <Row label="Teaching language" value={destination.languages.join(', ')} />
            </dl>
          </Card>

          <Card title="Cost of living" aside={<Badge.Root variant="lighter" color="gray" size="medium">Estimate</Badge.Root>}>
            <dl className="flex flex-col gap-4">
              <Row label="Housing" value={formatEuros(destination.cost.housing)} />
              <Row label="Food" value={formatEuros(destination.cost.food)} />
              <Row label="Transport" value={formatEuros(destination.cost.transport)} />
              <Row label="Other" value={formatEuros(destination.cost.other)} />
              <Row label="Monthly estimate" value={formatEuros(monthlyCost(destination))} total />
            </dl>
            <p className="text-paragraph-xs text-text-muted">Source: to be added, with date</p>
          </Card>
        </div>
      </PageBody>
    </>
  )
}

function Eligibility({ destination }: { destination: Destination }) {
  const minIelts = IELTS_FOR_LEVEL[destination.minEnglish]
  const checks = [
    {
      ok: STUDENT.gpa >= destination.minGpa,
      text: `Your GPA ${STUDENT.gpa.toFixed(1)} ${STUDENT.gpa >= destination.minGpa ? 'meets' : 'is below'} the minimum (${destination.minGpa.toFixed(1)})`,
    },
    {
      ok: STUDENT.ielts >= minIelts,
      text: `Your English (IELTS ${STUDENT.ielts.toFixed(1)}) ${STUDENT.ielts >= minIelts ? 'meets' : 'is below'} ${destination.minEnglish}`,
    },
  ]
  const eligible = checks.every((check) => check.ok)

  return (
    <Card
      title="Your eligibility"
      aside={
        <StatusBadge.Root variant="light" status={eligible ? 'completed' : 'failed'}>
          <StatusBadge.Dot />
          {eligible ? 'Eligible' : 'Not eligible'}
        </StatusBadge.Root>
      }
    >
      <ul className="flex flex-col gap-4">
        {checks.map((check) => (
          <li key={check.text} className="flex items-center gap-2 text-paragraph-sm text-text-strong-950">
            <span
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full text-static-white',
                check.ok ? 'bg-success-base' : 'bg-error-base',
              )}
            >
              {check.ok ? (
                <RiCheckLine className="size-3.5" aria-hidden />
              ) : (
                <RiCloseLine className="size-3.5" aria-hidden />
              )}
            </span>
            {check.text}
          </li>
        ))}
      </ul>
      <p className="text-paragraph-xs text-text-sub-600">
        Eligible does not mean admitted: places are allocated by ranking once all wishes are in.
      </p>
    </Card>
  )
}


function Row({ label, value, total }: { label: string; value: ReactNode; total?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', total && 'border-t border-stroke-soft-200 pt-4')}>
      <dt className="text-paragraph-sm text-text-sub-600">{label}</dt>
      <dd className={cn('text-text-strong-950', total ? 'text-label-md' : 'text-label-sm')}>{value}</dd>
    </div>
  )
}
