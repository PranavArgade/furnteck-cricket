import React from 'react';
import {
  Activity,
  ChevronRight,
  Clock,
  CheckCircle2,
  Target,
  Trophy,
  Sparkles,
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
      className="glass-card group flex w-full flex-col gap-2.5 rounded-2xl p-4 text-left transition hover:border-yellow-400/35 active:scale-[0.995]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
          <span className="font-bold text-yellow-400">{match.title}</span>
          <span>•</span>
          <span>{match.stage}</span>
          <span>•</span>
          <span>{match.time}</span>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            match.status === 'Live'
              ? 'bg-red-500/20 text-red-300 ring-1 ring-red-500/40'
              : match.status === 'Completed'
              ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
              : 'bg-slate-700/60 text-slate-300 ring-1 ring-white/10'
          }`}
        >
          {match.status}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate text-sm font-bold ${
              match.winnerId && match.winnerId === match.teamAId ? 'text-yellow-300' : 'text-white'
            }`}
          >
            {teamAName}
          </span>
          {hasScores && (
            <span className="font-display shrink-0 text-sm font-bold text-slate-200">
              {getScoreForTeam(match.teamAId) || '—'}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate text-sm font-bold ${
              match.winnerId && match.winnerId === match.teamBId ? 'text-yellow-300' : 'text-white'
            }`}
          >
            {teamBName}
          </span>
          {hasScores && (
            <span className="font-display shrink-0 text-sm font-bold text-slate-200">
              {getScoreForTeam(match.teamBId) || '—'}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
        <span className="truncate font-medium text-emerald-300">
          {match.resultText ||
            (match.status === 'Upcoming' ? 'Scheduled — 5 Overs' : 'Tap for full scorecard')}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-yellow-400" />
      </div>
    </button>
  );
}

export default function LiveScoreTab({ tournament, onOpenScorecard }) {
  const { matches, teams, liveMatchId } = tournament;
  const orderedMatches = MATCH_ORDER.map((id) => matches[id]).filter(Boolean);

  // Featured match on hero banner: explicit liveMatchId (or first Live match)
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
        {/* Decorative floodlight accent */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-red-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-yellow-400/10 blur-3xl" />

        {/* Top Bar: Match Info & Pulsing LIVE Badge */}
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {heroMatch.status === 'Live' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-red-500/35">
                <span className="h-2 w-2 rounded-full bg-white animate-live-dot" />
                LIVE
              </span>
            ) : heroMatch.status === 'Completed' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300 ring-1 ring-emerald-400/40">
                <CheckCircle2 className="h-3.5 w-3.5" />
                COMPLETED
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-400/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-yellow-300 ring-1 ring-yellow-400/35">
                <Clock className="h-3.5 w-3.5" />
                UPCOMING • {heroMatch.time}
              </span>
            )}
            <span className="text-xs font-bold text-slate-200">
              {heroMatch.title} • {heroMatch.stage}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpenScorecard(heroMatch)}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-yellow-300 transition hover:bg-white/10"
          >
            Full Scorecard
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Main Scoreboard Area */}
        {isUpcomingEmpty ? (
          <div className="relative mt-5 space-y-4">
            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-11">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#071120]/80 p-3.5 sm:col-span-5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-black text-[#0a1628]"
                  style={{ backgroundColor: teamAObj?.color || '#facc15' }}
                >
                  {teamAObj?.shortName || 'T1'}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {teamAObj ? `Group ${teamAObj.group}` : heroMatch.stage}
                  </p>
                  <h2 className="font-display truncate text-lg font-bold text-white">
                    {getTeamName(teams, heroMatch.teamAId, heroMatch.teamAPlaceholder)}
                  </h2>
                </div>
              </div>

              <div className="flex justify-center sm:col-span-1">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-yellow-400/35 bg-yellow-400/15 font-display text-xs font-black text-yellow-300">
                  VS
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#071120]/80 p-3.5 sm:col-span-5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-display text-sm font-black text-[#0a1628]"
                  style={{ backgroundColor: teamBObj?.color || '#38bdf8' }}
                >
                  {teamBObj?.shortName || 'T2'}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    {teamBObj ? `Group ${teamBObj.group}` : heroMatch.stage}
                  </p>
                  <h2 className="font-display truncate text-lg font-bold text-white">
                    {getTeamName(teams, heroMatch.teamBId, heroMatch.teamBPlaceholder)}
                  </h2>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 px-4 py-2.5 text-xs text-slate-200">
              <span>
                {heroMatch.tossWinnerId ? (
                  <>
                    <strong className="text-yellow-300">Toss:</strong>{' '}
                    {getTeamName(teams, heroMatch.tossWinnerId)} elected to {heroMatch.tossDecision}{' '}
                    first
                  </>
                ) : (
                  <>
                    Scheduled at <strong className="text-yellow-300">{heroMatch.time}</strong> •{' '}
                    5.0 Overs • 2/1/1/1 Bowling Format
                  </>
                )}
              </span>
              <span className="font-semibold text-yellow-300">Awaiting First Ball</span>
            </div>
          </div>
        ) : (
        <div className="relative mt-4 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
          {/* Left: Batting Team & Huge Score */}
          <div className="md:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span>
                {heroMatch.currentInnings === 2 ? '2nd Innings (Chasing)' : '1st Innings'}
              </span>
              {heroMatch.tossWinnerId && (
                <>
                  <span>•</span>
                  <span className="truncate text-yellow-300/90">
                    Toss: {getTeamName(teams, heroMatch.tossWinnerId)} ({heroMatch.tossDecision})
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">
              {getTeamName(teams, activeInn.battingTeamId, heroMatch.teamAPlaceholder)}
            </h2>
            <p className="text-xs text-slate-400">
              vs {getTeamName(teams, activeInn.bowlingTeamId, heroMatch.teamBPlaceholder)}
            </p>

            {/* Primary Score Display */}
            <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div className="font-display text-5xl font-bold tracking-tight tabular-nums text-yellow-400 sm:text-6xl">
                {activeInn.runs}
                <span className="text-slate-400">/</span>
                {activeInn.wickets}
              </div>
              <div className="space-y-0.5 tabular-nums">
                <p className="font-display text-lg font-semibold text-white sm:text-xl">
                  {formatOvers(activeInn.legalBalls)}{' '}
                  <span className="text-sm font-normal text-slate-400">/ {MAX_OVERS}.0 ov</span>
                </p>
                <p className="text-xs font-semibold text-sky-300">
                  CRR: <span className="font-bold text-white">{crr}</span>
                  {rrr && (
                    <span className="ml-3 text-amber-300">
                      RRR: <span className="font-bold text-white">{rrr}</span>
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* 1st Innings Reference & Target Banner */}
            {isSecondInnings && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-yellow-400/25 bg-yellow-400/10 px-3.5 py-2 text-xs font-semibold tabular-nums text-yellow-100">
                <Target className="h-4 w-4 shrink-0 text-yellow-400" />
                <span>
                  Target <strong>{heroMatch.target}</strong> ({getTeamName(teams, heroMatch.innings1.battingTeamId)}{' '}
                  {heroMatch.innings1.runs}/{heroMatch.innings1.wickets})
                </span>
                {heroMatch.status !== 'Completed' && runsNeeded > 0 && (
                  <span className="ml-auto rounded-lg bg-[#0a1628]/70 px-2.5 py-0.5 font-bold text-yellow-300">
                    Need {runsNeeded} off {ballsRemaining} ball{ballsRemaining === 1 ? '' : 's'}
                  </span>
                )}
              </div>
            )}

            {heroMatch.resultText && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-200 sm:text-sm">
                <Trophy className="h-4 w-4 shrink-0 text-yellow-400" />
                <span>{heroMatch.resultText}</span>
              </div>
            )}
          </div>

          {/* Right: Batters & Bowler Box */}
          <div className="space-y-2.5 md:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#071120]/85 p-3">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>At The Crease</span>
                <span>R (B)</span>
              </div>

              {/* Striker */}
              <div className="flex items-center justify-between gap-2 py-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-yellow-400" />
                  <span className="truncate text-xs font-bold text-white sm:text-sm">
                    {striker ? formatPlayerDisplay(striker) : 'Striker TBD'}
                  </span>
                  <span className="text-xs font-black text-yellow-400">*</span>
                </div>
                <span className="font-display shrink-0 text-xs font-bold tabular-nums text-yellow-300 sm:text-sm">
                  {strikerStats.runs}
                  <span className="ml-1 text-[11px] font-normal text-slate-400">
                    ({strikerStats.balls})
                  </span>
                </span>
              </div>

              {/* Non-Striker */}
              <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-slate-600" />
                  <span className="truncate text-xs font-medium text-slate-300 sm:text-sm">
                    {nonStriker ? formatPlayerDisplay(nonStriker) : 'Non-Striker TBD'}
                  </span>
                </div>
                <span className="font-display shrink-0 text-xs font-semibold tabular-nums text-slate-200 sm:text-sm">
                  {nonStrikerStats.runs}
                  <span className="ml-1 text-[11px] font-normal text-slate-400">
                    ({nonStrikerStats.balls})
                  </span>
                </span>
              </div>
            </div>

            {/* Current Bowler */}
            <div className="rounded-2xl border border-white/10 bg-[#071120]/85 p-3">
              <div className="mb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Current Bowler</span>
                <span>O • R • W</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-bold text-white sm:text-sm">
                  {bowler ? formatPlayerDisplay(bowler) : 'Bowler TBD'}
                </span>
                <span className="font-display shrink-0 text-xs font-bold tabular-nums text-red-300 sm:text-sm">
                  {formatOvers(bowlerStats.balls)} - {bowlerStats.runs} - {bowlerStats.wickets}
                </span>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Last 6 Balls Ticker */}
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <Activity className="h-3.5 w-3.5 text-yellow-400" />
            <span>Last 6 Balls</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {lastSixBalls.length === 0 ? (
              <span className="text-xs italic text-slate-500">Awaiting first delivery...</span>
            ) : (
              lastSixBalls.map((ball) => <BallBadge key={ball.id} ball={ball} />)
            )}
          </div>
        </div>
      </section>

      {/* Other Live Matches (if multiple matches set Live) */}
      {otherLiveMatches.length > 0 && (
        <section>
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-red-300">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-live-dot" />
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
          <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Completed Matches ({completedMatches.length})
          </h3>
        </div>
        {completedMatches.length === 0 ? (
          <div className="glass-card rounded-2xl p-5 text-center text-xs text-slate-400">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-yellow-400/60" />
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
        <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-slate-300">
          <Clock className="h-4 w-4 text-yellow-400" />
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
