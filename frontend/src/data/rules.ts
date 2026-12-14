// SAMPLE rule configurations, until the API stores them.

export type Criterion = {
  id: string
  name: string
  description: string
  weight: number
  active: boolean
}

export type Cutoff = {
  id: string
  label: string
  description: string
  active: boolean
}

export type RulesConfig = {
  version: number
  criteria: Criterion[]
  cutoffs: Cutoff[]
  tieBreaks: string[]
}

export const ACTIVE_CONFIG: RulesConfig = {
  version: 3,
  criteria: [
    { id: 'gpa', name: 'GPA', description: 'Grade point average (0 to 4), normalised to 0 to 100', weight: 50, active: true },
    { id: 'english', name: 'English score', description: 'IELTS or TOEIC, converted to 0 to 100', weight: 30, active: true },
    { id: 'student-life', name: 'Student life', description: 'Associations and events score (0 to 100)', weight: 20, active: true },
  ],
  cutoffs: [
    {
      id: 'min-gpa',
      label: 'Destination minimum GPA',
      description: "Use each destination's minimum GPA (from its page).",
      active: true,
    },
    {
      id: 'min-english',
      label: 'Destination minimum English level',
      description: "Use each destination's minimum IELTS / TOEIC level.",
      active: true,
    },
    {
      id: 'absences',
      label: 'Unjustified absences',
      description: 'Exclude students with more than 10 unjustified absences. Custom criterion.',
      active: false,
    },
  ],
  tieBreaks: ['Higher English score', 'Higher student life score', 'Random draw · seed 42 (reproducible)'],
}

export const SAVED_CONFIGS = [
  { version: 3, savedOn: '12 Mar 2027', criteria: 3, active: true },
  { version: 2, savedOn: '5 Mar 2027', criteria: 3, active: false },
  { version: 1, savedOn: '1 Mar 2027', criteria: 2, active: false },
]
