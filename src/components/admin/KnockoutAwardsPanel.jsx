import React, { useEffect, useMemo, useState } from 'react';
import { Trophy, Wand2, Award, Save, Sparkles, RotateCcw } from 'lucide-react';
import {
  AWARD_DEFINITIONS,
  createEmptyInnings,
  TEAM_ORDER,
} from '../../data/tournamentData';
import {
  calculatePointsTable,
  calculateTournamentAwards,
  formatPlayerDisplay,
} from '../../utils/cricketEngine';
import { saveAwardsUpdate, saveMatchesBatch } from '../../services/tournamentWriter';
import TeamLogo from '../TeamLogo';

function mergeAwardsWithAuto(savedAwards, autoAwards) {
  const merged = {};
  for (const def of AWARD_DEFINITIONS) {
    const saved = savedAwards?.[def.key] || {};
    const auto = autoAwards?.[def.key] || {};
    if (saved.value && saved.value.trim()) {
      merged[def.key] = { ...saved };
    } else if (auto.value) {
      merged[def.key] = {
        value: auto.value,
        teamId: auto.teamId || '',
        ...(def.type === 'player' ? { playerId: auto.playerId || '' } : {}),
      };
    } else {
      merged[def.key] = {
        value: '',
        teamId: '',
        ...(def.type === 'player' ? { playerId: '' } : {}),
      };
    }
  }
  return merged;
}

export default function KnockoutAwardsPanel({ tournament, onToast }) {
  const { teams, matches, awards } = tournament;

  const { autoAwards } = useMemo(() => calculateTournamentAwards(tournament), [tournament]);

  const [sf1A, setSf1A] = useState(matches.m7?.teamAId || '');
  const [sf1B, setSf1B] = useState(matches.m7?.teamBId || '');
  const [sf2A, setSf2A] = useState(matches.m8?.teamAId || '');
  const [sf2B, setSf2B] = useState(matches.m8?.teamBId || '');
  const [finA, setFinA] = useState(matches.m9?.teamAId || '');
  const [finB, setFinB] = useState(matches.m9?.teamBId || '');

  const [localAwards, setLocalAwards] = useState(() => mergeAwardsWithAuto(awards, autoAwards));

  useEffect(() => {
    setSf1A(matches.m7?.teamAId || '');
    setSf1B(matches.m7?.teamBId || '');
    setSf2A(matches.m8?.teamAId || '');
    setSf2B(matches.m8?.teamBId || '');
    setFinA(matches.m9?.teamAId || '');
    setFinB(matches.m9?.teamBId || '');
    setLocalAwards(mergeAwardsWithAuto(awards, autoAwards));
  }, [tournament.lastUpdated, autoAwards]);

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

  const applySingleAutoAward = (def) => {
    const auto = autoAwards[def.key];
    if (!auto?.value) {
      onToast(`No match stats recorded yet for ${def.label}.`, 'error');
      return;
    }
    updateAwardField(def.key, {
      teamId: auto.teamId || '',
      value: auto.value,
      ...(def.type === 'player' ? { playerId: auto.playerId || '' } : {}),
    });
    onToast(`${def.label} set to ${auto.value}`);
  };

  const handleAutoFillAllAwards = async () => {
    const nextAwards = {};
    let filledCount = 0;

    for (const def of AWARD_DEFINITIONS) {
      const auto = autoAwards[def.key];
      if (auto?.value) {
        filledCount += 1;
        nextAwards[def.key] = {
          teamId: auto.teamId || '',
          value: auto.value,
          ...(def.type === 'player' ? { playerId: auto.playerId || '' } : {}),
        };
      } else {
        nextAwards[def.key] = localAwards[def.key] || {
          value: '',
          teamId: '',
          ...(def.type === 'player' ? { playerId: '' } : {}),
        };
      }
    }

    if (filledCount === 0) {
      onToast('Score matches first so stats can auto-calculate awards.', 'error');
      return;
    }

    setLocalAwards(nextAwards);
    await saveAwardsUpdate(nextAwards);
    onToast(`Auto-filled & published ${filledCount} award(s) from live match stats!`);
  };

  const handleSaveAwards = async () => {
    await saveAwardsUpdate(localAwards);
    onToast('Tournament awards published live!');
  };

  return (
    <div className="space-y-6">
      {/* Knockout Assigner */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900">
              <Trophy className="h-5 w-5 text-orange-500" />
              Knockout Bracket Assigner
            </h2>
            <p className="text-xs text-slate-500">
              Auto-populate from Points Table or assign Semi-Final &amp; Final teams manually
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAutoPopulateSemiFinals}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-orange-300 bg-orange-50 px-3 text-xs font-extrabold text-orange-700 transition hover:bg-orange-100 active:scale-95"
            >
              <Wand2 className="h-4 w-4" />
              Auto-Fill SFs
            </button>
            <button
              type="button"
              onClick={handleAutoPopulateFinal}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-extrabold text-slate-800 transition hover:bg-slate-200 active:scale-95"
            >
              <Wand2 className="h-4 w-4" />
              Auto-Fill Final
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Match 7: Semi-Final 1 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-orange-600">
              Match 7 • Semi-Final 1
            </p>
            <div className="space-y-2">
              <select
                value={sf1A}
                onChange={(e) => setSf1A(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900"
              >
                <option value="">Group A Topper (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-slate-400">vs</div>
              <select
                value={sf1B}
                onChange={(e) => setSf1B(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900"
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
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-700">
              Match 8 • Semi-Final 2
            </p>
            <div className="space-y-2">
              <select
                value={sf2A}
                onChange={(e) => setSf2A(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900"
              >
                <option value="">Group A 2nd Place (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} (Group {t.group})
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-slate-400">vs</div>
              <select
                value={sf2B}
                onChange={(e) => setSf2B(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900"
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
          <div className="rounded-2xl border border-orange-300 bg-orange-50/70 p-3.5">
            <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-orange-700">
              Match 9 • Grand Final
            </p>
            <div className="space-y-2">
              <select
                value={finA}
                onChange={(e) => setFinA(e.target.value)}
                className="h-11 w-full rounded-xl border border-orange-200 bg-white px-2.5 text-xs font-bold text-slate-900"
              >
                <option value="">Winner of Match 7 (TBD)</option>
                {allTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <div className="text-center text-[10px] font-bold uppercase text-orange-400">vs</div>
              <select
                value={finB}
                onChange={(e) => setFinB(e.target.value)}
                className="h-11 w-full rounded-xl border border-orange-200 bg-white px-2.5 text-xs font-bold text-slate-900"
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
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange-500 px-5 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 active:scale-95"
          >
            <Save className="h-4 w-4" />
            Save Knockout Teams
          </button>
        </div>
      </section>

      {/* Awards Manager with Auto-Calculated Leaders from All Matches */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900">
              <Award className="h-5 w-5 text-orange-500" />
              Awards Manager (Auto-Calculated)
            </h2>
            <p className="text-xs text-slate-500">
              Automatically calculated from all match scores, wickets, and catches — or override
              manually anytime
            </p>
          </div>
          <button
            type="button"
            onClick={handleAutoFillAllAwards}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-orange-300 bg-orange-50 px-3.5 text-xs font-extrabold text-orange-700 transition hover:bg-orange-100 active:scale-95"
          >
            <Sparkles className="h-4 w-4 text-orange-500" />
            Auto-Fill &amp; Publish All
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {AWARD_DEFINITIONS.map((def) => {
            const current = localAwards?.[def.key] || { value: '', teamId: '', playerId: '' };
            const savedEntry = awards?.[def.key] || {};
            const auto = autoAwards?.[def.key] || {};
            const selectedTeamPlayers = current.teamId ? teams[current.teamId]?.players || [] : [];
            const isPublished = Boolean(savedEntry.value && savedEntry.value.trim());

            return (
              <div
                key={def.key}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-orange-600">
                    {def.label}
                  </label>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${
                      isPublished
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : auto.value
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-slate-200/70 text-slate-500'
                    }`}
                  >
                    {isPublished ? 'Published' : auto.value ? 'Auto-Detected' : 'Pending'}
                  </span>
                </div>

                {/* Live Auto-Detected Leader Box */}
                <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-orange-200/80 bg-white px-2.5 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {auto.teamId && <TeamLogo team={teams[auto.teamId]} size="xs" />}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {auto.value ? (
                          <>
                            <span className="text-orange-600">Auto:</span> {auto.value}
                          </>
                        ) : (
                          <span className="font-medium text-slate-400">No leader yet</span>
                        )}
                      </p>
                      <p className="truncate text-[10px] font-medium text-slate-500">
                        {auto.statText}
                      </p>
                    </div>
                  </div>

                  {auto.value && (
                    <button
                      type="button"
                      onClick={() => applySingleAutoAward(def)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orange-100 px-2 py-1 text-[10px] font-extrabold text-orange-700 transition hover:bg-orange-500 hover:text-white"
                      title="Reset dropdown to auto-calculated leader"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Use
                    </button>
                  )}
                </div>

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
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900"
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
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900"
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
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-900 disabled:opacity-45"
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
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange-500 px-5 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 active:scale-95"
          >
            <Save className="h-4 w-4" />
            Publish Awards Live
          </button>
        </div>
      </section>
    </div>
  );
}
