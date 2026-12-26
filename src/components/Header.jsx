import React from 'react';
import { LogOut, ShieldCheck, Home } from 'lucide-react';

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
          dotClass: 'bg-emerald-500 animate-live-dot',
          pillClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        }
      : syncStatus === 'connecting'
      ? {
          text: 'SYNCING',
          dotClass: 'bg-orange-500 animate-pulse',
          pillClass: 'border-orange-200 bg-orange-50 text-orange-700',
        }
      : {
          text: 'DEMO MODE',
          dotClass: 'bg-amber-500',
          pillClass: 'border-amber-200 bg-amber-50 text-amber-800',
        };

  return (
    <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="thermal-stripe h-[3px] w-full" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-2.5">
        {/* Official FURNTECK Brand Logo */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 text-left transition hover:opacity-90 focus:outline-none"
          title="FURNTECK Cricket Tournament Home"
        >
          <img
            src="/furnteck-logo.png"
            alt="FURNTECK — Innovative thermal solutions"
            className="h-8 w-auto max-w-[165px] object-contain sm:h-10 sm:max-w-[210px]"
          />
          {mode === 'admin' && (
            <span className="hidden items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-orange-700 sm:inline-flex">
              <ShieldCheck className="h-3 w-3 text-orange-600" />
              Committee
            </span>
          )}
        </button>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Compact Sync Connection Pill */}
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider sm:text-xs ${pillConfig.pillClass}`}
            title={
              syncStatus === 'live'
                ? 'Connected to Firebase Realtime Database'
                : 'Running on localStorage fallback'
            }
          >
            <span className={`h-2 w-2 rounded-full ${pillConfig.dotClass}`} />
            <span>{pillConfig.text}</span>
          </div>

          {mode === 'viewer' && (
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 active:scale-95"
              title="Back to Role Selection"
            >
              <Home className="h-3.5 w-3.5 text-orange-500" />
              <span className="hidden sm:inline">Home</span>
            </button>
          )}

          {mode === 'admin' && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white active:scale-95 sm:px-3"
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
