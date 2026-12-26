import React, { useState } from 'react';
import { Trash2, AlertTriangle, Database, CheckCircle2 } from 'lucide-react';
import { isFirebaseConfigured } from '../../firebase';
import { resetTournamentData } from '../../services/tournamentWriter';

export default function ResetTournamentCard({ onToast }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [resetting, setResetting] = useState(false);

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetTournamentData();
      setConfirmOpen(false);
      setConfirmText('');
      onToast('Tournament data reset cleanly to initial Match 1–9 schedule!');
    } catch (err) {
      onToast(`Reset failed: ${err.message}`, 'error');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sync Mode Info Card */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              isFirebaseConfigured
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-yellow-400/15 text-yellow-400'
            }`}
          >
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Real-Time Sync Configuration
            </h3>
            {isFirebaseConfigured ? (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Connected to Firebase Realtime Database under <code>/tournament</code>. Every ball
                syncs across all open devices instantly.
              </p>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Currently running in <strong className="text-yellow-300">DEMO MODE</strong> using
                browser <code>localStorage</code> fallback (with live cross-tab syncing). To enable
                multi-device stadium syncing across all phones, add your Firebase Realtime Database
                keys in <code>src/firebase.js</code> or <code>.env</code>.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Danger Zone: Reset Tournament Data */}
      <section className="glass-card rounded-2xl border-red-500/35 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-white">Reset Tournament Data</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Wipes all test scores, toss selections, knockout assignments, and awards, restoring
              all 6 squads and Matches 1–9 back to a clean pre-tournament state before Match 1
              starts.
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="mt-4 inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-red-500/50 bg-red-500/20 px-4 text-xs font-extrabold text-red-200 transition hover:bg-red-500 hover:text-white active:scale-95"
            >
              <Trash2 className="h-4 w-4" />
              Reset All Tournament Scores
            </button>
          </div>
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040a14]/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-card-highlight w-full max-w-md rounded-3xl border-red-500/50 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 text-red-400">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h3 className="font-display text-lg font-bold text-white">
                Confirm Full Tournament Reset
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              This action permanently erases all recorded runs, wickets, points table standings,
              knockout pairings, and awards. Type <strong className="text-red-300">RESET</strong>{' '}
              below to confirm.
            </p>

            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type RESET to confirm"
              className="mt-3 h-12 w-full rounded-xl border border-red-500/40 bg-[#071120] px-3 text-sm font-bold uppercase tracking-widest text-white outline-none focus:border-red-400"
            />

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setConfirmText('');
                }}
                className="min-h-[46px] flex-1 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmText.trim().toUpperCase() !== 'RESET' || resetting}
                onClick={handleReset}
                className="min-h-[46px] flex-[1.3] rounded-xl bg-red-600 text-xs font-extrabold text-white transition hover:bg-red-500 disabled:opacity-40"
              >
                {resetting ? 'Resetting...' : 'Wipe & Reset Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
