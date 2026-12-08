// SAMPLE allocation result for the demo student, until the API returns real runs.

export type WishOutcome = {
  ranks: number[]
  destinationId?: string
  status: 'allocated' | 'refused' | 'not-needed'
  reason: string
}

export type ScoreCriterion = { label: string; weight: number; points: number }

export type StudentResult = {
  publishedOn: string
  summary: string
  destinationId: string
  wishRank: number
  semester: string
  score: { total: number; criteria: ScoreCriterion[] }
  wishes: WishOutcome[]
  run: { algorithm: string; configuration: string; id: string }
}

export const RESULT: StudentResult = {
  publishedOn: '20 March 2027',
  summary: '1,000 students allocated across 50 destinations',
  destinationId: 'kaist',
  wishRank: 3,
  semester: 'Spring semester 2028',
  score: {
    total: 71.2,
    criteria: [
      { label: 'GPA 3.6 / 4', weight: 50, points: 45 },
      { label: 'English · IELTS 7.5', weight: 30, points: 20.6 },
      { label: 'Student life score 28 / 100', weight: 20, points: 5.6 },
    ],
  },
  wishes: [
    {
      ranks: [1],
      destinationId: 'tu-delft',
      status: 'refused',
      reason:
        'Not allocated: all 8 places went to students with a higher score. You ranked 14th (score 71.2, last admitted 78.4).',
    },
    {
      ranks: [2],
      destinationId: 'university-of-tokyo',
      status: 'refused',
      reason: 'Not allocated: 41 applicants for 4 places. You ranked 23rd (score 71.2, last admitted 84.0).',
    },
    {
      ranks: [3],
      destinationId: 'kaist',
      status: 'allocated',
      reason:
        'Allocated: you ranked 3rd of 9 applicants for 5 places. You meet the minimum GPA (3.5) and English level (B2).',
    },
    {
      ranks: [4, 5],
      status: 'not-needed',
      reason: 'Not considered: you were already allocated to a higher wish.',
    },
  ],
  run: {
    algorithm: 'Stable matching (Gale-Shapley)',
    configuration: 'Configuration v3 · 12 Mar 2027',
    id: '#2027-03-12-01',
  },
}
