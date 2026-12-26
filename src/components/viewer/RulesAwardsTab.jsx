import React from 'react';
import { ScrollText, Trophy, Star, ShieldAlert } from 'lucide-react';
import { AWARD_DEFINITIONS, TOURNAMENT_RULES } from '../../data/tournamentData';
import { getTeamName } from '../../utils/cricketEngine';

export default function RulesAwardsTab({ tournament }) {
  const { awards, teams } = tournament;

  return (
    <div className="space-y-6">
      {/* Awards Section */}
      <section className="space-y-3.5">
        <div>
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
            <Trophy className="h-5 w-5 text-orange-500" />
            Tournament Awards &amp; Honours
          </h2>
          <p className="text-xs text-slate-500">
            Updated live as soon as the Sports Committee announces official winners
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {AWARD_DEFINITIONS.map((def) => {
            const entry = awards?.[def.key] || {};
            const hasWinner = Boolean(entry.value && entry.value.trim());
            const teamLabel = entry.teamId ? getTeamName(teams, entry.teamId, '') : '';

            const accentStyles =
              def.accent === 'gold'
                ? 'border-orange-300 bg-gradient-to-br from-orange-50 to-white'
                : def.accent === 'silver'
                ? 'border-slate-200 bg-gradient-to-br from-slate-50 to-white'
                : def.accent === 'red'
                ? 'border-red-200 bg-gradient-to-br from-red-50/60 to-white'
                : def.accent === 'sky'
                ? 'border-sky-200 bg-gradient-to-br from-sky-50/60 to-white'
                : 'border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white';

            return (
              <div key={def.key} className={`rounded-2xl border p-4 shadow-xs ${accentStyles}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    {def.label}
                  </span>
                  {def.type === 'team' ? (
                    <Trophy className="h-4 w-4 text-orange-500" />
                  ) : (
                    <Star className="h-4 w-4 text-orange-500" />
                  )}
                </div>

                {hasWinner ? (
                  <div className="mt-3">
                    <p className="font-display text-lg font-bold text-orange-600">{entry.value}</p>
                    {teamLabel && def.type === 'player' && (
                      <p className="mt-0.5 text-xs font-semibold text-slate-600">{teamLabel}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-xs italic text-slate-400">To Be Announced</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Rules & Conditions Section */}
      <section className="glass-card rounded-3xl p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5 border-b border-slate-200 pb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <ScrollText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Official Rules &amp; Conditions
            </h2>
            <p className="text-xs text-slate-500">FURNTECK Cricket Tournament Guidelines</p>
          </div>
        </div>

        <ol className="space-y-2.5">
          {TOURNAMENT_RULES.map((rule, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500 font-display text-xs font-black text-white">
                {idx + 1}
              </span>
              <p className="pt-0.5 text-sm font-medium leading-relaxed text-slate-800">{rule}</p>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-600" />
          <span>
            Fair play &amp; punctuality are mandatory across all league and knockout fixtures.
          </span>
        </div>
      </section>
    </div>
  );
}
