import React, { useState } from 'react';
import { Users, ChevronDown, Zap } from 'lucide-react';
import { TEAM_ORDER } from '../../data/tournamentData';

function TeamAccordion({ team, isOpen, onToggle }) {
  return (
    <div className="glass-card overflow-hidden rounded-2xl transition">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-orange-50/40"
        aria-expanded={isOpen}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-black text-white shadow-sm"
            style={{ backgroundColor: team.color || '#f97316' }}
          >
            {team.shortName}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-slate-900">
              {team.name}
            </h3>
            <p className="text-xs text-slate-500">
              Group {team.group} • {team.players.length} Players
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-orange-500' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-3 py-3 sm:px-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {team.players.map((p) => {
              const isImpact = team.impactPlayerId === p.id;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                    isImpact
                      ? 'border-orange-300 bg-orange-50'
                      : 'border-slate-200/80 bg-white'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex min-w-[44px] items-center justify-center rounded-lg bg-orange-100 px-2 py-1 font-display text-xs font-bold text-orange-700">
                      #{p.jersey}
                    </span>
                    <span className="truncate text-sm font-bold tracking-wide text-slate-900">
                      {p.name}
                    </span>
                  </div>
                  {isImpact && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                      <Zap className="h-3 w-3 fill-white" />
                      Impact
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeamsTab({ tournament }) {
  const { teams } = tournament;
  const [openIds, setOpenIds] = useState({ '7-warriors': true, 'royal-strikers': true });

  const toggle = (id) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const groupA = TEAM_ORDER.map((id) => teams[id]).filter((t) => t && t.group === 'A');
  const groupB = TEAM_ORDER.map((id) => teams[id]).filter((t) => t && t.group === 'B');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
          <Users className="h-5 w-5 text-orange-500" />
          Official Squad Rosters
        </h2>
        <p className="text-xs text-slate-500">
          Tap any team card to inspect squad players &amp; jersey numbers
        </p>
      </div>

      {/* Group A */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-orange-600">
            Group A
          </h3>
        </div>
        <div className="space-y-3">
          {groupA.map((team) => (
            <TeamAccordion
              key={team.id}
              team={team}
              isOpen={Boolean(openIds[team.id])}
              onToggle={() => toggle(team.id)}
            />
          ))}
        </div>
      </section>

      {/* Group B */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-800" />
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-slate-700">
            Group B
          </h3>
        </div>
        <div className="space-y-3">
          {groupB.map((team) => (
            <TeamAccordion
              key={team.id}
              team={team}
              isOpen={Boolean(openIds[team.id])}
              onToggle={() => toggle(team.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
