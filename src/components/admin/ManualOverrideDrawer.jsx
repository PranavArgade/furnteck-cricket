import React, { useEffect, useState } from 'react';
import { X, SlidersHorizontal, Save } from 'lucide-react';
import {
  getActiveInnings,
  getActiveInningsKey,
  getMaxWicketsForTeam,
} from '../../utils/cricketEngine';
import { MAX_LEGAL_BALLS, MAX_OVERS } from '../../data/tournamentData';

export default function ManualOverrideDrawer({ match, teams, onSave, onClose }) {
  const innKey = getActiveInningsKey(match);
  const inn = getActiveInnings(match);
  const maxWkts = getMaxWicketsForTeam(teams, inn.battingTeamId);

  const [runs, setRuns] = useState(inn.runs);
  const [wickets, setWickets] = useState(inn.wickets);
  const [oversWhole, setOversWhole] = useState(Math.floor((inn.legalBalls || 0) / 6));
  const [oversBalls, setOversBalls] = useState((inn.legalBalls || 0) % 6);
  const [penalty, setPenalty] = useState(inn.extras?.penalty || 0);
  const [target, setTarget] = useState(match.target || '');
  const [resultText, setResultText] = useState(match.resultText || '');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleOversWholeChange = (val) => {
    const clamped = Math.max(0, Math.min(MAX_OVERS, Number(val) || 0));
    setOversWhole(clamped);
    if (clamped >= MAX_OVERS) {
      setOversBalls(0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { history, ...snapshotRest } = match;
    const next = structuredClone(match);
    next.history = [...(history || []).slice(-39), structuredClone(snapshotRest)];

    const safeOvers = Math.max(0, Math.min(MAX_OVERS, Math.trunc(Number(oversWhole) || 0)));
    const safeBalls =
      safeOvers >= MAX_OVERS ? 0 : Math.max(0, Math.min(5, Math.trunc(Number(oversBalls) || 0)));
    const totalBalls = Math.min(MAX_LEGAL_BALLS, safeOvers * 6 + safeBalls);
    const safeRuns = Math.max(0, Math.min(999, Math.trunc(Number(runs) || 0)));
    const safeWickets = Math.max(0, Math.min(maxWkts, Math.trunc(Number(wickets) || 0)));
    const safePenalty = Math.max(-50, Math.min(50, Math.trunc(Number(penalty) || 0)));

    next[innKey].runs = safeRuns;
    next[innKey].wickets = safeWickets;
    next[innKey].legalBalls = totalBalls;
    next[innKey].allOut = safeWickets >= maxWkts;
    next[innKey].completed =
      totalBalls >= MAX_LEGAL_BALLS ||
      safeWickets >= maxWkts ||
      (next.currentInnings === 2 && Boolean(next.target) && safeRuns >= next.target);
    next[innKey].extras = {
      ...(next[innKey].extras || {}),
      penalty: safePenalty,
    };

    if (next.currentInnings === 2) {
      next.target =
        target === ''
          ? next.target
          : Math.max(1, Math.min(999, Math.trunc(Number(target) || 1)));
    }
    next.resultText = String(resultText || '').trim().slice(0, 120);

    onSave(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-orange-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Manual Score Override
              </h3>
              <p className="text-xs text-slate-500">
                {match.title} • {match.currentInnings === 2 ? '2nd Innings' : '1st Innings'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            aria-label="Close override drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">Total Runs</label>
              <input
                type="number"
                min={0}
                max={999}
                value={runs}
                onChange={(e) => setRuns(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-display text-lg font-bold tabular-nums text-orange-600 outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Wickets (0–{maxWkts})
              </label>
              <input
                type="number"
                min={0}
                max={maxWkts}
                value={wickets}
                onChange={(e) => setWickets(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 font-display text-lg font-bold tabular-nums text-red-600 outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Completed Overs (0–{MAX_OVERS})
              </label>
              <input
                type="number"
                min={0}
                max={MAX_OVERS}
                value={oversWhole}
                onChange={(e) => handleOversWholeChange(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold tabular-nums text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Balls in Over (0–5)
              </label>
              <input
                type="number"
                min={0}
                max={oversWhole >= MAX_OVERS ? 0 : 5}
                disabled={oversWhole >= MAX_OVERS}
                value={oversBalls}
                onChange={(e) => setOversBalls(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold tabular-nums text-slate-900 outline-none focus:border-orange-500 focus:bg-white disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Penalty Runs (Rule 3)
              </label>
              <input
                type="number"
                min={-50}
                max={50}
                value={penalty}
                onChange={(e) => setPenalty(e.target.value)}
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold tabular-nums text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            {match.currentInnings === 2 && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Target Score</label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold tabular-nums text-orange-600 outline-none focus:border-orange-500 focus:bg-white"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Custom Result / Note (Optional)
            </label>
            <input
              type="text"
              maxLength={120}
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              placeholder="e.g. 7 Warriors won by 12 runs"
              className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500 focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] flex-1 rounded-xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-[1.5] items-center justify-center gap-2 rounded-xl bg-orange-500 text-sm font-extrabold text-white shadow-md shadow-orange-500/25 hover:bg-orange-600"
          >
            <Save className="h-4 w-4" />
            Apply Override
          </button>
        </div>
      </form>
    </div>
  );
}
