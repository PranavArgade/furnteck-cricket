import React, { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { formatPlayerDisplay } from '../../utils/cricketEngine';

const DISMISSAL_TYPES = ['Bowled', 'Caught', 'Run Out', 'Stumped', 'LBW', 'Hit Wicket'];

export default function WicketModal({
  innings,
  battingTeam,
  bowlingTeam,
  battingImpactId = '',
  bowlingImpactId = '',
  onConfirm,
  onClose,
}) {
  const [wicketType, setWicketType] = useState('Bowled');
  const [dismissedWho, setDismissedWho] = useState('striker');
  const [runOutRuns, setRunOutRuns] = useState(0);
  const [fielderId, setFielderId] = useState('');

  const players = battingTeam?.players || [];
  const fielders = [...(bowlingTeam?.players || [])].sort((a, b) => {
    if (a.id === bowlingImpactId) return -1;
    if (b.id === bowlingImpactId) return 1;
    return 0;
  });
  const needsFielder =
    wicketType === 'Caught' || wicketType === 'Run Out' || wicketType === 'Stumped';
  const outSet = new Set(innings.outPlayers || []);
  const dismissedPlayerId =
    dismissedWho === 'nonStriker' && innings.nonStrikerId
      ? innings.nonStrikerId
      : innings.strikerId;

  const remainingNotOutId =
    dismissedPlayerId === innings.strikerId ? innings.nonStrikerId : innings.strikerId;

  const availableNextBatters = players
    .filter((p) => !outSet.has(p.id) && p.id !== dismissedPlayerId && p.id !== remainingNotOutId)
    .sort((a, b) => {
      if (a.id === battingImpactId) return -1;
      if (b.id === battingImpactId) return 1;
      return 0;
    });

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
      fielderId: needsFielder ? fielderId : '',
    });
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
        className="w-full max-w-md rounded-t-3xl border border-red-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">Record Wicket</h3>
              <p className="text-xs text-slate-500">Select dismissal &amp; incoming batter</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {!innings.strikerId && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
              Tip: Select Striker &amp; Non-Striker before scoring to record individual dismissals.
            </div>
          )}

          {/* Dismissal Type */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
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
                      ? 'border-red-600 bg-red-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Who is Out (especially for Run Out) */}
          {wicketType === 'Run Out' && (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Batter Out
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDismissedWho('striker')}
                    className={`min-h-[44px] touch-manipulation truncate rounded-xl border px-2.5 text-xs font-bold ${
                      dismissedWho === 'striker'
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {strikerPlayer ? formatPlayerDisplay(strikerPlayer) : 'Striker'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDismissedWho('nonStriker')}
                    className={`min-h-[44px] touch-manipulation truncate rounded-xl border px-2.5 text-xs font-bold ${
                      dismissedWho === 'nonStriker'
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {nonStrikerPlayer ? formatPlayerDisplay(nonStrikerPlayer) : 'Non-Striker'}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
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
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Fielder Selector (for Caught / Run Out / Stumped -> tracks Best Fielder catches!) */}
          {needsFielder && (
            <div>
              <label
                htmlFor="wicket-fielder"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-orange-600"
              >
                {wicketType === 'Caught'
                  ? 'Catch Taken By (Best Fielder)'
                  : wicketType === 'Stumped'
                  ? 'Stumped By (Keeper)'
                  : 'Run Out By (Fielder)'}
              </label>
              <select
                id="wicket-fielder"
                value={fielderId}
                onChange={(e) => setFielderId(e.target.value)}
                className="h-12 w-full rounded-xl border border-orange-300 bg-orange-50/40 px-3 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
              >
                <option value="">Select Fielder ({bowlingTeam?.name || 'Fielding Team'})...</option>
                {fielders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.id === bowlingImpactId ? '⚡ [IMPACT] ' : ''}#{f.jersey} {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Next Batsman Selector */}
          <div>
            <label
              htmlFor="next-batsman"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Next Batsman
            </label>
            <select
              id="next-batsman"
              value={nextBatsmanId}
              onChange={(e) => setNextBatsmanId(e.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 outline-none focus:border-orange-500"
            >
              <option value="">
                {availableNextBatters.length === 0
                  ? 'All Out — No Batters Remaining'
                  : 'Select Later / None'}
              </option>
              {availableNextBatters.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id === battingImpactId ? '⚡ [IMPACT] ' : ''}#{p.jersey} {p.name}
                </option>
              ))}
            </select>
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
            className="min-h-[48px] flex-[1.5] rounded-xl bg-red-600 text-sm font-extrabold text-white shadow-md shadow-red-600/25 transition hover:bg-red-700 active:scale-[0.98]"
          >
            Confirm Wicket
          </button>
        </div>
      </form>
    </div>
  );
}
