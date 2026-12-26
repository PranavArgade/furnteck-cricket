import React, { useEffect } from 'react';
import { X, Trophy } from 'lucide-react';
import {
  calcRunRate,
  formatOvers,
  formatPlayerDisplay,
  getPlayerById,
  getTeamName,
} from '../../utils/cricketEngine';
import { MAX_OVERS } from '../../data/tournamentData';
import BallBadge from '../BallBadge';

function InningsScorecard({ title, innings, teams }) {
  const battingTeam = teams?.[innings.battingTeamId];
  const bowlingTeam = teams?.[innings.bowlingTeamId];
  const batStats = innings.batsmenStats || {};
  const bowlStats = innings.bowlersStats || {};

  const battedPlayers = Object.entries(batStats);
  const bowledPlayers = Object.entries(bowlStats).filter(
    ([, s]) => (s?.balls || 0) > 0 || (s?.runs || 0) > 0 || (s?.wickets || 0) > 0
  );

  const totalExtras =
    (innings.extras?.wd || 0) +
    (innings.extras?.nb || 0) +
    (innings.extras?.bye || 0) +
    (innings.extras?.lb || 0) +
    (innings.extras?.penalty || 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#071120]/80 p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-400">
            {title}
          </span>
          <h4 className="font-display text-base font-bold text-white">
            {battingTeam?.name || 'TBD'}
          </h4>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-bold text-yellow-400">
            {innings.runs}/{innings.wickets}
          </p>
          <p className="text-[11px] text-slate-400">
            {formatOvers(innings.legalBalls)} / {MAX_OVERS}.0 ov • CRR{' '}
            {calcRunRate(innings.runs, innings.legalBalls)}
          </p>
        </div>
      </div>

      {/* Batting Table */}
      <div className="overflow-x-auto custom-scroll rounded-xl border border-white/5">
        <table className="w-full min-w-[320px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="px-2.5 py-2">Batter</th>
              <th className="px-2 py-2 text-right">R</th>
              <th className="px-2 py-2 text-right">B</th>
              <th className="px-2 py-2 text-right">4s</th>
              <th className="px-2 py-2 text-right">6s</th>
              <th className="px-2.5 py-2 text-right">SR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {battedPlayers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-3 text-center text-slate-500">
                  No batting data recorded yet
                </td>
              </tr>
            ) : (
              battedPlayers.map(([pid, st]) => {
                const player = getPlayerById(teams, innings.battingTeamId, pid);
                const sr = st.balls > 0 ? ((st.runs / st.balls) * 100).toFixed(1) : '0.0';
                const isStriker = innings.strikerId === pid && !st.out;
                return (
                  <tr key={pid} className="hover:bg-white/[0.02]">
                    <td className="px-2.5 py-2">
                      <div className="font-semibold text-white">
                        {player ? formatPlayerDisplay(player) : pid}
                        {isStriker && <span className="ml-1 text-yellow-400">*</span>}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {st.out ? st.dismissal || 'Out' : 'not out'}
                      </div>
                    </td>
                    <td className="px-2 py-2 text-right font-bold text-yellow-300">{st.runs}</td>
                    <td className="px-2 py-2 text-right text-slate-300">{st.balls}</td>
                    <td className="px-2 py-2 text-right text-slate-300">{st.fours || 0}</td>
                    <td className="px-2 py-2 text-right text-slate-300">{st.sixes || 0}</td>
                    <td className="px-2.5 py-2 text-right text-slate-400">{sr}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Extras line */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
        <span>
          Extras: <strong className="text-slate-200">{totalExtras}</strong> (wd{' '}
          {innings.extras?.wd || 0}, nb {innings.extras?.nb || 0}, b {innings.extras?.bye || 0}, lb{' '}
          {innings.extras?.lb || 0}
          {innings.extras?.penalty ? `, pen ${innings.extras.penalty}` : ''})
        </span>
      </div>

      {/* Bowling Table */}
      <div className="mt-3 overflow-x-auto custom-scroll rounded-xl border border-white/5">
        <table className="w-full min-w-[320px] text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="px-2.5 py-2">
                Bowler {bowlingTeam ? `(${bowlingTeam.shortName})` : ''}
              </th>
              <th className="px-2 py-2 text-right">O</th>
              <th className="px-2 py-2 text-right">R</th>
              <th className="px-2 py-2 text-right">W</th>
              <th className="px-2.5 py-2 text-right">Econ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {bowledPlayers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-3 text-center text-slate-500">
                  No bowling data recorded yet
                </td>
              </tr>
            ) : (
              bowledPlayers.map(([pid, st]) => {
                const player = getPlayerById(teams, innings.bowlingTeamId, pid);
                const econ = st.balls > 0 ? ((st.runs / st.balls) * 6).toFixed(2) : '0.00';
                return (
                  <tr key={pid}>
                    <td className="px-2.5 py-2 font-semibold text-white">
                      {player ? formatPlayerDisplay(player) : pid}
                    </td>
                    <td className="px-2 py-2 text-right text-slate-200">
                      {formatOvers(st.balls)}
                    </td>
                    <td className="px-2 py-2 text-right text-slate-300">{st.runs}</td>
                    <td className="px-2 py-2 text-right font-bold text-red-400">{st.wickets}</td>
                    <td className="px-2.5 py-2 text-right text-slate-400">{econ}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {innings.ballLog?.length > 0 && (
        <div className="mt-3">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Ball Timeline ({innings.ballLog.length} deliveries)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {innings.ballLog.map((b) => (
              <BallBadge key={b.id} ball={b} size="sm" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MatchScorecardModal({ match, teams, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!match) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a14]/85 p-0 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card-highlight flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400">
              {match.title} • {match.stage} • {match.time}
            </p>
            <h3 className="font-display truncate text-lg font-bold text-white">
              {getTeamName(teams, match.teamAId, match.teamAPlaceholder)} vs{' '}
              {getTeamName(teams, match.teamBId, match.teamBPlaceholder)}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close scorecard"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="custom-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {match.tossWinnerId && (
            <div className="rounded-xl border border-yellow-400/20 bg-yellow-400/5 px-3.5 py-2 text-xs text-yellow-200">
              <strong>Toss:</strong> {getTeamName(teams, match.tossWinnerId)} elected to{' '}
              {match.tossDecision} first.
            </div>
          )}

          {match.resultText && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-sm font-bold text-emerald-200">
              <Trophy className="h-4 w-4 shrink-0 text-yellow-400" />
              <span>{match.resultText}</span>
            </div>
          )}

          <InningsScorecard title="1st Innings" innings={match.innings1} teams={teams} />

          {(match.currentInnings === 2 ||
            match.status === 'Completed' ||
            match.innings2.runs > 0 ||
            match.innings2.legalBalls > 0) && (
            <InningsScorecard title="2nd Innings" innings={match.innings2} teams={teams} />
          )}
        </div>
      </div>
    </div>
  );
}
