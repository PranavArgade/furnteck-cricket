import React, { useState } from 'react';
import { X, SlidersHorizontal, Save } from 'lucide-react';
import { getActiveInnings, getActiveInningsKey } from '../../utils/cricketEngine';
import { MAX_LEGAL_BALLS, MAX_OVERS } from '../../data/tournamentData';

export default function ManualOverrideDrawer({ match, onSave, onClose }) {
  const innKey = getActiveInningsKey(match);
  const inn = getActiveInnings(match);

  const [runs, setRuns] = useState(inn.runs);
  const [wickets, setWickets] = useState(inn.wickets);
  const [oversWhole, setOversWhole] = useState(Math.floor((inn.legalBalls || 0) / 6));
  const [oversBalls, setOversBalls] = useState((inn.legalBalls || 0) % 6);
  const [penalty, setPenalty] = useState(inn.extras?.penalty || 0);
  const [target, setTarget] = useState(match.target || '');
  const [resultText, setResultText] = useState(match.resultText || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = structuredClone(match);
    const totalBalls = Math.min(
      MAX_LEGAL_BALLS,
      Math.max(0, Number(oversWhole) * 6 + Number(oversBalls))
    );

    next[innKey].runs = Math.max(0, Number(runs) || 0);
    next[innKey].wickets = Math.max(0, Number(wickets) || 0);
    next[innKey].legalBalls = totalBalls;
    next[innKey].extras = {
      ...(next[innKey].extras || {}),
      penalty: Number(penalty) || 0,
    };

    if (next.currentInnings === 2) {
      next.target = target === '' ? next.target : Math.max(1, Number(target) || 1);
    }
    next.resultText = resultText;

    onSave(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a14]/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="glass-card-highlight max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/15 text-yellow-400">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">Manual Score Override</h3>
              <p className="text-xs text-slate-400">
                {match.title} • {match.currentInnings === 2 ? '2nd Innings' : '1st Innings'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300"
            aria-label="Close override drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Total Runs</label>
              <input
                type="number"
                min={0}
                value={runs}
                onChange={(e) => setRuns(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 font-display text-lg font-bold text-yellow-400 outline-none focus:border-yellow-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Wickets</label>
              <input
                type="number"
                min={0}
                max={10}
                value={wickets}
                onChange={(e) => setWickets(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 font-display text-lg font-bold text-red-400 outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Completed Overs (0–{MAX_OVERS})
              </label>
              <input
                type="number"
                min={0}
                max={MAX_OVERS}
                value={oversWhole}
                onChange={(e) => setOversWhole(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm font-bold text-white outline-none focus:border-yellow-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Balls in Over (0–5)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                value={oversBalls}
                onChange={(e) => setOversBalls(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm font-bold text-white outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Penalty Runs (Rule 3)
              </label>
              <input
                type="number"
                value={penalty}
                onChange={(e) => setPenalty(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm font-bold text-white outline-none focus:border-yellow-400"
              />
            </div>

            {match.currentInnings === 2 && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Target Score
                </label>
                <input
                  type="number"
                  min={1}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm font-bold text-yellow-300 outline-none focus:border-yellow-400"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Custom Result / Note (Optional)
            </label>
            <input
              type="text"
              value={resultText}
              onChange={(e) => setResultText(e.target.value)}
              placeholder="e.g. 7 Warriors won by 12 runs"
              className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm text-white placeholder-slate-500 outline-none focus:border-yellow-400"
            />
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] flex-1 rounded-xl border border-white/15 bg-white/5 text-sm font-bold text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-[1.5] items-center justify-center gap-2 rounded-xl bg-yellow-400 text-sm font-extrabold text-[#0a1628] shadow-lg shadow-yellow-500/20"
          >
            <Save className="h-4 w-4" />
            Apply Override
          </button>
        </div>
      </form>
    </div>
  );
}
