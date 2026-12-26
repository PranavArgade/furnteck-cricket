import React from 'react';
import { Award, ScrollText, Trophy, Star, ShieldAlert } from 'lucide-react';
import { AWARD_DEFINITIONS, TOURNAMENT_RULES } from '../../data/tournamentData';
import { getTeamName } from '../../utils/cricketEngine';

export default function RulesAwardsTab({ tournament }) {
  const { awards, teams } = tournament;

  return (
    <div className="space-y-6">
      {/* Awards Section */}
      <section className="space-y-3.5">
        <div>
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
            <Trophy className="h-5 w-5 text-yellow-400" />
            Tournament Awards &amp; Honours
          </h2>
          <p className="text-xs text-slate-400">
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
                ? 'border-yellow-400/35 bg-gradient-to-br from-yellow-400/15 to-[#0a1628]'
                : def.accent === 'silver'
                ? 'border-slate-300/25 bg-gradient-to-br from-slate-300/10 to-[#0a1628]'
                : def.accent === 'red'
                ? 'border-red-400/30 bg-gradient-to-br from-red-500/10 to-[#0a1628]'
                : def.accent === 'sky'
                ? 'border-sky-400/30 bg-gradient-to-br from-sky-500/10 to-[#0a1628]'
                : 'border-emerald-400/30 bg-gradient-to-br from-emerald-500/10 to-[#0a1628]';

            return (
              <div key={def.key} className={`rounded-2xl border p-4 ${accentStyles}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    {def.label}
                  </span>
                  {def.type === 'team' ? (
                    <Trophy className="h-4 w-4 text-yellow-400" />
                  ) : (
                    <Star className="h-4 w-4 text-yellow-400" />
                  )}
                </div>

                {hasWinner ? (
                  <div className="mt-3">
                    <p className="font-display text-lg font-bold text-yellow-300">{entry.value}</p>
                    {teamLabel && def.type === 'player' && (
                      <p className="mt-0.5 text-xs font-medium text-slate-300">{teamLabel}</p>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-xs italic text-slate-500">To Be Announced</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Rules & Conditions Section */}
      <section className="glass-card rounded-3xl p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5 border-b border-white/10 pb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-400">
            <ScrollText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Official Rules &amp; Conditions
            </h2>
            <p className="text-xs text-slate-400">FURNTECK Cricket Tournament Guidelines</p>
          </div>
        </div>

        <ol className="space-y-2.5">
          {TOURNAMENT_RULES.map((rule, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-white/5 bg-[#071120]/70 p-3.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-yellow-400 font-display text-xs font-black text-[#0a1628]">
                {idx + 1}
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-slate-200">{rule}</p>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
          <span>
            Fair play &amp; punctuality are mandatory across all league and knockout fixtures.
          </span>
        </div>
      </section>
    </div>
  );
}
