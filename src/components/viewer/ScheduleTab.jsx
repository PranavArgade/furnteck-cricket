import React, { useState } from 'react';
import { Calendar, Clock, Trophy, ChevronRight, Shield } from 'lucide-react';
import { MATCH_ORDER } from '../../data/tournamentData';
import { formatOvers, getTeamName } from '../../utils/cricketEngine';
import TeamLogo from '../TeamLogo';

const FILTERS = [
  { id: 'ALL', label: 'All (9)' },
  { id: 'A', label: 'Group A' },
  { id: 'B', label: 'Group B' },
  { id: 'KO', label: 'Knockouts' },
];

export default function ScheduleTab({ tournament, onOpenScorecard }) {
  const [filter, setFilter] = useState('ALL');
  const { matches, teams } = tournament;

  const list = MATCH_ORDER.map((id) => matches[id]).filter((m) => {
    if (!m) return false;
    if (filter === 'ALL') return true;
    if (filter === 'A') return m.group === 'A';
    if (filter === 'B') return m.group === 'B';
    return !m.group;
  });

  const getTeamScoreText = (match, teamId) => {
    if (!teamId || match.status === 'Upcoming') return null;
    if (match.innings1.battingTeamId === teamId) {
      return `${match.innings1.runs}/${match.innings1.wickets} (${formatOvers(match.innings1.legalBalls)})`;
    }
    if (match.innings2.battingTeamId === teamId) {
      const started =
        match.currentInnings === 2 || match.innings2.legalBalls > 0 || match.innings2.runs > 0;
      return started
        ? `${match.innings2.runs}/${match.innings2.wickets} (${formatOvers(match.innings2.legalBalls)})`
        : 'Yet to bat';
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
            <Calendar className="h-5 w-5 text-orange-500" />
            Tournament Match Schedule
          </h2>
          <p className="text-xs text-slate-500">
            6 League Fixtures • 2 Semi-Finals • Grand Final (5 Overs Each)
          </p>
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition ${
                filter === f.id
                  ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Match Timeline */}
      <div className="space-y-3">
        {list.map((match) => {
          const isKnockout = !match.group;
          const teamAName = getTeamName(teams, match.teamAId, match.teamAPlaceholder);
          const teamBName = getTeamName(teams, match.teamBId, match.teamBPlaceholder);
          const scoreA = getTeamScoreText(match, match.teamAId);
          const scoreB = getTeamScoreText(match, match.teamBId);

          return (
            <button
              key={match.id}
              type="button"
              onClick={() => onOpenScorecard(match)}
              className={`group flex w-full flex-col gap-3 rounded-2xl p-4 text-left transition active:scale-[0.995] ${
                match.status === 'Live'
                  ? 'glass-card-live'
                  : isKnockout
                  ? 'glass-card-highlight'
                  : 'glass-card hover:border-orange-300'
              }`}
            >
              {/* Top Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-orange-100 px-2.5 py-0.5 font-display text-xs font-bold text-orange-700">
                    {match.title}
                  </span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                      isKnockout
                        ? 'bg-amber-100 text-amber-800'
                        : match.group === 'A'
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-purple-50 text-purple-700'
                    }`}
                  >
                    {match.stage}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {match.time}
                  </span>
                </div>

                {/* Status Badge */}
                {match.status === 'Live' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
                    Live
                  </span>
                ) : match.status === 'Completed' ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
                    Completed
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 ring-1 ring-slate-200">
                    Upcoming
                  </span>
                )}
              </div>

              {/* Matchup & Scores */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <TeamLogo
                      team={teams[match.teamAId]}
                      fallbackText={match.teamAPlaceholder}
                      size="sm"
                    />
                    <span
                      className={`truncate text-sm font-bold ${
                        match.winnerId === match.teamAId ? 'text-orange-600' : 'text-slate-900'
                      }`}
                    >
                      {teamAName}
                    </span>
                  </div>
                  {scoreA && (
                    <span className="font-display ml-2 shrink-0 text-sm font-bold tabular-nums text-orange-600">
                      {scoreA}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <TeamLogo
                      team={teams[match.teamBId]}
                      fallbackText={match.teamBPlaceholder}
                      size="sm"
                    />
                    <span
                      className={`truncate text-sm font-bold ${
                        match.winnerId === match.teamBId ? 'text-orange-600' : 'text-slate-900'
                      }`}
                    >
                      {teamBName}
                    </span>
                  </div>
                  {scoreB && (
                    <span className="font-display ml-2 shrink-0 text-sm font-bold tabular-nums text-orange-600">
                      {scoreB}
                    </span>
                  )}
                </div>
              </div>

              {/* Footer Info */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="min-w-0 space-y-1">
                  <div className="truncate">
                    {match.resultText ? (
                      <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                        <Trophy className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                        {match.resultText}
                      </span>
                    ) : match.tossWinnerId ? (
                      <span className="font-semibold text-orange-700">
                        Toss: {getTeamName(teams, match.tossWinnerId)} chose to {match.tossDecision}
                      </span>
                    ) : (
                      <span className="text-slate-500">Tap to inspect scorecard</span>
                    )}
                  </div>
                  {(match.umpire1 || match.umpire2) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Shield className="h-3 w-3 shrink-0 text-orange-500" />
                      <span className="truncate">
                        Umpires:{' '}
                        {[
                          match.umpire1 && `1. ${match.umpire1}`,
                          match.umpire2 && `2. ${match.umpire2}`,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </span>
                    </div>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-orange-500" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
