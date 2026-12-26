import React from 'react';
import { BarChart3, Trophy, ArrowRight } from 'lucide-react';
import { calculatePointsTable, formatNRR, getTeamName } from '../../utils/cricketEngine';
import TeamLogo from '../TeamLogo';

function GroupTableCard({ title, badgeColor, rows, teams }) {
  return (
    <div className="glass-card overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 bg-orange-50/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${badgeColor}`} />
          <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">Top 2 → Semi-Finals</span>
      </div>

      {/* Horizontal scroll container for mobile phones */}
      <div className="overflow-x-auto custom-scroll">
        <table className="w-full min-w-[440px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">#</th>
              <th className="px-3 py-3">Team</th>
              <th className="px-3 py-3 text-center">P</th>
              <th className="px-3 py-3 text-center">W</th>
              <th className="px-3 py-3 text-center">L</th>
              <th className="px-3 py-3 text-center">Pts</th>
              <th className="px-4 py-3 text-right">NRR</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => {
              const isQualifier = idx < 2;
              return (
                <tr
                  key={row.teamId}
                  className={isQualifier ? 'bg-orange-50/40' : 'hover:bg-slate-50'}
                >
                  <td className="px-4 py-3 font-display font-bold">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-lg text-xs ${
                        idx === 0
                          ? 'bg-orange-500 text-white'
                          : idx === 1
                          ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <TeamLogo team={teams?.[row.teamId]} size="sm" />
                      <span className="font-bold text-slate-900">{row.teamName}</span>
                      {isQualifier && (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-700 ring-1 ring-emerald-200">
                          SF
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center font-medium tabular-nums text-slate-600">
                    {row.played}
                  </td>
                  <td className="px-3 py-3 text-center font-bold tabular-nums text-emerald-700">
                    {row.won}
                  </td>
                  <td className="px-3 py-3 text-center font-semibold tabular-nums text-red-600">
                    {row.lost}
                  </td>
                  <td className="px-3 py-3 text-center font-display text-base font-bold tabular-nums text-orange-600">
                    {row.points}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono text-xs font-bold tabular-nums ${
                      row.nrr > 0
                        ? 'text-emerald-700'
                        : row.nrr < 0
                        ? 'text-red-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {formatNRR(row.nrr)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function PointsTableTab({ tournament }) {
  const { groupA, groupB } = calculatePointsTable(tournament);
  const { matches, teams } = tournament;
  const sf1 = matches.m7;
  const sf2 = matches.m8;
  const finalMatch = matches.m9;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
          <BarChart3 className="h-5 w-5 text-orange-500" />
          Points Table &amp; Standings
        </h2>
        <p className="text-xs text-slate-500">
          Win = 2 pts • Tie = 1 pt • Auto-sorted by Points, then Net Run Rate (NRR)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GroupTableCard title="Group A" badgeColor="bg-orange-500" rows={groupA} teams={teams} />
        <GroupTableCard title="Group B" badgeColor="bg-slate-800" rows={groupB} teams={teams} />
      </div>

      {/* Knockout Bracket Visual Summary */}
      <div className="glass-card rounded-2xl p-4 sm:p-5">
        <h3 className="font-display mb-3.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-600">
          <Trophy className="h-4 w-4" />
          Knockout Bracket
        </h3>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {/* SF 1 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-orange-600">
              Match 7 • Semi-Final 1
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {getTeamName(teams, sf1?.teamAId, sf1?.teamAPlaceholder)}
            </p>
            <p className="my-1 text-[10px] font-bold uppercase text-slate-400">vs</p>
            <p className="text-sm font-bold text-slate-900">
              {getTeamName(teams, sf1?.teamBId, sf1?.teamBPlaceholder)}
            </p>
            {sf1?.resultText && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">{sf1.resultText}</p>
            )}
          </div>

          {/* SF 2 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
              Match 8 • Semi-Final 2
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {getTeamName(teams, sf2?.teamAId, sf2?.teamAPlaceholder)}
            </p>
            <p className="my-1 text-[10px] font-bold uppercase text-slate-400">vs</p>
            <p className="text-sm font-bold text-slate-900">
              {getTeamName(teams, sf2?.teamBId, sf2?.teamBPlaceholder)}
            </p>
            {sf2?.resultText && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">{sf2.resultText}</p>
            )}
          </div>

          {/* Final */}
          <div className="rounded-2xl border border-orange-300 bg-gradient-to-br from-orange-50 to-white p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-orange-600">
              <ArrowRight className="h-3 w-3" />
              Match 9 • Grand Final
            </p>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {getTeamName(teams, finalMatch?.teamAId, finalMatch?.teamAPlaceholder)}
            </p>
            <p className="my-1 text-[10px] font-bold uppercase text-orange-400">vs</p>
            <p className="text-sm font-bold text-slate-900">
              {getTeamName(teams, finalMatch?.teamBId, finalMatch?.teamBPlaceholder)}
            </p>
            {finalMatch?.resultText && (
              <p className="mt-2 text-xs font-bold text-orange-700">{finalMatch.resultText}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
