import { request } from './client'

export type Pick = 'home' | 'draw' | 'away'
export type Confidence = 'high' | 'medium' | 'low'

export interface Probabilities {
  home: number
  draw: number
  away: number
}

export interface TeamSummary {
  id: string
  name: string
  short: string
  monogram: string
  color: string
  crest: string
  league: string
  rating: number
  form: string[]
  formPoints: number
}

export interface Match {
  id: string
  league: string
  stage: string
  kickoff: string
  venue: string
  status: 'finished' | 'upcoming'
  score: { home: number; away: number } | null
  result: Pick | null
  home: TeamSummary
  away: TeamSummary
  model: {
    pick: Pick
    confidence: Confidence
    probabilities: Probabilities
  }
}

export interface MatchesResponse {
  count: number
  leagues: string[]
  matches: Match[]
}

export interface Team extends TeamSummary {
  country: string
  stadium: string
  manager: string
  lastSeason: {
    position: number
    played: number
    won: number
    drawn: number
    lost: number
    gf: number
    ga: number
  }
  results: Match[]
  fixtures: Match[]
}

export interface Factor {
  label: string
  detail: string
  impact: 'home' | 'away' | 'neutral'
  weight: number
}

export interface Prediction {
  matchId: string
  probabilities: Probabilities
  pick: Pick
  confidence: Confidence
  expectedGoals: { home: number; away: number }
  scoreline: { home: number; away: number }
  edge: number
  headToHead: { played: number; homeWins: number; draws: number; awayWins: number }
  factors: Factor[]
  rationale: string
  rationaleSource: string
  dataset: string
}

export interface MatchesQuery {
  league?: string
  status?: string
  q?: string
}

export function getMatches(query: MatchesQuery = {}): Promise<MatchesResponse> {
  const params = new URLSearchParams()
  if (query.league && query.league !== 'all') params.set('league', query.league)
  if (query.status && query.status !== 'all') params.set('status', query.status)
  if (query.q) params.set('q', query.q)
  const qs = params.toString()
  return request<MatchesResponse>(`/matches${qs ? `?${qs}` : ''}`)
}

export function getMatch(id: string): Promise<Match> {
  return request<Match>(`/matches/${id}`)
}

export function getTeams(): Promise<{ count: number; leagues: string[]; teams: TeamSummary[] }> {
  return request<{ count: number; leagues: string[]; teams: TeamSummary[] }>('/teams')
}

export function getTeam(id: string): Promise<Team> {
  return request<Team>(`/teams/${id}`)
}

export function getPrediction(id: string): Promise<Prediction> {
  return request<Prediction>(`/predict/${id}`)
}
