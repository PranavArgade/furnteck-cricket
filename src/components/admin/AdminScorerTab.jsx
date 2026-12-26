import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  Flag,
  Radio,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  Star,
  Zap,
} from 'lucide-react';
import { MATCH_ORDER, MAX_LEGAL_BALLS, MAX_OVERS } from '../../data/tournamentData';
import {
  analyzeBowlingRule,
  applyTossToMatch,
  calcRunRate,
  finalizeMatch,
  formatOvers,
  formatPlayerDisplay,
  getActiveInnings,
  getActiveInningsKey,
  getLastBalls,
  getPlayerById,
  getTeamName,
  recordDelivery,
  switchToSecondInnings,
  undoLastBall,
} from '../../utils/cricketEngine';
import { saveLiveMatchId, saveMatchUpdate, saveTeamUpdate } from '../../services/tournamentWriter';
import BallBadge from '../BallBadge';
import TeamLogo from '../TeamLogo';
import WicketModal from './WicketModal';
import ManualOverrideDrawer from './ManualOverrideDrawer';

export default function AdminScorerTab({ tournament, onToast }) {
  const { matches, teams, liveMatchId } = tournament;
  const [selectedMatchId, setSelectedMatchId] = useState(liveMatchId || 'm1');
  const [showWicketModal, setShowWicketModal] = useState(false);
  const [showOverrideDrawer, setShowOverrideDrawer] = useState(false);
  const [pendingExtra, setPendingExtra] = useState(null);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showOfficialsPanel, setShowOfficialsPanel] = useState(false);
  const [manualImpactSlot, setManualImpactSlot] = useState(null); // null | 'A' | 'B'
  const [manualImpactName, setManualImpactName] = useState('');
  const [manualImpactJersey, setManualImpactJersey] = useState('');

  const match = matches[selectedMatchId] || matches.m1;
  const [umpire1Input, setUmpire1Input] = useState(match.umpire1 || '');
  const [umpire2Input, setUmpire2Input] = useState(match.umpire2 || '');

  useEffect(() => {
    setUmpire1Input(match.umpire1 || '');
    setUmpire2Input(match.umpire2 || '');
  }, [match.id, match.umpire1, match.umpire2]);

  const activeInnKey = getActiveInningsKey(match);
  const activeInn = getActiveInnings(match);

  const teamA = teams[match.teamAId];
  const teamB = teams[match.teamBId];
  const battingTeam = teams[activeInn.battingTeamId];
  const bowlingTeam = teams[activeInn.bowlingTeamId];
  const battingPlayers = battingTeam?.players || [];
  const bowlingPlayers = bowlingTeam?.players || [];
  const outSet = new Set(activeInn.outPlayers || []);

  const effectiveImpactA = match.impactPlayerAId || teamA?.impactPlayerId || '';
  const effectiveImpactB = match.impactPlayerBId || teamB?.impactPlayerId || '';
  const battingImpactId =
    activeInn.battingTeamId === match.teamAId
      ? effectiveImpactA
      : activeInn.battingTeamId === match.teamBId
      ? effectiveImpactB
      : battingTeam?.impactPlayerId || '';
  const bowlingImpactId =
    activeInn.bowlingTeamId === match.teamAId
      ? effectiveImpactA
      : activeInn.bowlingTeamId === match.teamBId
      ? effectiveImpactB
      : bowlingTeam?.impactPlayerId || '';

  const bowlingRule = analyzeBowlingRule(activeInn, teams);
  const lastSix = getLastBalls(activeInn, 6);
  const isFeaturedLive = liveMatchId === match.id;
  const teamsAssigned = Boolean(match.teamAId && match.teamBId);

  const persistMatch = async (updatedMatch, msg) => {
    try {
      await saveMatchUpdate(updatedMatch.id, updatedMatch);
      if (msg) onToast(msg);
    } catch (err) {
      onToast(`Save failed: ${err.message}`, 'error');
    }
  };

  const handleSetFeatured = async () => {
    await saveLiveMatchId(match.id);
    onToast(`${match.title} is now featured on the Live Score hero banner!`);
  };

  const handleStatusChange = async (newStatus) => {
    const next = structuredClone(match);
    next.status = newStatus;
    await persistMatch(next, `${match.title} status set to ${newStatus}`);
    if (newStatus === 'Live') {
      await saveLiveMatchId(match.id);
    }
  };

  const handleTossUpdate = async (tossWinnerId, tossDecision) => {
    const next = applyTossToMatch(match, tossWinnerId, tossDecision);
    await persistMatch(next, 'Toss updated');
  };

  const handleSaveUmpires = async (e) => {
    e.preventDefault();
    const next = structuredClone(match);
    next.umpire1 = umpire1Input.trim().slice(0, 60);
    next.umpire2 = umpire2Input.trim().slice(0, 60);
    await persistMatch(next, 'Match umpires updated live!');
  };

  const handleMatchImpactChange = async (field, playerId) => {
    const next = structuredClone(match);
    next[field] = playerId;
    await persistMatch(next, 'Match Impact Player updated ⚡');
  };

  const handleAddManualImpactForMatch = async (e) => {
    e.preventDefault();
    const targetTeam = manualImpactSlot === 'A' ? teamA : teamB;
    const matchField = manualImpactSlot === 'A' ? 'impactPlayerAId' : 'impactPlayerBId';
    if (!targetTeam) return;

    const cleanName = manualImpactName.trim().toUpperCase().slice(0, 40);
    const cleanJersey = manualImpactJersey.trim().replace(/^#/, '').slice(0, 8) || 'IP';
    if (!cleanName) {
      onToast('Enter the Impact Player name first.', 'error');
      return;
    }

    try {
      const nextTeam = structuredClone(targetTeam);
      const newPlayer = {
        id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        jersey: cleanJersey,
        name: cleanName,
        isCustom: true,
      };
      nextTeam.players = [...(nextTeam.players || []), newPlayer];
      nextTeam.impactPlayerId = newPlayer.id;
      await saveTeamUpdate(nextTeam.id, nextTeam);

      const nextMatch = structuredClone(match);
      nextMatch[matchField] = newPlayer.id;
      await saveMatchUpdate(nextMatch.id, nextMatch);

      setManualImpactSlot(null);
      setManualImpactName('');
      setManualImpactJersey('');
      onToast(`Added ${targetTeam.name} Impact Player: #${cleanJersey} ${cleanName} ⚡`);
    } catch (err) {
      onToast(`Failed to add Impact Player: ${err.message}`, 'error');
    }
  };

  const handlePlayerFieldChange = async (field, value) => {
    const next = structuredClone(match);
    next[activeInnKey][field] = value;

    if ((field === 'strikerId' || field === 'nonStrikerId') && value) {
      if (!next[activeInnKey].batsmenStats[value]) {
        next[activeInnKey].batsmenStats[value] = {
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          out: false,
          dismissal: '',
        };
      }
    }
    if (field === 'bowlerId' && value) {
      if (!next[activeInnKey].bowlersStats[value]) {
        next[activeInnKey].bowlersStats[value] = {
          balls: 0,
          runs: 0,
          wickets: 0,
          wides: 0,
          noBalls: 0,
        };
      }
    }

    await persistMatch(next);
  };

  const handleSwapStrike = async () => {
    const next = structuredClone(match);
    const temp = next[activeInnKey].strikerId;
    next[activeInnKey].strikerId = next[activeInnKey].nonStrikerId;
    next[activeInnKey].nonStrikerId = temp;
    await persistMatch(next, 'Strike swapped');
  };

  const handleScoreDelivery = async (delivery) => {
    if (!teamsAssigned) {
      onToast('Assign teams in Knockouts & Awards before scoring this match.', 'error');
      return;
    }
    const prevInn = activeInn;
    const prevStrikerId = prevInn.strikerId;
    const prevLegalBalls = prevInn.legalBalls;

    const next = recordDelivery(match, delivery, teams);
    const nextInn = getActiveInnings(next);
    setPendingExtra(null);
    setShowWicketModal(false);

    const newStriker = getPlayerById(teams, nextInn.battingTeamId, nextInn.strikerId);
    const newStrikerLabel = newStriker ? formatPlayerDisplay(newStriker) : '';
    const overJustFinished =
      nextInn.legalBalls > prevLegalBalls && nextInn.legalBalls % 6 === 0;

    let feedbackMsg = '';
    if (overJustFinished && nextInn.legalBalls < MAX_LEGAL_BALLS) {
      const overNum = nextInn.legalBalls / 6;
      feedbackMsg = newStrikerLabel
        ? `Over ${overNum} complete • On strike: ${newStrikerLabel} (select next bowler)`
        : `Over ${overNum} complete • Select next bowler`;
    } else if (
      delivery.type !== 'WICKET' &&
      prevStrikerId &&
      nextInn.strikerId &&
      nextInn.strikerId !== prevStrikerId &&
      newStrikerLabel
    ) {
      feedbackMsg = `Strike rotated → ${newStrikerLabel}`;
    }

    await persistMatch(next, feedbackMsg);
  };

  const handleUndo = async () => {
    if (!match.history?.length) return;
    const prev = undoLastBall(match);
    await persistMatch(prev, 'Last delivery undone');
  };

  const handleSwitchInnings = async () => {
    if (match.currentInnings === 1) {
      const next = switchToSecondInnings(match);
      await persistMatch(next, `Switched to 2nd Innings — Target: ${next.target}`);
    } else {
      const next = structuredClone(match);
      next.currentInnings = 1;
      await persistMatch(next, 'Switched back to 1st Innings view');
    }
  };

  const handleEndMatch = async () => {
    const next = finalizeMatch(match, teams);
    setShowEndConfirm(false);
    await persistMatch(next, `Match Completed: ${next.resultText}`);
  };

  const isTargetReached =
    match.currentInnings === 2 && match.target && activeInn.runs >= match.target;
  const isInningsOversDone = activeInn.legalBalls >= MAX_LEGAL_BALLS;
  const isScoringLocked =
    !teamsAssigned ||
    match.status === 'Completed' ||
    isInningsOversDone ||
    activeInn.allOut ||
    isTargetReached;

  return (
    <div className="space-y-4">
      {/* 1. Match Selector & Quick Setup */}
      <section className="glass-card rounded-2xl p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="admin-match-select"
              className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500"
            >
              Select Match to Score
            </label>
            <select
              id="admin-match-select"
              value={match.id}
              onChange={(e) => {
                setSelectedMatchId(e.target.value);
                setPendingExtra(null);
                setShowEndConfirm(false);
              }}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-900 outline-none focus:border-orange-500"
            >
              {MATCH_ORDER.map((mId) => {
                const m = matches[mId];
                const tA = getTeamName(teams, m.teamAId, m.teamAPlaceholder);
                const tB = getTeamName(teams, m.teamBId, m.teamBPlaceholder);
                return (
                  <option key={mId} value={mId}>
                    {m.title} ({m.time}) — {tA} vs {tB} [{m.status}]
                  </option>
                );
              })}
            </select>
          </div>

          {/* Feature on Live Banner Button */}
          <button
            type="button"
            onClick={handleSetFeatured}
            className={`inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold transition active:scale-95 sm:mt-5 ${
              isFeaturedLive
                ? 'border-orange-400 bg-orange-50 text-orange-700'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-orange-300'
            }`}
          >
            <Star
              className={`h-4 w-4 ${isFeaturedLive ? 'fill-orange-500 text-orange-500' : ''}`}
            />
            <span>{isFeaturedLive ? 'Featured on Live Hero' : 'Feature on Live Hero'}</span>
          </button>
        </div>

        {/* Status Toggle + Toss Setup */}
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-200 pt-3 md:grid-cols-2">
          {/* Status Toggle */}
          <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Match Status
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {['Upcoming', 'Live', 'Completed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={`min-h-[44px] rounded-xl border text-xs font-extrabold transition active:scale-95 ${
                    match.status === st
                      ? st === 'Live'
                        ? 'border-red-600 bg-red-600 text-white'
                        : st === 'Completed'
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-orange-500 bg-orange-500 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Toss Setup */}
          <div>
            <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Toss Winner &amp; Decision
            </span>
            <div className="flex gap-1.5">
              <select
                value={match.tossWinnerId || ''}
                onChange={(e) =>
                  handleTossUpdate(e.target.value, e.target.value ? match.tossDecision || 'Bat' : '')
                }
                disabled={!teamsAssigned}
                className="h-[44px] min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500 disabled:opacity-50"
              >
                <option value="">Toss Winner...</option>
                {match.teamAId && (
                  <option value={match.teamAId}>{getTeamName(teams, match.teamAId)}</option>
                )}
                {match.teamBId && (
                  <option value={match.teamBId}>{getTeamName(teams, match.teamBId)}</option>
                )}
              </select>
              {['Bat', 'Bowl'].map((dec) => (
                <button
                  key={dec}
                  type="button"
                  disabled={!match.tossWinnerId}
                  onClick={() => handleTossUpdate(match.tossWinnerId, dec)}
                  className={`min-h-[44px] min-w-[54px] rounded-xl border px-3 text-xs font-extrabold transition disabled:opacity-40 ${
                    match.tossDecision === dec
                      ? 'border-orange-500 bg-orange-500 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {dec}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Collapsible Umpires & Match Impact Players */}
        <div className="mt-3 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={() => setShowOfficialsPanel((prev) => !prev)}
            className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-bold text-slate-800 transition hover:border-orange-300 hover:bg-orange-50/40"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-orange-500" />
              <span className="truncate">
                Umpires &amp; Impact Players
                {(match.umpire1 || match.umpire2) && (
                  <span className="ml-2 font-normal text-slate-500">
                    ({[match.umpire1, match.umpire2].filter(Boolean).join(' • ')})
                  </span>
                )}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                showOfficialsPanel ? 'rotate-180 text-orange-500' : ''
              }`}
            />
          </button>

          {showOfficialsPanel && (
            <div className="mt-3 space-y-3 rounded-2xl border border-orange-200/80 bg-orange-50/40 p-3.5">
              {/* Manual Umpire 1 & Umpire 2 */}
              <form onSubmit={handleSaveUmpires} className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                  Match Umpires (Manual Entry)
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      maxLength={60}
                      value={umpire1Input}
                      onChange={(e) => setUmpire1Input(e.target.value)}
                      placeholder="Umpire 1 Name"
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      maxLength={60}
                      value={umpire2Input}
                      onChange={(e) => setUmpire2Input(e.target.value)}
                      placeholder="Umpire 2 Name"
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 text-xs font-extrabold text-white transition hover:bg-orange-600 active:scale-95"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              </form>

              {/* Match Impact Player Selectors + Manual Add */}
              {teamsAssigned && (
                <div className="border-t border-orange-200/70 pt-3">
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-700">
                    <Zap className="h-3.5 w-3.5" />
                    Match Impact Players
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 flex items-center justify-between gap-1">
                        <label className="text-[10px] font-semibold text-slate-600">
                          {teamA?.name} Impact Player
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setManualImpactSlot((prev) => (prev === 'A' ? null : 'A'));
                            setManualImpactName('');
                            setManualImpactJersey('');
                          }}
                          className="rounded-md bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-orange-600"
                        >
                          + Add New
                        </button>
                      </div>
                      <select
                        value={effectiveImpactA}
                        onChange={(e) =>
                          handleMatchImpactChange('impactPlayerAId', e.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
                      >
                        <option value="">None Selected</option>
                        {(teamA?.players || []).map((p) => (
                          <option key={p.id} value={p.id}>
                            ⚡ #{p.jersey} {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between gap-1">
                        <label className="text-[10px] font-semibold text-slate-600">
                          {teamB?.name} Impact Player
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setManualImpactSlot((prev) => (prev === 'B' ? null : 'B'));
                            setManualImpactName('');
                            setManualImpactJersey('');
                          }}
                          className="rounded-md bg-orange-500 px-2 py-0.5 text-[10px] font-extrabold text-white hover:bg-orange-600"
                        >
                          + Add New
                        </button>
                      </div>
                      <select
                        value={effectiveImpactB}
                        onChange={(e) =>
                          handleMatchImpactChange('impactPlayerBId', e.target.value)
                        }
                        className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
                      >
                        <option value="">None Selected</option>
                        {(teamB?.players || []).map((p) => (
                          <option key={p.id} value={p.id}>
                            ⚡ #{p.jersey} {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {manualImpactSlot && (
                    <form
                      onSubmit={handleAddManualImpactForMatch}
                      className="mt-2.5 rounded-xl border border-orange-300 bg-white p-2.5"
                    >
                      <p className="mb-2 text-[11px] font-bold text-orange-700">
                        Add Manual Impact Player for{' '}
                        {manualImpactSlot === 'A' ? teamA?.name : teamB?.name}
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          autoFocus
                          maxLength={40}
                          value={manualImpactName}
                          onChange={(e) => setManualImpactName(e.target.value)}
                          placeholder="Enter Player Name"
                          className="h-10 rounded-lg border border-slate-300 px-2.5 text-xs font-bold uppercase text-slate-900 outline-none focus:border-orange-500 sm:col-span-6"
                          required
                        />
                        <input
                          type="text"
                          maxLength={8}
                          value={manualImpactJersey}
                          onChange={(e) => setManualImpactJersey(e.target.value)}
                          placeholder="Jersey # (opt)"
                          className="h-10 rounded-lg border border-slate-300 px-2.5 text-xs font-bold text-orange-600 outline-none focus:border-orange-500 sm:col-span-3"
                        />
                        <button
                          type="submit"
                          className="h-10 rounded-lg bg-orange-500 px-3 text-xs font-extrabold text-white hover:bg-orange-600 sm:col-span-3"
                        >
                          Add &amp; Set
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {!teamsAssigned && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
          <span>
            Teams for {match.title} ({match.stage}) are not assigned yet. Open the{' '}
            <strong>Knockouts &amp; Awards</strong> tab to auto-populate or pick teams first.
          </span>
        </div>
      )}

      {/* 2. Live Mini-Scoreboard & Last 6 Balls */}
      <section className="glass-card-highlight rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <TeamLogo team={battingTeam} fallbackText={match.teamAPlaceholder} size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-orange-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-orange-700">
                  {match.currentInnings === 2 ? '2nd Innings' : '1st Innings'}
                </span>
                {match.status === 'Live' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-black uppercase text-white">
                    <Radio className="h-3 w-3 animate-live-dot" />
                    LIVE
                  </span>
                )}
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                {getTeamName(teams, activeInn.battingTeamId, match.teamAPlaceholder)}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <div className="font-display text-4xl font-bold leading-none tabular-nums text-orange-600">
              {activeInn.runs}/{activeInn.wickets}
            </div>
            <p className="mt-1 text-xs font-semibold tabular-nums text-slate-600">
              {formatOvers(activeInn.legalBalls)} / {MAX_OVERS}.0 ov • CRR{' '}
              {calcRunRate(activeInn.runs, activeInn.legalBalls)}
            </p>
          </div>
        </div>

        {match.currentInnings === 2 && match.target && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-800">
            <span>Target: {match.target}</span>
            <span>
              {isTargetReached
                ? 'Target Chased! Ready to End Match'
                : `Need ${Math.max(0, match.target - activeInn.runs)} off ${Math.max(
                    0,
                    MAX_LEGAL_BALLS - activeInn.legalBalls
                  )} balls`}
            </span>
          </div>
        )}

        {(isInningsOversDone || activeInn.allOut || isTargetReached) && match.status !== 'Completed' && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              {match.currentInnings === 1
                ? '1st Innings Complete — Ready for 2nd Innings!'
                : 'Chase / 2nd Innings Complete — Ready to End Match!'}
            </span>
            {match.currentInnings === 1 ? (
              <button
                type="button"
                onClick={handleSwitchInnings}
                className="min-h-[36px] rounded-lg bg-emerald-600 px-3 text-xs font-black text-white transition hover:bg-emerald-700"
              >
                Start 2nd Innings →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowEndConfirm(true)}
                className="min-h-[36px] rounded-lg bg-emerald-600 px-3 text-xs font-black text-white transition hover:bg-emerald-700"
              >
                End Match →
              </button>
            )}
          </div>
        )}

        {match.status === 'Completed' && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800">
            <span>
              Match Completed{match.resultText ? ` — ${match.resultText}` : ''}. Switch status to
              Live or use Override to modify.
            </span>
          </div>
        )}

        {/* Last 6 Balls */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-orange-200/70 pt-2.5">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Recent:
          </span>
          {lastSix.length === 0 ? (
            <span className="text-xs italic text-slate-400">No balls bowled yet</span>
          ) : (
            lastSix.map((b) => <BallBadge key={b.id} ball={b} size="sm" />)
          )}
        </div>
      </section>

      {/* 3. 2/1/1/1 Bowling Rule Alert Banner */}
      {bowlingRule.hasWarning && (
        <section className="space-y-2" role="alert">
          {bowlingRule.warnings.map((w, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-bold ${
                w.severity === 'error'
                  ? 'border-red-300 bg-red-50 text-red-800'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              <AlertTriangle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  w.severity === 'error' ? 'text-red-600' : 'text-amber-600'
                }`}
              />
              <span>{w.message}</span>
            </div>
          ))}
        </section>
      )}

      {/* 4. Striker / Non-Striker / Bowler Controls */}
      <section className="glass-card rounded-2xl p-3.5 sm:p-4">
        {teamsAssigned && (!activeInn.strikerId || !activeInn.nonStrikerId) && (
          <div className="mb-2.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-1.5 text-[11px] font-semibold text-orange-800">
            Select both <strong>Striker</strong> &amp; <strong>Non-Striker</strong> for automatic
            strike change on 1/3 runs &amp; end of over.
          </div>
        )}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:items-end">
          {/* Striker */}
          <div className="sm:col-span-5">
            <div className="mb-1 flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-orange-600">
                Striker *
              </label>
              <span className="rounded bg-orange-500 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                On Strike
              </span>
            </div>
            <select
              value={activeInn.strikerId || ''}
              onChange={(e) => handlePlayerFieldChange('strikerId', e.target.value)}
              disabled={!teamsAssigned}
              className="h-11 w-full rounded-xl border border-orange-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
            >
              <option value="">Select Striker...</option>
              {battingPlayers.map((p) => {
                const st = activeInn.batsmenStats?.[p.id];
                const isOut = outSet.has(p.id);
                const isImpact = battingImpactId === p.id;
                return (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={isOut || p.id === activeInn.nonStrikerId}
                  >
                    {isImpact ? '⚡ ' : ''}
                    {formatPlayerDisplay(p)}
                    {st ? ` (${st.runs}/${st.balls})` : ''}
                    {isOut ? ' [OUT]' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Swap Strike Button */}
          <div className="flex justify-center sm:col-span-2">
            <button
              type="button"
              onClick={handleSwapStrike}
              disabled={!teamsAssigned}
              className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 active:scale-95"
              title="Swap Striker and Non-Striker"
            >
              <ArrowLeftRight className="h-4 w-4 text-orange-500" />
              <span className="sm:hidden">Swap Strike</span>
            </button>
          </div>

          {/* Non-Striker */}
          <div className="sm:col-span-5">
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Non-Striker
            </label>
            <select
              value={activeInn.nonStrikerId || ''}
              onChange={(e) => handlePlayerFieldChange('nonStrikerId', e.target.value)}
              disabled={!teamsAssigned}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
            >
              <option value="">Select Non-Striker...</option>
              {battingPlayers.map((p) => {
                const st = activeInn.batsmenStats?.[p.id];
                const isOut = outSet.has(p.id);
                const isImpact = battingImpactId === p.id;
                return (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={isOut || p.id === activeInn.strikerId}
                  >
                    {isImpact ? '⚡ ' : ''}
                    {formatPlayerDisplay(p)}
                    {st ? ` (${st.runs}/${st.balls})` : ''}
                    {isOut ? ' [OUT]' : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Bowler Selector */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-red-600">
              Current Bowler (2/1/1/1 Rule)
            </label>
            <span className="text-[10px] font-medium text-slate-500">
              Max 1 bowler × 2 ov, others × 1 ov
            </span>
          </div>
          <select
            value={activeInn.bowlerId || ''}
            onChange={(e) => handlePlayerFieldChange('bowlerId', e.target.value)}
            disabled={!teamsAssigned}
            className="h-11 w-full rounded-xl border border-red-200 bg-white px-2.5 text-xs font-bold text-slate-900 outline-none focus:border-orange-500"
          >
            <option value="">Select Bowler...</option>
            {bowlingPlayers.map((p) => {
              const st = activeInn.bowlersStats?.[p.id];
              const isImpact = bowlingImpactId === p.id;
              const ovText = st
                ? ` — ${formatOvers(st.balls)} ov (${st.runs}/${st.wickets})`
                : ' — 0.0 ov';
              return (
                <option key={p.id} value={p.id}>
                  {isImpact ? '⚡ ' : ''}
                  {formatPlayerDisplay(p)}
                  {ovText}
                </option>
              );
            })}
          </select>
        </div>
      </section>

      {/* 5. ONE-HANDED THUMB SCORING PAD (All buttons >= 44x44px) */}
      <section className="glass-card rounded-2xl p-3.5 sm:p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="font-display flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
            <Zap className="h-3.5 w-3.5" />
            Ball-by-Ball Scoring Pad
          </h3>
          <span className="text-[10px] font-medium text-slate-500">
            Auto-rotates on 1/3 &amp; over end
          </span>
        </div>

        {/* Runs Grid: 0, 1, 2, 3, 4, 6 */}
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {[
            { runs: 0, label: '0', sub: 'DOT', cls: 'border-slate-200 bg-slate-100 text-slate-700' },
            { runs: 1, label: '1', sub: 'RUN', cls: 'border-slate-200 bg-white text-slate-900 shadow-2xs' },
            { runs: 2, label: '2', sub: 'RUNS', cls: 'border-slate-200 bg-white text-slate-900 shadow-2xs' },
            { runs: 3, label: '3', sub: 'RUNS', cls: 'border-slate-200 bg-white text-slate-900 shadow-2xs' },
            {
              runs: 4,
              label: '4',
              sub: 'FOUR',
              cls: 'border-sky-300 bg-sky-50 text-sky-700',
            },
            {
              runs: 6,
              label: '6',
              sub: 'SIX',
              cls: 'border-orange-600 bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25',
            },
          ].map((btn) => (
            <button
              key={btn.runs}
              type="button"
              disabled={isScoringLocked}
              onClick={() => handleScoreDelivery({ type: 'RUN', runs: btn.runs })}
              className={`flex min-h-[58px] min-w-[44px] touch-manipulation flex-col items-center justify-center rounded-2xl border transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${btn.cls}`}
            >
              <span className="font-display text-2xl font-black leading-none">{btn.label}</span>
              <span className="mt-0.5 text-[9px] font-bold tracking-wider opacity-75">
                {btn.sub}
              </span>
            </button>
          ))}
        </div>

        {/* Extras Row: WD, NB, BYE, LB */}
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {[
            { code: 'WD', label: 'WD', desc: 'Wide' },
            { code: 'NB', label: 'NB', desc: 'No Ball' },
            { code: 'BYE', label: 'BYE', desc: 'Bye' },
            { code: 'LB', label: 'LB', desc: 'Leg Bye' },
          ].map((ex) => {
            const isSelected = pendingExtra === ex.code;
            return (
              <button
                key={ex.code}
                type="button"
                disabled={isScoringLocked}
                onClick={() => {
                  if (isSelected) {
                    handleScoreDelivery({
                      type: ex.code,
                      runs: ex.code === 'BYE' || ex.code === 'LB' ? 1 : 0,
                    });
                  } else {
                    setPendingExtra(ex.code);
                  }
                }}
                className={`flex min-h-[50px] min-w-[44px] touch-manipulation flex-col items-center justify-center rounded-xl border transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                  isSelected
                    ? 'border-orange-600 bg-orange-500 text-white'
                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <span className="font-display text-sm font-black">{ex.label}</span>
                <span className="text-[9px] font-semibold opacity-80">{ex.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Contextual Quick Runs Strip for Selected Extra */}
        {pendingExtra && (
          <div className="mt-2.5 rounded-xl border border-orange-300 bg-orange-50 p-2.5">
            <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-orange-800">
              <span>
                {pendingExtra === 'WD' && 'Wide (+1) — Add extra runs ran?'}
                {pendingExtra === 'NB' && 'No Ball (+1) — Runs scored off bat?'}
                {pendingExtra === 'BYE' && 'Bye — Select total bye runs:'}
                {pendingExtra === 'LB' && 'Leg Bye — Select total leg-bye runs:'}
              </span>
              <button
                type="button"
                onClick={() => setPendingExtra(null)}
                className="text-slate-500 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {(pendingExtra === 'WD' || pendingExtra === 'NB'
                ? [0, 1, 2, 4, 6]
                : [1, 2, 3, 4, 5]
              ).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleScoreDelivery({ type: pendingExtra, runs: r })}
                  className="min-h-[44px] rounded-xl border border-orange-300 bg-white font-display text-xs font-extrabold text-orange-700 transition hover:bg-orange-500 hover:text-white active:scale-95"
                >
                  {pendingExtra === 'WD' || pendingExtra === 'NB'
                    ? r === 0
                      ? `${pendingExtra} (1)`
                      : `${pendingExtra}+${r}`
                    : `${pendingExtra} ${r}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Prominent Red WICKET Button */}
        <button
          type="button"
          disabled={isScoringLocked}
          onClick={() => setShowWicketModal(true)}
          className="mt-2.5 flex min-h-[54px] w-full touch-manipulation items-center justify-center gap-2 rounded-2xl border border-red-600 bg-gradient-to-r from-red-600 to-red-500 font-display text-base font-black tracking-widest text-white shadow-md shadow-red-600/25 transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <AlertTriangle className="h-5 w-5" />
          WICKET
        </button>

        {/* Control Actions: Undo, Switch Innings, End Match, Manual Override */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            disabled={!match.history?.length}
            onClick={handleUndo}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:opacity-35"
          >
            <RotateCcw className="h-4 w-4 text-orange-500" />
            <span>Undo ({match.history?.length || 0})</span>
          </button>

          <button
            type="button"
            disabled={!teamsAssigned}
            onClick={handleSwitchInnings}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-2.5 text-xs font-bold text-sky-700 transition hover:bg-sky-100 active:scale-95 disabled:opacity-35"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>{match.currentInnings === 1 ? '2nd Innings' : '1st Innings'}</span>
          </button>

          <button
            type="button"
            disabled={!teamsAssigned}
            onClick={() => setShowEndConfirm(true)}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 active:scale-95 disabled:opacity-35"
          >
            <Flag className="h-4 w-4" />
            <span>End Match</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOverrideDrawer(true)}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-2.5 text-xs font-bold text-orange-700 transition hover:bg-orange-100 active:scale-95"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Override</span>
          </button>
        </div>
      </section>

      {/* Modals & Drawers */}
      {showWicketModal && (
        <WicketModal
          innings={activeInn}
          battingTeam={battingTeam}
          bowlingTeam={bowlingTeam}
          onConfirm={handleScoreDelivery}
          onClose={() => setShowWicketModal(false)}
        />
      )}

      {showOverrideDrawer && (
        <ManualOverrideDrawer
          match={match}
          teams={teams}
          onSave={async (updated) => {
            setShowOverrideDrawer(false);
            await persistMatch(updated, 'Manual score override applied');
          }}
          onClose={() => setShowOverrideDrawer(false)}
        />
      )}

      {showEndConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-orange-200 bg-white p-5 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Finalize {match.title}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              This will mark <strong>{match.title}</strong> as Completed, compute the match winner,
              and automatically update the Group Points Table &amp; NRR.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowEndConfirm(false)}
                className="min-h-[46px] flex-1 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEndMatch}
                className="min-h-[46px] flex-1 rounded-xl bg-emerald-600 text-xs font-extrabold text-white hover:bg-emerald-700"
              >
                Confirm &amp; End
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
