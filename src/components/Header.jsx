import React from 'react';
import { Flame, LogOut, ShieldCheck, Home } from 'lucide-react';

export default function Header({
  syncStatus,
  mode, // 'landing' | 'viewer' | 'admin'
  onGoHome,
  onLogout,
}) {
  const pillConfig =
    syncStatus === 'live'
      ? {
          text: 'LIVE SYNC',
          dotClass: 'bg-emerald-400 animate-live-dot',
          pillClass: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
        }
      : syncStatus === 'connecting'
      ? {
          text: 'SYNCING',
          dotClass: 'bg-sky-400 animate-pulse',
          pillClass: 'border-sky-400/35 bg-sky-500/15 text-sky-300',
        }
      : {
          text: 'DEMO MODE',
          dotClass: 'bg-yellow-400',
          pillClass: 'border-yellow-400/35 bg-yellow-400/15 text-yellow-300',
        };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#081223]/92 backdrop-blur-xl">
      <div className="thermal-stripe h-[2px] w-full" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5 sm:py-3">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 text-left group focus:outline-none"
          title="FURNTECK Cricket Tournament Home"
        >
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-yellow-400 via-amber-400 to-red-500 shadow-lg shadow-yellow-500/20">
            <Flame className="h-5 w-5 text-[#0a1628] stroke-[2.4]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display truncate text-base font-bold tracking-wider text-white sm:text-lg">
                FURNTECK
              </span>
              {mode === 'admin' && (
                <span className="hidden items-center gap-1 rounded-md border border-yellow-400/40 bg-yellow-400/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-yellow-300 sm:inline-flex">
                  <ShieldCheck className="h-3 w-3" />
                  Committee
                </span>
              )}
            </div>
            <p className="truncate text-[10px] font-medium tracking-wide text-slate-400 sm:text-xs">
              Innovative Thermal Solutions
            </p>
          </div>
        </button>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Compact Sync Connection Pill */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider sm:text-xs ${pillConfig.pillClass}`}
            title={
              syncStatus === 'live'
                ? 'Connected to Firebase Realtime Database'
                : 'Running on localStorage fallback (configure src/firebase.js for multi-device sync)'
            }
          >
            <span className={`h-2 w-2 rounded-full ${pillConfig.dotClass}`} />
            <span>{pillConfig.text}</span>
          </div>

          {mode === 'viewer' && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 transition hover:border-yellow-400/40 hover:bg-white/10 active:scale-95"
              title="Back to Role Selection"
            >
              <Home className="h-3.5 w-3.5 text-yellow-400" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          {mode === 'admin' && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-2.5 text-xs font-bold text-red-200 transition hover:bg-red-500/25 active:scale-95 sm:px-3"
              title="Logout from Sports Committee"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
