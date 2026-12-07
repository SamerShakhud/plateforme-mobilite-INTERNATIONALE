import { RiAddLine, RiArrowDownLine, RiArrowUpLine, RiCalendarLine, RiDeleteBinLine, RiEarthLine } from '@remixicon/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'

import { Flag } from '@/components/Flag'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Button from '@/components/ui/button'
import * as StatusBadge from '@/components/ui/status-badge'
import { useWishes } from '@/context/wishes-context'
import { getDestination, IELTS_FOR_LEVEL, type Destination } from '@/data/destinations'
import { MAX_WISHES, STUDENT } from '@/data/student'

const isEligible = (d: Destination) => STUDENT.gpa >= d.minGpa && STUDENT.ielts >= IELTS_FOR_LEVEL[d.minEnglish]

export function WishesPage() {
  const wishes = useWishes()
  const listRef = useRef<HTMLOListElement>(null)
  const [announcement, setAnnouncement] = useState('')
  const [submitMessage, setSubmitMessage] = useState('')
  const destinations = wishes.wishes.map(getDestination).filter((d) => d !== undefined)

  function move(destination: Destination, offset: -1 | 1) {
    const to = wishes.wishes.indexOf(destination.id) + offset
    wishes.move(destination.id, offset)
    setAnnouncement(`${destination.name} moved to rank ${to + 1}.`)
    // At the top or bottom the pressed button gets disabled, so move focus to the other arrow.
    if (to === 0 || to === wishes.wishes.length - 1) {
      requestAnimationFrame(() => {
        listRef.current
          ?.querySelector<HTMLButtonElement>(`[data-wish="${destination.id}"] [data-move="${offset === -1 ? 'down' : 'up'}"]`)
          ?.focus()
      })
    }
  }

  function remove(destination: Destination) {
    wishes.remove(destination.id)
    setAnnouncement(`${destination.name} removed from your wishes.`)
    requestAnimationFrame(() => listRef.current?.focus())
  }

  return (
    <>
      <PageHeader
        title="My wishes"
        description={`Rank up to ${MAX_WISHES} destinations, from most to least wanted. You can change them until 15 March 2027.`}
        actions={
          <>
            <Button.Root asChild variant="neutral" mode="stroke" size="medium">
              <Link to="/catalogue">
                <Button.Icon as={RiEarthLine} />
                Browse catalogue
              </Link>
            </Button.Root>
            <Button.Root
              variant="primary"
              mode="filled"
              size="medium"
              onClick={() => setSubmitMessage('Submitting wishes is not connected yet.')}
            >
              Submit my wishes
            </Button.Root>
          </>
        }
      />

      <PageBody className="gap-6 pt-6 lg:flex-row lg:items-start">
        <section aria-labelledby="wish-count" className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="wish-count" className="text-label-md text-text-strong-950">
              {destinations.length} of {MAX_WISHES} wishes
            </h2>
            <p role="status" className="text-paragraph-xs text-text-sub-600">
              {submitMessage}
            </p>
          </div>

          <ol ref={listRef} tabIndex={-1} aria-labelledby="wish-count" className="flex flex-col gap-3 outline-none">
            {destinations.map((destination, index) => (
              <li
                key={destination.id}
                data-wish={destination.id}
                className="flex items-center gap-3 rounded-xl border border-stroke-soft-200 bg-bg-white-0 p-3"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-lighter text-label-sm text-primary-dark">
                  <span className="sr-only">Rank </span>
                  {index + 1}
                </span>
                <Flag code={destination.countryCode} className="size-8" />
                <div className="min-w-0 flex-1">
                  <Link to={`/destinations/${destination.id}`} className="block truncate text-label-md text-text-strong-950 hover:underline">
                    {destination.name}
                  </Link>
                  <p className="truncate text-paragraph-xs text-text-sub-600">
                    {destination.city}, {destination.country}
                  </p>
                </div>
                {isEligible(destination) ? (
                  <StatusBadge.Root variant="light" status="completed">
                    <StatusBadge.Dot />
                    Eligible
                  </StatusBadge.Root>
                ) : (
                  <StatusBadge.Root variant="light" status="failed">
                    <StatusBadge.Dot />
                    Not eligible
                  </StatusBadge.Root>
                )}
                <div className="flex gap-1">
                  <IconButton
                    label={`Move ${destination.name} up`}
                    icon={RiArrowUpLine}
                    data-move="up"
                    disabled={index === 0}
                    onClick={() => move(destination, -1)}
                  />
                  <IconButton
                    label={`Move ${destination.name} down`}
                    icon={RiArrowDownLine}
                    data-move="down"
                    disabled={index === destinations.length - 1}
                    onClick={() => move(destination, 1)}
                  />
                  <IconButton
                    label={`Remove ${destination.name}`}
                    icon={RiDeleteBinLine}
                    onClick={() => remove(destination)}
                  />
                </div>
              </li>
            ))}

            {Array.from({ length: MAX_WISHES - destinations.length }, (_, i) => (
              <li
                key={`empty-${i}`}
                className="flex items-center gap-3 rounded-xl border border-dashed border-stroke-sub-300 bg-bg-weak-50 py-3 pr-3 pl-3 sm:pl-11"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-stroke-soft-200 bg-bg-white-0 text-label-sm text-text-muted">
                  <span className="sr-only">Rank </span>
                  {destinations.length + i + 1}
                </span>
                <p className="flex-1 text-paragraph-sm text-text-sub-600">Empty slot · add a destination from the catalogue</p>
                <Button.Root asChild variant="primary" mode="lighter" size="xsmall">
                  <Link to="/catalogue">
                    <Button.Icon as={RiAddLine} />
                    Browse catalogue
                  </Link>
                </Button.Root>
              </li>
            ))}
          </ol>

          <p className="text-paragraph-xs text-text-sub-600">
            Tip: use the arrow buttons to reorder. Everything on this page works with the keyboard.
          </p>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>
        </section>

        <aside aria-labelledby="how-it-works" className="flex w-full shrink-0 flex-col gap-3 rounded-2xl bg-bg-weak-50 p-5 lg:w-85">
          <h2 id="how-it-works" className="text-label-md text-text-strong-950">
            How allocation works
          </h2>
          <ol className="flex flex-col gap-3">
            {[
              'Each destination ranks applicants by a weighted score (GPA, English, student life…).',
              "Students below a destination's minimum GPA or English level are not considered for it.",
              'The algorithm gives each student the best wish they can get. Your result explains every refused wish.',
            ].map((step, index) => (
              <li key={step} className="flex items-start gap-2.5 text-paragraph-sm text-text-sub-600">
                <span
                  aria-hidden
                  className="flex size-5 shrink-0 items-center justify-center rounded-full border border-stroke-soft-200 bg-bg-white-0 text-paragraph-xs"
                >
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-2 text-label-sm text-text-strong-950">
            <RiCalendarLine className="size-4" aria-hidden />
            Wishes close on 15 March 2027
          </p>
        </aside>
      </PageBody>
    </>
  )
}

type IconButtonProps = {
  label: string
  icon: typeof RiArrowUpLine
  disabled?: boolean
  onClick: () => void
  'data-move'?: 'up' | 'down'
}

function IconButton({ label, icon, ...rest }: IconButtonProps) {
  return (
    <Button.Root variant="neutral" mode="ghost" size="xsmall" aria-label={label} className="w-8 px-0" {...rest}>
      <Button.Icon as={icon} />
    </Button.Root>
  )
}
