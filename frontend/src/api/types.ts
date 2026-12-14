export type Role = 'student' | 'admin'

export type User = {
  id: number
  email: string
  role: Role
  firstName: string
  lastName: string
}

export type Coordinates = { lat: number; lng: number }

export type Destination = {
  id: number
  name: string
  country: string
  continent: string
  city: string
  language: string
  costOfLivingEur: number | null
  capacity: number
  photoUrl: string | null
  photoCredit: string | null
  description: string | null
  coordinates: Coordinates | null
}

export type DestinationDetail = Destination & {
  requirements: Record<string, number>
}

export type Wish = { rank: number; destinationId: number }

export type Algorithm = 'gale-shapley' | 'greedy'

export type StudentResult = {
  runId: number
  algorithm: Algorithm
  destination: { id: number; name: string } | null
  assignedRank: number | null
  explanation: string
}

export type CriterionRule = { weight: number; min: number }

export type Configuration = {
  id: number
  name: string
  createdBy: number
  criteria: Record<string, CriterionRule>
  tieBreaker: string
  createdAt: string
}

export type NewConfiguration = Pick<Configuration, 'name' | 'criteria' | 'tieBreaker'>

export type AllocationStatus = 'running' | 'completed' | 'failed'

export type AllocationMetrics = {
  firstChoiceRate: number
  unassignedRate: number
  averageRank: number
  blockingPairs: number
  durationMs: number
}

export type AllocationResult = {
  userId: number
  destinationId: number | null
  assignedRank: number | null
  explanation: string
}

export type AllocationRun = {
  id: number
  configurationId: number
  algorithm: Algorithm
  seed: string
  studentCount: number
  status: AllocationStatus
  startedAt: string
  finishedAt: string | null
  results: AllocationResult[]
  metrics: AllocationMetrics
}

export type AllocationSummary = Omit<AllocationRun, 'results'>
