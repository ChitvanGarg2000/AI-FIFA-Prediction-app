import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarX2, CircleAlert, RefreshCw, Search, X } from 'lucide-react'
import { getMatches, type Match } from '@/api/matches'
import MatchCard from '@/components/MatchCard'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'finished', label: 'Finished' },
]

function LoadingGrid() {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      aria-busy="true"
      aria-label="Loading matches"
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="space-y-4 rounded-xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-6 w-10" />
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
          <Skeleton className="h-2 w-full" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="max-w-xl">
      <CircleAlert />
      <AlertTitle>Couldn't load matches</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-3">
        <span>{message}</span>
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RefreshCw /> Try again
        </Button>
      </AlertDescription>
    </Alert>
  )
}

function EmptyState() {
  return (
    <Alert className="max-w-xl">
      <CalendarX2 />
      <AlertTitle>No matches found</AlertTitle>
      <AlertDescription>
        No matches match the current filters. Try clearing or changing them.
      </AlertDescription>
    </Alert>
  )
}

export default function Matches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const league = searchParams.get('league') ?? 'all'
  const status = searchParams.get('status') ?? 'all'
  const q = searchParams.get('q') ?? ''

  const [data, setData] = useState<{
    key: string
    matches: Match[]
    leagues: string[]
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [retryTick, setRetryTick] = useState(0)

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value === 'all' || value === '') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next)
  }

  const paramsKey = `${league}|${status}|${q}`

  useEffect(() => {
    let ignore = false

    async function fetchMatches() {
      try {
        const result = await getMatches({ league, status, q })
        if (ignore) return
        setData({ key: paramsKey, matches: result.matches, leagues: result.leagues })
        setError(null)
      } catch (err) {
        if (ignore) return
        setData(null)
        setError(err instanceof Error ? err.message : 'Something went wrong.')
      }
    }

    fetchMatches()

    return () => {
      ignore = true
    }
  }, [league, status, q, paramsKey, retryTick])

  const isLoading = !error && !data
  const isRefetching = data !== null && data.key !== paramsKey

  const handleRetry = () => {
    setError(null)
    setData(null)
    setRetryTick((tick) => tick + 1)
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Matches</h1>
        <p className="text-sm text-muted-foreground">
          {data
            ? `${data.matches.length} match${data.matches.length === 1 ? '' : 'es'} in the prediction engine.`
            : 'Fetching the latest fixtures…'}
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
            placeholder="Search teams or leagues…"
            aria-label="Search matches"
            className="pr-8 pl-8"
          />
          {q && (
            <button
              type="button"
              onClick={() => setParam('q', '')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex gap-3">
          <Select value={league} onValueChange={(value) => setParam('league', value)}>
            <SelectTrigger className="w-full sm:w-44" aria-label="Filter by league">
              <SelectValue placeholder="All leagues" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All leagues</SelectItem>
              {(data?.leagues ?? []).map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={status} onValueChange={(value) => setParam('status', value)}>
            <SelectTrigger className="w-full sm:w-40" aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && <LoadingGrid />}

      {error && <ErrorState message={error} onRetry={handleRetry} />}

      {data && (
        <div
          className={cn(
            'grid grid-cols-1 gap-4 transition-opacity duration-200 md:grid-cols-2 xl:grid-cols-3',
            isRefetching && 'pointer-events-none opacity-60',
          )}
          aria-busy={isRefetching}
        >
          {data.matches.length === 0 ? (
            <div className="col-span-full">
              <EmptyState />
            </div>
          ) : (
            data.matches.map((match) => (
              <Link
                key={match.id}
                to={`/match/${match.id}`}
                className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <MatchCard match={match} />
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  )
}
