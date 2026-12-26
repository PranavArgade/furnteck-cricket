import React, { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { formatPlayerDisplay } from '../../utils/cricketEngine';

const DISMISSAL_TYPES = ['Bowled', 'Caught', 'Run Out', 'Stumped', 'LBW', 'Hit Wicket'];

export default function WicketModal({ innings, battingTeam, onConfirm, onClose }) {
  const [wicketType, setWicketType] = useState('Bowled');
  const [dismissedWho, setDismissedWho] = useState('striker'); // 'striker' | 'nonStriker'
  const [runOutRuns, setRunOutRuns] = useState(0);

  const players = battingTeam?.players || [];
  const outSet = new Set(innings.outPlayers || []);
  const dismissedPlayerId =
    dismissedWho === 'nonStriker' && innings.nonStrikerId
      ? innings.nonStrikerId
      : innings.strikerId;

  const remainingNotOutId =
    dismissedPlayerId === innings.strikerId ? innings.nonStrikerId : innings.strikerId;

  const availableNextBatters = players.filter(
    (p) => !outSet.has(p.id) && p.id !== dismissedPlayerId && p.id !== remainingNotOutId
  );

  const [nextBatsmanId, setNextBatsmanId] = useState(availableNextBatters[0]?.id || '');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const strikerPlayer = players.find((p) => p.id === innings.strikerId);
  const nonStrikerPlayer = players.find((p) => p.id === innings.nonStrikerId);

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      type: 'WICKET',
      wicketType,
      dismissedPlayerId,
      nextBatsmanId,
      runOutRuns: wicketType === 'Run Out' ? runOutRuns : 0,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#040a14]/85 p-0 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-card-highlight w-full max-w-md rounded-t-3xl border-red-500/40 p-5 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-white">Record Wicket</h3>
              <p className="text-xs text-slate-400">Select dismissal &amp; incoming batter</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {!innings.strikerId && (
            <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] font-semibold text-amber-200">
              Tip: Select Striker &amp; Non-Striker before scoring to record individual dismissals.
            </div>
          )}

          {/* Dismissal Type */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
              Dismissal Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DISMISSAL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setWicketType(type)}
                  className={`min-h-[44px] touch-manipulation rounded-xl border px-2 text-xs font-bold transition ${
                    wicketType === type
                      ? 'border-red-400 bg-red-500 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Who is Out (especially for Run Out) */}
          {wicketType === 'Run Out' && (
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#071120]/70 p-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Batter Out
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDismissedWho('striker')}
                    className={`min-h-[44px] touch-manipulation truncate rounded-xl border px-2.5 text-xs font-bold ${
                      dismissedWho === 'striker'
                        ? 'border-yellow-400 bg-yellow-400/20 text-yellow-200'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    {strikerPlayer ? formatPlayerDisplay(strikerPlayer) : 'Striker'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedWho('nonStriker')}
                    className={`min-h-[44px] touch-manipulation truncate rounded-xl border px-2.5 text-xs font-bold ${
                      dismissedWho === 'nonStriker'
                        ? 'border-yellow-400 bg-yellow-400/20 text-yellow-200'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    {nonStrikerPlayer ? formatPlayerDisplay(nonStrikerPlayer) : 'Non-Striker'}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400">
                  Runs Completed Before Run-Out
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRunOutRuns(r)}
                      className={`min-h-[44px] touch-manipulation rounded-xl border font-display text-sm font-bold ${
                        runOutRuns === r
                          ? 'border-yellow-400 bg-yellow-400 text-[#0a1628]'
                          : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Next Batsman Selector */}
          <div>
            <label
              htmlFor="next-batsman"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-400"
            >
              Next Batsman
            </label>
            <select
              id="next-batsman"
              value={nextBatsmanId}
              onChange={(e) => setNextBatsmanId(e.target.value)}
              className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] px-3 text-sm font-semibold text-white outline-none focus:border-yellow-400"
            >
              <option value="">
                {availableNextBatters.length === 0
                  ? 'All Out — No Batters Remaining'
                  : 'Select Later / None'}
              </option>
              {availableNextBatters.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.jersey} {p.name} ({p.size})
                </option>
              ))}
            </select>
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
            className="min-h-[48px] flex-[1.5] rounded-xl bg-red-500 text-sm font-extrabold text-white shadow-lg shadow-red-500/30 transition hover:bg-red-600 active:scale-[0.98]"
          >
            Confirm Wicket
          </button>
        </div>
      </form>
    </div>
  );
}
