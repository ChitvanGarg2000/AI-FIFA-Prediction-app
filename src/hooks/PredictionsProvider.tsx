import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import type { Pick } from '@/api/matches'
import { predictionsReducer, type PredictionsState, type SavedPick } from './predictionsReducer'

export interface PredictionsContextValue {
  predictions: PredictionsState
  save: (pick: SavedPick) => void
  remove: (matchId: string) => void
  clear: () => void
  pickFor: (matchId: string) => Pick | undefined
}

const PredictionsContext = createContext<PredictionsContextValue | null>(null)

export function PredictionsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(predictionsReducer, [])

  const value = useMemo<PredictionsContextValue>(
    () => ({
      predictions: state,
      save: (pick) => dispatch({ type: 'save', payload: pick }),
      remove: (matchId) => dispatch({ type: 'remove', matchId }),
      clear: () => dispatch({ type: 'clear' }),
      pickFor: (matchId) => state.find((pick) => pick.matchId === matchId)?.pick,
    }),
    [state],
  )

  return <PredictionsContext.Provider value={value}>{children}</PredictionsContext.Provider>
}

export function usePredictions(): PredictionsContextValue {
  const context = useContext(PredictionsContext)
  if (!context) {
    throw new Error('usePredictions must be used within a PredictionsProvider')
  }
  return context
}
