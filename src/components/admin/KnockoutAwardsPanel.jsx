import React, { useEffect, useState } from 'react';
import { Trophy, Wand2, Award, Save } from 'lucide-react';
import {
  AWARD_DEFINITIONS,
  createEmptyInnings,
  TEAM_ORDER,
} from '../../data/tournamentData';
import { calculatePointsTable, formatPlayerDisplay } from '../../utils/cricketEngine';
import { saveAwardsUpdate, saveMatchesBatch } from '../../services/tournamentWriter';

export default function KnockoutAwardsPanel({ tournament, onToast }) {
  const { teams, matches, awards } = tournament;

  const [sf1A, setSf1A] = useState(matches.m7?.teamAId || '');
  const [sf1B, setSf1B] = useState(matches.m7?.teamBId || '');
  const [sf2A, setSf2A] = useState(matches.m8?.teamAId || '');
  const [sf2B, setSf2B] = useState(matches.m8?.teamBId || '');
  const [finA, setFinA] = useState(matches.m9?.teamAId || '');
  const [finB, setFinB] = useState(matches.m9?.teamBId || '');

  const [localAwards, setLocalAwards] = useState(awards);

  useEffect(() => {
    setSf1A(matches.m7?.teamAId || '');
    setSf1B(matches.m7?.teamBId || '');
    setSf2A(matches.m8?.teamAId || '');
    setSf2B(matches.m8?.teamBId || '');
    setFinA(matches.m9?.teamAId || '');
    setFinB(matches.m9?.teamBId || '');
    setLocalAwards(awards);
  }, [tournament.lastUpdated]);

  const allTeams = TEAM_ORDER.map((id) => teams[id]).filter(Boolean);

  const applyKnockoutMatchTeams = (baseMatch, teamAId, teamBId) => {
    const next = structuredClone(baseMatch);
    next.teamAId = teamAId;
    next.teamBId = teamBId;
    const hasStarted =
      (next.innings1.ballLog?.length || 0) > 0 ||
      next.innings1.runs > 0 ||
      next.status !== 'Upcoming';
    if (!hasStarted) {
      next.innings1 = createEmptyInnings(teamAId, teamBId);
      next.innings2 = createEmptyInnings(teamBId, teamAId);
    }
    return next;
  };

  const handleAutoPopulateSemiFinals = async () => {
    const { groupA, groupB } = calculatePointsTable(tournament);
    const a1 = groupA[0]?.teamId || '';
    const a2 = groupA[1]?.teamId || '';
    const b1 = groupB[0]?.teamId || '';
    const b2 = groupB[1]?.teamId || '';

    setSf1A(a1);
    setSf1B(b2);
    setSf2A(a2);
    setSf2B(b1);

    await saveMatchesBatch({
      m7: applyKnockoutMatchTeams(matches.m7, a1, b2),
      m8: applyKnockoutMatchTeams(matches.m8, a2, b1),
    });
    onToast('Semi-Finals auto-populated from Group A & B Points Table!');
  };

  const handleAutoPopulateFinal = async () => {
    const w7 = matches.m7?.winnerId && matches.m7.winnerId !== 'TIE' ? matches.m7.winnerId : '';
    const w8 = matches.m8?.winnerId && matches.m8.winnerId !== 'TIE' ? matches.m8.winnerId : '';

    if (!w7 && !w8) {
      onToast('Complete Semi-Final 1 & 2 first, or pick Finalists manually.', 'error');
      return;
    }

    setFinA(w7);
    setFinB(w8);

    await saveMatchesBatch({
      m9: applyKnockoutMatchTeams(matches.m9, w7, w8),
    });
    onToast('Grand Finalists updated from Semi-Final winners!');
  };

  const handleSaveKnockouts = async () => {
    await saveMatchesBatch({
      m7: applyKnockoutMatchTeams(matches.m7, sf1A, sf1B),
      m8: applyKnockoutMatchTeams(matches.m8, sf2A, sf2B),
      m9: applyKnockoutMatchTeams(matches.m9, finA, finB),
    });
    onToast('Knockout bracket saved & synced live!');
  };

  const updateAwardField = (key, patch) => {
    setLocalAwards((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), ...patch },
    }));
  };

  const handleSaveAwards = async () => {
    await saveAwardsUpdate(localAwards);
    onToast('Tournament awards published live!');
  };

  return (
    <div className="space-y-6">
      {/* Knockout Assigner */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
              <Trophy className="h-5 w-5 text-yellow-400" />
              Knockout Bracket Assigner
            </h2>
            <p className="text-xs text-slate-400">
              Auto-populate from Points Table or assign Semi-Final &amp; Final teams manually
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAutoPopulateSemiFinals}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-yellow-400/40 bg-yellow-400/15 px-3 text-xs font-extrabold text-yellow-200 transition hover:bg-yellow-400/25 active:scale-95"
            >
              <Wand2 className="h-4 w-4" />
              Auto-Fill SFs
            </button>
            <button
              type="button"
              onClick={handleAutoPopulateFinal}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 text-xs font-extrabold text-sky-200 transition hover:bg-sky-500/25 active:scale-95"
            >
              <Wand2 className="h-4 w-4" />
              Auto-Fill Final
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Match 7: Semi-Final 1 */}
          <div className="rounded-2xl border border-white/10 bg-[#071120]/70 p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              Match 7 • Semi-Final 1
            </p>
            <div className="space-y-2">
              <select
                value={sf1A}
                onChange={(e) => setSf1A(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Group A Topper (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-slate-500">vs</div>
              <select
                value={sf1B}
                onChange={(e) => setSf1B(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Group B 2nd Place (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Match 8: Semi-Final 2 */}
          <div className="rounded-2xl border border-white/10 bg-[#071120]/70 p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-purple-300">
              Match 8 • Semi-Final 2
            </p>
            <div className="space-y-2">
              <select
                value={sf2A}
                onChange={(e) => setSf2A(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Group A 2nd Place (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-slate-500">vs</div>
              <select
                value={sf2B}
                onChange={(e) => setSf2B(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Group B Topper (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Match 9: Final */}
          <div className="rounded-2xl border border-yellow-400/35 bg-yellow-400/5 p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-yellow-300">
              Match 9 • Grand Final
            </p>
            <div className="space-y-2">
              <select
                value={finA}
                onChange={(e) => setFinA(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Winner of Match 7 (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-yellow-400/60">
                vs
              </div>
              <select
                value={finB}
                onChange={(e) => setFinB(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-2.5 text-xs font-bold text-white"
              >
                <option value="">Winner of Match 8 (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSaveKnockouts}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-extrabold text-[#0a1628] shadow-lg shadow-yellow-500/20 transition hover:brightness-105 active:scale-95"
          >
            <Save className="h-4 w-4" />
            Save Knockout Teams
          </button>
        </div>
      </section>

      {/* Awards Manager */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="border-b border-white/10 pb-3.5">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-white">
            <Award className="h-5 w-5 text-yellow-400" />
            Awards Manager
          </h2>
          <p className="text-xs text-slate-400">
            Assign tournament trophies &amp; individual honours — instantly visible on public View
            Score screens
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {AWARD_DEFINITIONS.map((def) => {
            const current = localAwards?.[def.key] || { value: '', teamId: '', playerId: '' };
            const selectedTeamPlayers = current.teamId ? teams[current.teamId]?.players || [] : [];

            return (
              <div
                key={def.key}
                className="rounded-2xl border border-white/10 bg-[#071120]/70 p-3.5"
              >
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-yellow-300">
                  {def.label}
                </label>

                {def.type === 'team' ? (
                  <select
                    value={current.teamId || ''}
                    onChange={(e) => {
                      const tId = e.target.value;
                      updateAwardField(def.key, {
                        teamId: tId,
                        value: tId ? teams[tId]?.name || '' : '',
                      });
                    }}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-3 text-xs font-bold text-white"
                  >
                    <option value="">To Be Announced</option>
                    {allTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-2">
                    <select
                      value={current.teamId || ''}
                      onChange={(e) => {
                        const tId = e.target.value;
                        updateAwardField(def.key, {
                          teamId: tId,
                          playerId: '',
                          value: '',
                        });
                      }}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-3 text-xs font-bold text-white"
                    >
                      <option value="">1. Pick Player&apos;s Team...</option>
                      {allTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={current.playerId || ''}
                      disabled={!current.teamId}
                      onChange={(e) => {
                        const pId = e.target.value;
                        const player = selectedTeamPlayers.find((p) => p.id === pId);
                        updateAwardField(def.key, {
                          playerId: pId,
                          value: player ? formatPlayerDisplay(player) : '',
                        });
                      }}
                      className="h-11 w-full rounded-xl border border-white/15 bg-[#0a1628] px-3 text-xs font-bold text-white disabled:opacity-45"
                    >
                      <option value="">2. Pick Winning Player...</option>
                      {selectedTeamPlayers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {formatPlayerDisplay(p)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleSaveAwards}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-yellow-400 px-5 text-xs font-extrabold text-[#0a1628] shadow-lg shadow-yellow-500/20 transition hover:brightness-105 active:scale-95"
          >
            <Save className="h-4 w-4" />
            Publish Awards Live
          </button>
        </div>
      </section>
    </div>
  );
}
