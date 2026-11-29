import { RiArrowDownSFill, RiArrowRightSLine, RiArrowUpSFill, RiExpandUpDownFill } from '@remixicon/react'
import { useState } from 'react'
import { Link } from 'react-router'

import { Flag } from '@/components/Flag'
import * as Button from '@/components/ui/button'
import { monthlyCost, type Destination } from '@/data/destinations'
import { formatEuros } from './filters'

type SortKey = 'name' | 'cost' | 'places' | 'minGpa'
type Sort = { key: SortKey; direction: 'ascending' | 'descending' }

const sortValue: Record<SortKey, (d: Destination) => string | number> = {
  name: (d) => d.name,
  cost: monthlyCost,
  places: (d) => d.places,
  minGpa: (d) => d.minGpa,
}

function sortDestinations(destinations: Destination[], sort: Sort) {
  const factor = sort.direction === 'ascending' ? 1 : -1
  const value = sortValue[sort.key]
  return [...destinations].sort((a, b) => {
    const left = value(a)
    const right = value(b)
    return (typeof left === 'string' ? left.localeCompare(right as string) : left - (right as number)) * factor
  })
}

export function DestinationsTable({ destinations }: { destinations: Destination[] }) {
  const [sort, setSort] = useState<Sort>({ key: 'name', direction: 'ascending' })
  const rows = sortDestinations(destinations, sort)

  function sortBy(key: SortKey) {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'ascending' ? 'descending' : 'ascending',
    }))
  }

  const sortable = (key: SortKey, label: string, width: string) => (
    <th scope="col" aria-sort={sort.key === key ? sort.direction : undefined} className={`${width} px-3 py-2 font-normal`}>
      <button type="button" onClick={() => sortBy(key)} className="-mx-1 flex items-center gap-0.5 rounded px-1 hover:text-text-strong-950">
        {label}
        {sort.key !== key ? (
          <RiExpandUpDownFill className="size-5" aria-hidden />
        ) : sort.direction === 'ascending' ? (
          <RiArrowUpSFill className="size-5 text-text-strong-950" aria-hidden />
        ) : (
          <RiArrowDownSFill className="size-5 text-text-strong-950" aria-hidden />
        )}
      </button>
    </th>
  )

  return (
    <div className="overflow-x-auto rounded-2xl border border-stroke-soft-200">
      <table className="w-full min-w-[1104px] table-fixed border-collapse text-left">
        <caption className="sr-only">Partner universities, sorted by {sort.key === 'minGpa' ? 'minimum GPA' : sort.key}</caption>
        <thead className="bg-bg-weak-50 text-paragraph-sm text-text-sub-600">
          <tr>
            {sortable('name', 'University', 'w-[300px]')}
            <th scope="col" className="w-[130px] px-3 py-2 font-normal">
              Continent
            </th>
            <th scope="col" className="w-[170px] px-3 py-2 font-normal">
              Teaching language
            </th>
            {sortable('cost', 'Cost / month', 'w-[120px]')}
            {sortable('places', 'Places', 'w-[80px]')}
            {sortable('minGpa', 'Min. GPA', 'w-[90px]')}
            <th scope="col" className="w-[90px] px-3 py-2 font-normal">
              English
            </th>
            <th scope="col" className="w-[124px] px-3 py-2 font-normal">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody className="text-paragraph-sm text-text-strong-950">
          {rows.map((d) => (
            <tr key={d.id} className="h-14 border-b border-stroke-soft-200 last:border-b-0">
              <td className="px-3">
                <div className="flex items-center gap-3">
                  <Flag code={d.countryCode} />
                  <div className="min-w-0">
                    <p className="truncate text-label-sm">{d.name}</p>
                    <p className="truncate text-paragraph-xs text-text-sub-600">
                      {d.city}, {d.country}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3 text-text-sub-600">{d.continent}</td>
              <td className="px-3 text-text-sub-600">{d.languages.join(', ')}</td>
              <td className="px-3">{formatEuros(monthlyCost(d))}</td>
              <td className="px-3">{d.places}</td>
              <td className="px-3">{d.minGpa.toFixed(1)}</td>
              <td className="px-3">{d.minEnglish}</td>
              <td className="px-3 text-right">
                <Button.Root asChild variant="neutral" mode="stroke" size="xxsmall">
                  <Link to={`/destinations/${d.id}`}>
                    View<span className="sr-only"> {d.name}</span>
                    <Button.Icon as={RiArrowRightSLine} />
                  </Link>
                </Button.Root>
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} className="px-3 py-8 text-center text-text-sub-600">
                No destination matches these filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
