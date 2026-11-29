// SAMPLE simulation figures, until the backend runs real allocations.

export const ALGORITHMS = {
  a: { short: 'A · Gale-Shapley', long: 'A · Gale-Shapley (stable)' },
  b: { short: 'B · Greedy', long: 'B · Greedy by score' },
} as const

export type Metric = {
  label: string
  a: string
  b: string
  better: 'a' | 'b'
}

export const METRICS: Metric[] = [
  { label: 'Got their 1st wish', a: '46.2%', b: '49.8%', better: 'b' },
  { label: 'Got one of their top 3', a: '81.5%', b: '79.0%', better: 'a' },
  { label: 'Unassigned', a: '3.1%', b: '4.6%', better: 'a' },
  { label: 'Average rank obtained', a: '1.92', b: '1.88', better: 'b' },
  { label: 'Blocking pairs (stability)', a: '0 · stable', b: '37 · unstable', better: 'a' },
  { label: 'Computation time (1,000 students)', a: '48 ms', b: '6 ms', better: 'b' },
]

// Percentage of students who got each wish rank.
export const RANK_DISTRIBUTION = [
  { rank: '1st', a: 46.2, b: 49.8 },
  { rank: '2nd', a: 21.4, b: 18.1 },
  { rank: '3rd', a: 13.9, b: 11.1 },
  { rank: '4th', a: 9.0, b: 9.6 },
  { rank: '5th', a: 6.3, b: 6.8 },
  { rank: 'None', a: 3.1, b: 4.6 },
]

export const SCENARIOS = {
  baseline: 'Baseline',
  'tokyo-over-demanded': 'Tokyo over-demanded',
  'weak-english': 'Weak English cohort',
} as const

export const RECENT_RUNS = [
  { id: 12, algorithm: 'Gale-Shapley', config: 3, duration: '48 ms', date: '12 Mar' },
  { id: 11, algorithm: 'Greedy by score', config: 3, duration: '6 ms', date: '12 Mar' },
  { id: 10, algorithm: 'Gale-Shapley', config: 2, duration: '51 ms', date: '5 Mar' },
]
