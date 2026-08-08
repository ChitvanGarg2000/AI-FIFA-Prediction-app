import type { Pick } from '@/api/matches'

export interface SavedPick {
  matchId: string
  pick: Pick
  modelPick: Pick
  savedAt: string
}

export type PredictionsState = SavedPick[]

export type PredictionsAction =
  | { type: 'save'; payload: SavedPick }
  | { type: 'remove'; matchId: string }
  | { type: 'clear' }

/**
 * Pure reducer over the array of saved picks (ordered newest first).
 *
 *  - "save"   replaces any existing pick for the same matchId, then prepends
 *  - "remove" drops the pick for a matchId
 *  - "clear"  empties the list
 */
export function predictionsReducer(
  state: PredictionsState,
  action: PredictionsAction,
): PredictionsState {
  switch (action.type) {
    case 'save': {
      const others = state.filter((pick) => pick.matchId !== action.payload.matchId)
      return [action.payload, ...others]
    }
    case 'remove':
      return state.filter((pick) => pick.matchId !== action.matchId)
    case 'clear':
      return []
    default: {
      const unknown = action as PredictionsAction & { type: string }
      throw new Error(`Unknown action type: ${unknown.type}`)
    }
  }
}
