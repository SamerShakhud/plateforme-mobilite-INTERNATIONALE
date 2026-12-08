import { RiAddLine, RiListUnordered, RiMap2Line, RiSearch2Line } from '@remixicon/react'
import { Link, useSearchParams } from 'react-router'

import { COST_RANGES, filterDestinations, readFilters } from '@/components/catalogue/filters'
import { DestinationsTable } from '@/components/catalogue/DestinationsTable'
import { WorldMap } from '@/components/catalogue/WorldMap'
import { PageBody, PageHeader } from '@/components/layout/PageHeader'
import * as Button from '@/components/ui/button'
import * as Input from '@/components/ui/input'
import * as SegmentedControl from '@/components/ui/segmented-control'
import * as Select from '@/components/ui/select'
import { useWishes } from '@/context/wishes-context'
import { CONTINENTS, DESTINATIONS, LANGUAGES } from '@/data/destinations'
import { MAX_WISHES } from '@/data/student'

const continentCount = new Set(DESTINATIONS.map((d) => d.continent)).size

export function CataloguePage() {
  const [params, setParams] = useSearchParams()
  const { wishes } = useWishes()
  const view = params.get('view') === 'list' ? 'list' : 'map'
  const filters = readFilters(params)
  const results = filterDestinations(DESTINATIONS, filters)

  function setParam(key: string, value: string, fallback: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (!value || value === fallback) next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )
  }

  return (
    <>
      <PageHeader
        title="Explore destinations"
        description={`${DESTINATIONS.length} partner universities on ${continentCount} continents. Pick up to ${MAX_WISHES} ranked wishes before 15 March.`}
        actions={
          <Button.Root asChild variant="primary" mode="filled" size="medium">
            <Link to="/wishes">
              <Button.Icon as={RiAddLine} />
              My wishes ({wishes.length}/{MAX_WISHES})
            </Link>
          </Button.Root>
        }
      />

      <PageBody>
        <SegmentedControl.Root value={view} onValueChange={(value) => setParam('view', value, 'map')} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl.List aria-label="Display" className="w-60">
              <SegmentedControl.Trigger value="map">
                <RiMap2Line className="size-5" aria-hidden />
                Map view
              </SegmentedControl.Trigger>
              <SegmentedControl.Trigger value="list">
                <RiListUnordered className="size-5" aria-hidden />
                List view
              </SegmentedControl.Trigger>
            </SegmentedControl.List>

            <Input.Root size="small" className="w-55">
              <Input.Wrapper>
                <Input.Icon as={RiSearch2Line} />
                <Input.Input
                  type="search"
                  aria-label="Search destinations"
                  placeholder="Search destinations…"
                  value={filters.q}
                  onChange={(event) => setParam('q', event.target.value, '')}
                  className="placeholder:text-text-muted"
                />
              </Input.Wrapper>
            </Input.Root>

            <Select.Root size="small" value={filters.continent} onValueChange={(value) => setParam('continent', value, 'all')}>
              <Select.Trigger className="w-auto min-w-[150px] text-text-sub-600">
                Continent:
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="all">All</Select.Item>
                {CONTINENTS.map((continent) => (
                  <Select.Item key={continent} value={continent}>
                    {continent}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>

            <Select.Root size="small" value={filters.language} onValueChange={(value) => setParam('language', value, 'any')}>
              <Select.Trigger className="w-auto min-w-[150px] text-text-sub-600">
                Language:
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="any">Any</Select.Item>
                {LANGUAGES.map((language) => (
                  <Select.Item key={language} value={language}>
                    {language}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>

            <Select.Root size="small" value={filters.cost} onValueChange={(value) => setParam('cost', value, 'any')}>
              <Select.Trigger className="w-auto min-w-[150px] text-text-sub-600">
                Cost:
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                {Object.entries(COST_RANGES).map(([value, label]) => (
                  <Select.Item key={value} value={value}>
                    {label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>

            <p role="status" className="ml-auto text-paragraph-sm text-text-sub-600">
              {results.length} {results.length === 1 ? 'destination' : 'destinations'}
            </p>
          </div>

          <SegmentedControl.Content value="map">
            <WorldMap destinations={results} onShowList={() => setParam('view', 'list', 'map')} />
          </SegmentedControl.Content>
          <SegmentedControl.Content value="list">
            <DestinationsTable destinations={results} />
          </SegmentedControl.Content>
        </SegmentedControl.Root>
      </PageBody>
    </>
  )
}
