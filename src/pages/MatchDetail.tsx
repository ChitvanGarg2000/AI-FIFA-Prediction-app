import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, CircleAlert, MapPin, Sparkles } from 'lucide-react'
import { ApiError } from '@/api/client'
import { getMatch, getPrediction, type Match, type Prediction } from '@/api/matches'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

const kickoffFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function DetailSkeleton() {
  return (
    <Card className="max-w-2xl" aria-busy="true" aria-label="Loading match">
      <CardHeader className="space-y-3">
        <div className="flex justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-24" />
        </div>
        <Skeleton className="h-7 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-8 w-14" />
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="size-16 rounded-full" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <div className="flex justify-center gap-6">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-24 w-full" />
      </CardContent>
    </Card>
  )
}

export default function MatchDetail() {
  const { id = '' } = useParams()

  const [data, setData] = useState<{ id: string; match: Match; prediction: Prediction } | null>(
    null,
  )
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const [match, prediction] = await Promise.all([getMatch(id), getPrediction(id)])
        if (ignore) return
        setData({ id, match, prediction })
        setError(null)
      } catch (err) {
        if (ignore) return
        setData(null)
        setError(err instanceof ApiError ? err : new ApiError(500, 'Something went wrong.'))
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [id])

  const ready = data?.id === id
  const isLoading = !error && !ready
  const notFound = error?.status === 404

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button asChild variant="outline" size="sm">
        <Link to="/">
          <ArrowLeft />
          Back to matches
        </Link>
      </Button>

      {isLoading && <DetailSkeleton />}

      {error && (
        <Alert variant="destructive" className="max-w-xl">
          <CircleAlert />
          <AlertTitle>{notFound ? 'Match not found' : "Couldn't load match"}</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>
              {notFound
                ? `No match with id "${id}". It may have been removed from the schedule.`
                : error.message}
            </span>
            <Button asChild size="sm" variant="outline">
              <Link to="/">Browse all matches</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {ready && data && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <Badge variant="secondary">{data.match.league}</Badge>
              <Badge
                variant={
                  data.match.status === 'finished'
                    ? data.match.result === 'draw'
                      ? 'secondary'
                      : 'default'
                    : 'outline'
                }
              >
                {data.match.status === 'finished'
                  ? data.match.result === 'draw'
                    ? 'Draw'
                    : `${data.match.result === 'home' ? data.match.home.short : data.match.away.short} win`
                  : 'Upcoming'}
              </Badge>
            </div>
            <CardTitle className="text-2xl">
              {data.match.home.name} vs {data.match.away.name}
            </CardTitle>
            <CardDescription>{data.match.stage}</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="flex flex-col items-center gap-2">
                <img
                  src={data.match.home.crest}
                  alt={`${data.match.home.name} crest`}
                  className="size-16 rounded-full object-contain"
                />
                <span className="text-sm font-semibold text-center">
                  {data.match.home.name}
                </span>
                <span className="text-[11px] font-medium text-muted-foreground uppercase">
                  Home
                </span>
              </div>

              <div className="min-w-[6rem] text-center">
                {data.match.status === 'finished' ? (
                  <div className="text-4xl font-bold tracking-tight tabular-nums">
                    {data.match.score?.home}
                    <span className="mx-2 text-muted-foreground/50">–</span>
                    {data.match.score?.away}
                  </div>
                ) : (
                  <div className="text-3xl font-semibold text-muted-foreground">vs</div>
                )}
              </div>

              <div className="flex flex-col items-center gap-2">
                <img
                  src={data.match.away.crest}
                  alt={`${data.match.away.name} crest`}
                  className="size-16 rounded-full object-contain"
                />
                <span className="text-sm font-semibold text-center">{data.match.away.name}</span>
                <span className="text-[11px] font-medium text-muted-foreground uppercase">
                  Away
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" />
                {data.match.venue}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" />
                {kickoffFormatter.format(new Date(data.match.kickoff))}
              </span>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Sparkles className="size-4 text-primary" />
                Model rationale
                {data.prediction.rationaleSource === 'ai' && (
                  <Badge variant="outline" className="ml-1 normal-case">
                    AI generated
                  </Badge>
                )}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {data.prediction.rationale}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
