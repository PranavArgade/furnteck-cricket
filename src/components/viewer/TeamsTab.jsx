import React, { useState } from 'react';
import { Users, ChevronDown, Shirt } from 'lucide-react';
import { TEAM_ORDER } from '../../data/tournamentData';

function TeamAccordion({ team, isOpen, onToggle }) {
  return (
    <div className="glass-card overflow-hidden rounded-2xl transition">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-white/[0.03]"
        aria-expanded={isOpen}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-black text-[#0a1628]"
            style={{ backgroundColor: team.color || '#facc15' }}
          >
            {team.shortName}
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-bold text-white">{team.name}</h3>
            <p className="text-xs text-slate-400">
              Group {team.group} • {team.players.length} Players
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-yellow-400' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-white/10 bg-[#071120]/70 px-3 py-3 sm:px-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {team.players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex min-w-[42px] items-center justify-center rounded-lg bg-yellow-400/15 px-2 py-1 font-display text-xs font-bold text-yellow-300 ring-1 ring-yellow-400/25">
                    #{p.jersey}
                  </span>
                  <span className="truncate text-sm font-bold tracking-wide text-white">
                    {p.name}
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                  <Shirt className="h-3 w-3 text-slate-400" />
                  {p.size}
                </span>
              </div>
            ))}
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
        <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
          <Users className="h-5 w-5 text-yellow-400" />
          Official Squad Rosters
        </h2>
        <p className="text-xs text-slate-400">
          Tap any team card to inspect player jersey numbers &amp; shirt sizes
        </p>
      </div>

      {/* Group A */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-sky-300">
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
          <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
          <h3 className="font-display text-sm font-bold uppercase tracking-widest text-purple-300">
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
