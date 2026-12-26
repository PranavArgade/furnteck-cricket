import React from 'react';
import {
  Activity,
  ChevronRight,
  Clock,
  CheckCircle2,
  Shield,
  Target,
  Trophy,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MATCH_ORDER, MAX_LEGAL_BALLS, MAX_OVERS } from '../../data/tournamentData';
import {
  calcRequiredRunRate,
  calcRunRate,
  formatOvers,
  formatPlayerDisplay,
  getActiveInnings,
  getLastBalls,
  getPlayerById,
  getTeamName,
} from '../../utils/cricketEngine';
import BallBadge from '../BallBadge';
import TeamLogo from '../TeamLogo';

function CompactMatchCard({ match, teams, onOpen }) {
  const teamAName = getTeamName(teams, match.teamAId, match.teamAPlaceholder);
  const teamBName = getTeamName(teams, match.teamBId, match.teamBPlaceholder);

  const getScoreForTeam = (teamId) => {
    if (!teamId) return null;
    if (match.innings1.battingTeamId === teamId) {
      return `${match.innings1.runs}/${match.innings1.wickets} (${formatOvers(match.innings1.legalBalls)})`;
    }
    if (match.innings2.battingTeamId === teamId) {
      return `${match.innings2.runs}/${match.innings2.wickets} (${formatOvers(match.innings2.legalBalls)})`;
    }
    return null;
  };

  const hasScores = match.status !== 'Upcoming';

  return (
    <button
      type="button"
      onClick={() => onOpen(match)}
      className="glass-card group flex w-full flex-col gap-2.5 rounded-2xl p-4 text-left transition hover:border-orange-300 active:scale-[0.995]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
          <span className="font-extrabold text-orange-600">{match.title}</span>
          <span>•</span>
          <span>{match.stage}</span>
          <span>•</span>
          <span>{match.time}</span>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            match.status === 'Live'
              ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
              : match.status === 'Completed'
              ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
              : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
          }`}
        >
          {match.status}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <TeamLogo team={teams[match.teamAId]} fallbackText={match.teamAPlaceholder} size="xs" />
            <span
              className={`truncate text-sm font-bold ${
                match.winnerId && match.winnerId === match.teamAId
                  ? 'text-orange-600'
                  : 'text-slate-900'
              }`}
            >
              {teamAName}
            </span>
          </div>
          {hasScores && (
            <span className="font-display shrink-0 text-sm font-bold tabular-nums text-slate-700">
              {getScoreForTeam(match.teamAId) || '—'}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <TeamLogo team={teams[match.teamBId]} fallbackText={match.teamBPlaceholder} size="xs" />
            <span
              className={`truncate text-sm font-bold ${
                match.winnerId && match.winnerId === match.teamBId
                  ? 'text-orange-600'
                  : 'text-slate-900'
              }`}
            >
              {teamBName}
            </span>
          </div>
          {hasScores && (
            <span className="font-display shrink-0 text-sm font-bold tabular-nums text-slate-700">
              {getScoreForTeam(match.teamBId) || '—'}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
        <span
          className={`truncate font-semibold ${
            match.resultText ? 'text-emerald-700' : 'text-slate-500'
          }`}
        >
          {match.resultText ||
            (match.status === 'Upcoming' ? 'Scheduled — 5 Overs' : 'Tap for full scorecard')}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-orange-500" />
      </div>
    </button>
  );
}

export default function LiveScoreTab({ tournament, onOpenScorecard }) {
  const { matches, teams, liveMatchId } = tournament;
  const orderedMatches = MATCH_ORDER.map((id) => matches[id]).filter(Boolean);

  const heroMatch =
    matches[liveMatchId] ||
    orderedMatches.find((m) => m.status === 'Live') ||
    orderedMatches[0];

  const activeInn = getActiveInnings(heroMatch);
  const lastSixBalls = getLastBalls(activeInn, 6);
  const striker = getPlayerById(teams, activeInn.battingTeamId, activeInn.strikerId);
  const nonStriker = getPlayerById(teams, activeInn.battingTeamId, activeInn.nonStrikerId);
  const bowler = getPlayerById(teams, activeInn.bowlingTeamId, activeInn.bowlerId);

  const strikerStats = activeInn.batsmenStats?.[activeInn.strikerId] || { runs: 0, balls: 0 };
  const nonStrikerStats = activeInn.batsmenStats?.[activeInn.nonStrikerId] || { runs: 0, balls: 0 };
  const bowlerStats = activeInn.bowlersStats?.[activeInn.bowlerId] || {
    balls: 0,
    runs: 0,
    wickets: 0,
  };

  const crr = calcRunRate(activeInn.runs, activeInn.legalBalls);
  const isSecondInnings = heroMatch.currentInnings === 2 && heroMatch.target;
  const runsNeeded = isSecondInnings ? Math.max(0, heroMatch.target - activeInn.runs) : null;
  const ballsRemaining = Math.max(0, MAX_LEGAL_BALLS - activeInn.legalBalls);
  const rrr = isSecondInnings
    ? calcRequiredRunRate(heroMatch.target, activeInn.runs, activeInn.legalBalls)
    : null;

  const isUpcomingEmpty =
    heroMatch.status === 'Upcoming' &&
    activeInn.runs === 0 &&
    activeInn.legalBalls === 0 &&
    (activeInn.ballLog?.length || 0) === 0;

  const teamAObj = teams[heroMatch.teamAId];
  const teamBObj = teams[heroMatch.teamBId];

  const impactA = getPlayerById(teams, heroMatch.teamAId, teamAObj?.impactPlayerId);
  const impactB = getPlayerById(teams, heroMatch.teamBId, teamBObj?.impactPlayerId);
  const battingImpactId = teams[activeInn.battingTeamId]?.impactPlayerId || '';
  const bowlingImpactId = teams[activeInn.bowlingTeamId]?.impactPlayerId || '';
  const hasUmpires = Boolean(heroMatch.umpire1 || heroMatch.umpire2);
  const hasImpactPlayers = Boolean(impactA || impactB);

  const completedMatches = orderedMatches.filter((m) => m.status === 'Completed');
  const upcomingMatches = orderedMatches.filter(
    (m) => m.status === 'Upcoming' && m.id !== heroMatch.id
  );
  const otherLiveMatches = orderedMatches.filter(
    (m) => m.status === 'Live' && m.id !== heroMatch.id
  );

  return (
    <div className="space-y-6">
      {/* LIVE HERO SCORE CARD */}
      <section
        className={`relative overflow-hidden rounded-3xl p-4 sm:p-6 ${
          heroMatch.status === 'Live' ? 'glass-card-live' : 'glass-card-highlight'
        }`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-orange-400/15 blur-3xl" />

        {/* Top Bar: Match Info & Pulsing LIVE Badge */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-orange-200/70 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {heroMatch.status === 'Live' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-white shadow-md shadow-red-500/25">
                <span className="h-2 w-2 rounded-full bg-white animate-live-dot" />
                LIVE
              </span>
            ) : heroMatch.status === 'Completed' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                COMPLETED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-700 ring-1 ring-orange-200">
                <Clock className="h-3.5 w-3.5" />
                UPCOMING • {heroMatch.time}
              </span>
            )}
            <span className="text-xs font-bold text-slate-700">
              {heroMatch.title} • {heroMatch.stage}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenScorecard(heroMatch)}
            className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-white px-3 py-1.5 text-xs font-bold text-orange-600 shadow-2xs transition hover:bg-orange-50"
          >
            Full Scorecard
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Main Scoreboard Area */}
        {isUpcomingEmpty ? (
          <div className="relative mt-5 space-y-4">
            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-11">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:col-span-5">
                <TeamLogo team={teamAObj} fallbackText={heroMatch.teamAPlaceholder} size="xl" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {teamAObj ? `Group ${teamAObj.group}` : heroMatch.stage}
                  </p>
                  <h2 className="font-display truncate text-lg font-bold text-slate-900">
                    {getTeamName(teams, heroMatch.teamAId, heroMatch.teamAPlaceholder)}
                  </h2>
                </div>
              </div>

              <div className="flex justify-center sm:col-span-1">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-orange-300 bg-orange-500 font-display text-xs font-black text-white shadow-sm">
                  VS
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:col-span-5">
                <TeamLogo team={teamBObj} fallbackText={heroMatch.teamBPlaceholder} size="xl" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                    {teamBObj ? `Group ${teamBObj.group}` : heroMatch.stage}
                  </p>
                  <h2 className="font-display truncate text-lg font-bold text-slate-900">
                    {getTeamName(teams, heroMatch.teamBId, heroMatch.teamBPlaceholder)}
                  </h2>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-orange-200 bg-orange-50/80 px-4 py-2.5 text-xs text-slate-700">
              <span>
                {heroMatch.tossWinnerId ? (
                  <>
                    <strong className="text-orange-700">Toss:</strong>{' '}
                    {getTeamName(teams, heroMatch.tossWinnerId)} elected to {heroMatch.tossDecision}{' '}
                    first
                  </>
                ) : (
                  <>
                    Scheduled at <strong className="text-orange-700">{heroMatch.time}</strong> •{' '}
                    5.0 Overs • 2/1/1/1 Bowling Format
                  </>
                )}
              </span>
              <span className="font-bold text-orange-600">Awaiting First Ball</span>
            </div>
          </div>
        ) : (
          <div className="relative mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
            {/* Left: Batting Team & Huge Score */}
            <div className="md:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <span>
                  {heroMatch.currentInnings === 2 ? '2nd Innings (Chasing)' : '1st Innings'}
                </span>
                {heroMatch.tossWinnerId && (
                  <>
                    <span>•</span>
                    <span className="truncate text-orange-600">
                      Toss: {getTeamName(teams, heroMatch.tossWinnerId)} ({heroMatch.tossDecision})
                    </span>
                  </>
                )}
              </div>

              <div className="mt-2 flex items-center gap-3">
                <TeamLogo
                  team={teams[activeInn.battingTeamId]}
                  fallbackText={heroMatch.teamAPlaceholder}
                  size="lg"
                />
                <div className="min-w-0">
                  <h2 className="font-display truncate text-xl font-bold text-slate-900 sm:text-2xl">
                    {getTeamName(teams, activeInn.battingTeamId, heroMatch.teamAPlaceholder)}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    vs {getTeamName(teams, activeInn.bowlingTeamId, heroMatch.teamBPlaceholder)}
                  </p>
                </div>
              </div>

              {/* Primary Score Display */}
              <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <div className="font-display text-5xl font-bold tracking-tight tabular-nums text-orange-600 sm:text-6xl">
                  {activeInn.runs}
                  <span className="text-slate-400">/</span>
                  {activeInn.wickets}
                </div>
                <div className="space-y-0.5 tabular-nums">
                  <p className="font-display text-lg font-bold text-slate-900 sm:text-xl">
                    {formatOvers(activeInn.legalBalls)}{' '}
                    <span className="text-sm font-medium text-slate-500">/ {MAX_OVERS}.0 ov</span>
                  </p>
                  <p className="text-xs font-semibold text-slate-600">
                    CRR: <span className="font-extrabold text-slate-900">{crr}</span>
                    {rrr && (
                      <span className="ml-3 text-orange-600">
                        RRR: <span className="font-extrabold text-orange-700">{rrr}</span>
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* 1st Innings Reference & Target Banner */}
              {isSecondInnings && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-semibold tabular-nums text-slate-800">
                  <Target className="h-4 w-4 shrink-0 text-orange-600" />
                  <span>
                    Target <strong>{heroMatch.target}</strong> (
                    {getTeamName(teams, heroMatch.innings1.battingTeamId)}{' '}
                    {heroMatch.innings1.runs}/{heroMatch.innings1.wickets})
                  </span>
                  {heroMatch.status !== 'Completed' && runsNeeded > 0 && (
                    <span className="ml-auto rounded-lg bg-orange-500 px-2.5 py-0.5 font-bold text-white">
                      Need {runsNeeded} off {ballsRemaining} ball{ballsRemaining === 1 ? '' : 's'}
                    </span>
                  )}
                </div>
              )}

              {heroMatch.resultText && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 sm:text-sm">
                  <Trophy className="h-4 w-4 shrink-0 text-orange-500" />
                  <span>{heroMatch.resultText}</span>
                </div>
              )}
            </div>

            {/* Right: Batters & Bowler Box */}
            <div className="space-y-2.5 md:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <span>At The Crease</span>
                  <span>R (B)</span>
                </div>

                {/* Striker */}
                <div className="flex items-center justify-between gap-2 py-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-orange-500" />
                    <span className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                      {striker ? formatPlayerDisplay(striker) : 'Striker TBD'}
                    </span>
                    {striker && striker.id === battingImpactId && (
                      <span className="shrink-0 rounded bg-orange-100 px-1 py-0.5 text-[9px] font-black uppercase text-orange-700">
                        ⚡ IP
                      </span>
                    )}
                    <span className="text-xs font-black text-orange-500">*</span>
                  </div>
                  <span className="font-display shrink-0 text-xs font-bold tabular-nums text-orange-600 sm:text-sm">
                    {strikerStats.runs}
                    <span className="ml-1 text-[11px] font-normal text-slate-500">
                      ({strikerStats.balls})
                    </span>
                  </span>
                </div>

                {/* Non-Striker */}
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-1.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                    <span className="truncate text-xs font-medium text-slate-600 sm:text-sm">
                      {nonStriker ? formatPlayerDisplay(nonStriker) : 'Non-Striker TBD'}
                    </span>
                    {nonStriker && nonStriker.id === battingImpactId && (
                      <span className="shrink-0 rounded bg-orange-100 px-1 py-0.5 text-[9px] font-black uppercase text-orange-700">
                        ⚡ IP
                      </span>
                    )}
                  </div>
                  <span className="font-display shrink-0 text-xs font-semibold tabular-nums text-slate-700 sm:text-sm">
                    {nonStrikerStats.runs}
                    <span className="ml-1 text-[11px] font-normal text-slate-500">
                      ({nonStrikerStats.balls})
                    </span>
                  </span>
                </div>
              </div>

              {/* Current Bowler */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
                <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <span>Current Bowler</span>
                  <span>O • R • W</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                      {bowler ? formatPlayerDisplay(bowler) : 'Bowler TBD'}
                    </span>
                    {bowler && bowler.id === bowlingImpactId && (
                      <span className="shrink-0 rounded bg-orange-100 px-1 py-0.5 text-[9px] font-black uppercase text-orange-700">
                        ⚡ IP
                      </span>
                    )}
                  </div>
                  <span className="font-display shrink-0 text-xs font-bold tabular-nums text-red-600 sm:text-sm">
                    {formatOvers(bowlerStats.balls)} - {bowlerStats.runs} - {bowlerStats.wickets}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Last 6 Balls Ticker */}
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-orange-200/70 pt-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Activity className="h-3.5 w-3.5 text-orange-500" />
            <span>Last 6 Balls</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {lastSixBalls.length === 0 ? (
              <span className="text-xs italic text-slate-400">Awaiting first delivery...</span>
            ) : (
              lastSixBalls.map((ball) => <BallBadge key={ball.id} ball={ball} />)
            )}
          </div>
        </div>

        {/* Match Officials & Impact Players Strip */}
        {(hasUmpires || hasImpactPlayers) && (
          <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-orange-100 pt-3 text-[11px] text-slate-600">
            {hasUmpires && (
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                <strong className="text-slate-800">Umpires:</strong>
                <span>
                  {[
                    heroMatch.umpire1 && `1. ${heroMatch.umpire1}`,
                    heroMatch.umpire2 && `2. ${heroMatch.umpire2}`,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </span>
              </span>
            )}
            {hasImpactPlayers && (
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                <strong className="text-orange-700">Impact:</strong>
                <span>
                  {[
                    impactA && `${teamAObj?.shortName || 'A'}: ${formatPlayerDisplay(impactA)}`,
                    impactB && `${teamBObj?.shortName || 'B'}: ${formatPlayerDisplay(impactB)}`,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </span>
              </span>
            )}
          </div>
        )}
      </section>

      {/* Other Live Matches */}
      {otherLiveMatches.length > 0 && (
        <section>
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-red-600">
            <span className="h-2 w-2 rounded-full bg-red-600 animate-live-dot" />
            Also Live
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {otherLiveMatches.map((m) => (
              <CompactMatchCard key={m.id} match={m} teams={teams} onOpen={onOpenScorecard} />
            ))}
          </div>
        </section>
      )}

      {/* Completed Matches */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Completed Matches ({completedMatches.length})
          </h3>
        </div>
        {completedMatches.length === 0 ? (
          <div className="glass-card rounded-2xl p-5 text-center text-xs text-slate-500">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-orange-400" />
            No completed matches yet. Results will appear live here as soon as matches conclude.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {completedMatches.map((m) => (
              <CompactMatchCard key={m.id} match={m} teams={teams} onOpen={onOpenScorecard} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Matches */}
      <section>
        <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-700">
          <Clock className="h-4 w-4 text-orange-500" />
          Upcoming Fixtures ({upcomingMatches.length})
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {upcomingMatches.map((m) => (
            <CompactMatchCard key={m.id} match={m} teams={teams} onOpen={onOpenScorecard} />
          ))}
        </div>
      </section>
    </div>
  );
}
