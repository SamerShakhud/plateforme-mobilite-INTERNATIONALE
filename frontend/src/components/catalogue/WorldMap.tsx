import {
  RiAddLine,
  RiCheckLine,
  RiCloseLine,
  RiInformationLine,
  RiSubtractLine,
} from '@remixicon/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'

import worldMapUrl from '@/assets/world-map.svg'
import { Flag } from '@/components/Flag'
import * as Badge from '@/components/ui/badge'
import * as Button from '@/components/ui/button'
import * as CompactButton from '@/components/ui/compact-button'
import { useWishes } from '@/context/wishes-context'
import { IELTS_FOR_LEVEL, monthlyCost, type Destination } from '@/data/destinations'
import { cn } from '@/utils/cn'
import { formatEuros } from './filters'

const ZOOM_LEVELS = [1, 1.5, 2, 3]

// The map image is an equirectangular projection, so longitude and latitude
// map linearly to x and y.
function position(destination: Destination) {
  return {
    x: ((destination.lon + 180) / 360) * 100,
    y: ((90 - destination.lat) / 180) * 100,
  }
}

type WorldMapProps = {
  destinations: Destination[]
  onShowList: () => void
}

export function WorldMap({ destinations, onShowList }: WorldMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [zoomIndex, setZoomIndex] = useState(0)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const pendingCenter = useRef<{ x: number; y: number } | null>(null)
  const pinRefs = useRef(new Map<string, HTMLButtonElement>())

  const selected = destinations.find((d) => d.id === selectedId)
  // West to east, so pins are tabbed through in a predictable order.
  const pins = [...destinations].sort((a, b) => a.lon - b.lon)

  // Keep the same point in the middle when zooming.
  function zoom(step: -1 | 1) {
    const scroller = scrollerRef.current
    if (scroller) {
      pendingCenter.current = {
        x: (scroller.scrollLeft + scroller.clientWidth / 2) / scroller.scrollWidth,
        y: (scroller.scrollTop + scroller.clientHeight / 2) / scroller.scrollHeight,
      }
    }
    setZoomIndex((index) => Math.min(Math.max(index + step, 0), ZOOM_LEVELS.length - 1))
  }

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const center = pendingCenter.current
    if (!scroller || !center) return
    scroller.scrollLeft = center.x * scroller.scrollWidth - scroller.clientWidth / 2
    scroller.scrollTop = center.y * scroller.scrollHeight - scroller.clientHeight / 2
    pendingCenter.current = null
  }, [zoomIndex])

  function close() {
    if (!selectedId) return
    pinRefs.current.get(selectedId)?.focus()
    setSelectedId(null)
  }

  const zoomLevel = ZOOM_LEVELS[zoomIndex]

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stroke-soft-200 bg-bg-weak-50">
      <div ref={scrollerRef} className="max-h-[668px] overflow-auto">
        <div className="min-w-[640px] py-14" style={{ width: `${zoomLevel * 100}%` }}>
          <div
            className="relative aspect-[2/1]"
            onClick={(event) => {
              if (event.target === event.currentTarget) setSelectedId(null)
            }}
          >
            <img
              src={worldMapUrl}
              alt=""
              width={1200}
              height={600}
              className="pointer-events-none absolute inset-0 size-full select-none"
            />

            {pins.map((destination) => {
              const { x, y } = position(destination)
              const isSelected = destination.id === selectedId
              return (
                <div key={destination.id} className="contents">
                  <button
                    ref={(node) => {
                      if (node) pinRefs.current.set(destination.id, node)
                      else pinRefs.current.delete(destination.id)
                    }}
                    type="button"
                    aria-label={`${destination.name}, ${destination.city}, ${destination.country}`}
                    aria-expanded={isSelected}
                    onClick={() => setSelectedId(isSelected ? null : destination.id)}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className={cn(
                      'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-white bg-primary-base transition-[width,height] duration-200',
                      'before:absolute before:-inset-1.5 before:rounded-full',
                      isSelected
                        ? 'z-10 size-6 border-4 shadow-regular-md'
                        : 'size-4 border-3 shadow-regular-xs hover:bg-primary-darker',
                    )}
                  />
                  {isSelected && selected && <DestinationPopup destination={selected} onClose={close} x={x} y={y} />}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {destinations.length === 0 && (
        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-paragraph-sm text-text-sub-600">
          No destination matches these filters.
        </p>
      )}

      <div className="absolute top-3.5 right-3.5 flex flex-col gap-2">
        <Button.Root
          variant="neutral"
          mode="stroke"
          size="xsmall"
          aria-label="Zoom in"
          disabled={zoomIndex === ZOOM_LEVELS.length - 1}
          onClick={() => zoom(1)}
          className="w-8 px-0"
        >
          <Button.Icon as={RiAddLine} />
        </Button.Root>
        <Button.Root
          variant="neutral"
          mode="stroke"
          size="xsmall"
          aria-label="Zoom out"
          disabled={zoomIndex === 0}
          onClick={() => zoom(-1)}
          className="w-8 px-0"
        >
          <Button.Icon as={RiSubtractLine} />
        </Button.Root>
      </div>

      <p className="absolute bottom-3.5 left-3.5 flex items-center gap-2 rounded-10 border border-stroke-soft-200 bg-bg-white-0 px-3 py-2 text-paragraph-xs text-text-sub-600">
        <RiInformationLine className="size-4 shrink-0" aria-hidden />
        <span>
          Prefer a list?{' '}
          <button type="button" onClick={onShowList} className="text-text-strong-950 underline underline-offset-2">
            Switch to List view
          </button>
          , same destinations and filters.
        </span>
      </p>
    </div>
  )
}

type DestinationPopupProps = {
  destination: Destination
  x: number
  y: number
  onClose: () => void
}

function DestinationPopup({ destination, x, y, onClose }: DestinationPopupProps) {
  const titleId = useId()
  const ref = useRef<HTMLDivElement>(null)
  const wishes = useWishes()
  const inWishes = wishes.has(destination.id)

  // Bring the card into view when it opens near the edge of a zoomed map.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [destination.id])

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose()
  }

  const english = destination.languages.includes('English')
    ? 'Taught in English'
    : `Taught in ${destination.languages.join(', ')}`

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      style={{
        top: `clamp(0%, calc(${y}% - 40px), calc(100% - 200px))`,
        ...(x > 65 ? { right: `calc(${100 - x}% + 24px)` } : { left: `calc(${x}% + 24px)` }),
      }}
      className="absolute z-20 flex w-75 flex-col gap-3 rounded-2xl bg-bg-white-0 p-4 shadow-regular-md ring-1 ring-stroke-soft-200"
    >
      <div className="flex items-center gap-3">
        <Flag code={destination.countryCode} className="size-8" />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-label-md text-text-strong-950">
            {destination.name}
          </h2>
          <p className="text-paragraph-xs text-text-sub-600">
            {destination.city}, {destination.country} · {destination.continent}
          </p>
        </div>
        <CompactButton.Root variant="ghost" size="medium" aria-label="Close" onClick={onClose} className="self-start">
          <CompactButton.Icon as={RiCloseLine} />
        </CompactButton.Root>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Badge.Root variant="lighter" color="blue" size="medium">
          {english}
        </Badge.Root>
        <Badge.Root variant="lighter" color="gray" size="medium">
          ~{formatEuros(monthlyCost(destination))} / month
        </Badge.Root>
      </div>

      <p className="text-paragraph-xs text-text-sub-600">
        {destination.places} places · Min. GPA {destination.minGpa.toFixed(1)} · English {destination.minEnglish} (IELTS{' '}
        {IELTS_FOR_LEVEL[destination.minEnglish].toFixed(1)})
      </p>

      <div className="flex gap-2">
        <Button.Root asChild variant="primary" mode="filled" size="xsmall" className="flex-1">
          <Link to={`/destinations/${destination.id}`}>View details</Link>
        </Button.Root>
        <Button.Root
          variant="neutral"
          mode="stroke"
          size="xsmall"
          className="flex-1"
          disabled={!inWishes && wishes.isFull}
          onClick={() => (inWishes ? wishes.remove(destination.id) : wishes.add(destination.id))}
        >
          <Button.Icon as={inWishes ? RiCheckLine : RiAddLine} />
          {inWishes ? 'In my wishes' : 'Add to wishes'}
        </Button.Root>
      </div>
    </div>
  )
}
