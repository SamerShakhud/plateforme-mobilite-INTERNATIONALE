import { CONTINENTS, monthlyCost, type Destination } from '@/data/destinations'

export const COST_RANGES = {
  any: 'Any',
  low: 'Under €800',
  mid: '€800 to €1,300',
  high: 'Over €1,300',
} as const
export type CostRange = keyof typeof COST_RANGES

export type Filters = {
  q: string
  continent: string
  language: string
  cost: CostRange
}

// Filters live in the URL so the map and the list share them.
export function readFilters(params: URLSearchParams): Filters {
  const continent = params.get('continent') ?? 'all'
  const cost = params.get('cost') ?? 'any'
  return {
    q: params.get('q') ?? '',
    continent: (CONTINENTS as readonly string[]).includes(continent) ? continent : 'all',
    language: params.get('language') ?? 'any',
    cost: cost in COST_RANGES ? (cost as CostRange) : 'any',
  }
}

function inCostRange(destination: Destination, range: CostRange) {
  const cost = monthlyCost(destination)
  if (range === 'low') return cost < 800
  if (range === 'mid') return cost >= 800 && cost <= 1300
  if (range === 'high') return cost > 1300
  return true
}

export function filterDestinations(destinations: Destination[], filters: Filters) {
  const query = filters.q.trim().toLowerCase()
  return destinations.filter(
    (d) =>
      (!query || [d.name, d.fullName, d.city, d.country].some((text) => text?.toLowerCase().includes(query))) &&
      (filters.continent === 'all' || d.continent === filters.continent) &&
      (filters.language === 'any' || d.languages.includes(filters.language)) &&
      inCostRange(d, filters.cost),
  )
}

export const formatEuros = (amount: number) => `€${amount.toLocaleString('en-GB')}`
