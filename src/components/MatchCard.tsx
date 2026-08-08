import { useState } from 'react'
import { CalendarDays, TrendingUp } from 'lucide-react'
import type { Match, Pick, TeamSummary } from '@/api/matches'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})

const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
})

function TeamCrest({ team, className }: { team: TeamSummary; className?: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span
        aria-hidden
        className={cn(
          'flex items-center justify-center rounded-full text-xs font-bold select-none',
          className,
        )}
        style={{ backgroundColor: `${team.color}1f`, color: team.color }}
      >
        {team.monogram}
      </span>
    )
  }

  return (
    <img
      src={team.crest}
      alt={`${team.name} crest`}
      onError={() => setFailed(true)}
      className={cn('object-contain', className)}
    />
  )
}

function TeamCell({ team, tag }: { team: TeamSummary; tag: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <TeamCrest team={team} className="size-12 rounded-full" />
      <div className="flex w-full min-w-0 flex-col items-center gap-0.5">
        <span className="w-full truncate text-center text-sm font-semibold" title={team.name}>
          {team.name}
        </span>
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {tag}
        </span>
      </div>
    </div>
  )
}

function ResultBadge({ match }: { match: Match }) {
  if (match.status !== 'finished' || !match.result) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Upcoming
      </Badge>
    )
  }

  const resultLabels: Record<Pick, string> = {
    home: `${match.home.short} win`,
    draw: 'Draw',
    away: `${match.away.short} win`,
  }

  return (
    <Badge variant={match.result === 'draw' ? 'secondary' : 'default'}>
      {resultLabels[match.result]}
    </Badge>
  )
}

function ProbabilityBar({ match }: { match: Match }) {
  const { home, away } = match
  const { probabilities } = match.model

  return (
    <div>
      <div
        className="flex h-2 w-full gap-[3px] overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label="Win probability split"
      >
        <div
          className="h-full transition-all"
          style={{ width: `${probabilities.home}%`, backgroundColor: home.color }}
        />
        <div className="h-full bg-foreground/25" style={{ width: `${probabilities.draw}%` }} />
        <div
          className="h-full transition-all"
          style={{ width: `${probabilities.away}%`, backgroundColor: away.color }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground tabular-nums">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: home.color }} />
          <span className="truncate">
            {home.short} {probabilities.home}%
          </span>
        </span>
        <span className="shrink-0">Draw {probabilities.draw}%</span>
        <span className="flex min-w-0 items-center justify-end gap-1.5">
          <span className="truncate">
            {away.short} {probabilities.away}%
          </span>
          <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: away.color }} />
        </span>
      </div>
    </div>
  )
}

export default function MatchCard({ match }: { match: Match }) {
  const kickoff = new Date(match.kickoff)
  const dateLabel = dateFormatter.format(kickoff)
  const timeLabel = timeFormatter.format(kickoff)

  const pickShort =
    match.model.pick === 'home'
      ? match.home.short
      : match.model.pick === 'away'
        ? match.away.short
        : 'Draw'
  const finished = match.status === 'finished'

  return (
    <Card className="h-full transition-colors duration-200 group-hover:border-primary/40 group-hover:shadow-md">
      <CardHeader className="px-5 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <Badge variant="secondary" className="shrink-0">
              {match.league}
            </Badge>
            <span className="truncate text-xs font-medium text-muted-foreground">
              {match.stage}
            </span>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {dateLabel} · {timeLabel}
          </span>
        </div>
      </CardHeader>

      <CardContent className="gap-5 px-5">
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          <TeamCell team={match.home} tag="Home" />
          <div className="flex min-w-[4.5rem] flex-col items-center justify-center gap-1.5 pt-1">
            {finished ? (
              <div className="text-3xl font-bold tracking-tight tabular-nums">
                {match.score?.home}
                <span className="mx-1 text-muted-foreground/50">–</span>
                {match.score?.away}
              </div>
            ) : (
              <div className="text-2xl font-semibold text-muted-foreground">vs</div>
            )}
            <ResultBadge match={match} />
          </div>
          <TeamCell team={match.away} tag="Away" />
        </div>

        <ProbabilityBar match={match} />
      </CardContent>

      <CardFooter className="mt-auto justify-between gap-3 border-t px-5 pt-3 pb-4">
        <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <TrendingUp className="size-3.5 shrink-0" />
          <span className="truncate">
            Model pick: <span className="font-semibold text-foreground">{pickShort}</span>
          </span>
        </span>
        <Badge
          variant={
            match.model.confidence === 'high'
              ? 'default'
              : match.model.confidence === 'medium'
                ? 'secondary'
                : 'outline'
          }
          className="shrink-0 capitalize"
        >
          {match.model.confidence} confidence
        </Badge>
      </CardFooter>
    </Card>
  )
}
