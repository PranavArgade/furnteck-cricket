import React from 'react';
import {
  Eye,
  ShieldCheck,
  Trophy,
  Radio,
  ArrowRight,
  Users,
  Calendar,
  Zap,
} from 'lucide-react';
import { formatOvers, getActiveInnings, getTeamName } from '../utils/cricketEngine';

export default function LandingScreen({
  tournament,
  isAdminAuthenticated,
  onSelectViewer,
  onSelectCommittee,
}) {
  const liveMatch = tournament?.matches?.[tournament.liveMatchId];
  const isActuallyLive = liveMatch?.status === 'Live';
  const activeInn = liveMatch ? getActiveInnings(liveMatch) : null;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      {/* Official FURNTECK Hero Branding */}
      <div className="mb-8 text-center sm:mb-10">
        <div className="mx-auto mb-5 flex justify-center">
          <div className="rounded-3xl border border-orange-100 bg-white px-6 py-4 shadow-md shadow-orange-500/5 sm:px-9 sm:py-5">
            <img
              src="/furnteck-logo.png"
              alt="FURNTECK — Innovative thermal solutions"
              className="mx-auto h-12 w-auto object-contain sm:h-16"
            />
          </div>
        </div>

        <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-orange-600">
          <Trophy className="h-3.5 w-3.5" />
          <span>Official Cricket Tournament 2026</span>
        </div>

        <h1 className="font-display text-2xl font-bold tracking-wide text-slate-900 sm:text-4xl">
          FURNTECK <span className="text-orange-500">CRICKET CUP</span>
        </h1>
        <p className="mt-1.5 text-sm font-medium text-slate-500 sm:text-base">
          Real-Time Live Scoreboard &amp; Tournament Match Center
        </p>

        {/* Quick Tournament Stats Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 shadow-xs">
            <Users className="h-3.5 w-3.5 text-orange-500" />6 Squads (Groups A &amp; B)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 shadow-xs">
            <Calendar className="h-3.5 w-3.5 text-orange-500" />9 Matches
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 shadow-xs">
            <Zap className="h-3.5 w-3.5 text-orange-500" />5 Overs • 2/1/1/1 Format
          </span>
        </div>

        {/* Live Match Teaser Pill if a match is currently Live */}
        {isActuallyLive && activeInn && (
          <button
            type="button"
            onClick={onSelectViewer}
            className="mx-auto mt-5 inline-flex max-w-full items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-left text-xs shadow-sm transition hover:bg-red-100/80 sm:text-sm"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
              LIVE
            </span>
            <span className="truncate font-semibold text-slate-900">
              {getTeamName(tournament.teams, activeInn.battingTeamId)}{' '}
              <span className="font-display font-bold tabular-nums text-orange-600">
                {activeInn.runs}/{activeInn.wickets}
              </span>{' '}
              <span className="tabular-nums text-slate-500">
                ({formatOvers(activeInn.legalBalls)} ov)
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-red-600" />
          </button>
        )}
      </div>

      {/* Two Large, Touch-Friendly Role Selection Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        {/* Card 1: View Score (Public Read-Only) */}
        <button
          type="button"
          onClick={onSelectViewer}
          className="glass-card-highlight group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-orange-400 active:scale-[0.99] sm:min-h-[245px] sm:p-8"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-orange-400/15 blur-2xl transition group-hover:bg-orange-400/25" />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-md shadow-orange-500/25">
                <Eye className="h-7 w-7" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                <Radio className="h-3 w-3" />
                No Login Needed
              </span>
            </div>

            <h2 className="font-display mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
              View Score
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Follow ball-by-ball live scores, match schedule, auto-updated Group A &amp; B points
              table, squad rosters, rules, and tournament awards.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-orange-200/70 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Public Read-Only Access
            </span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm transition group-hover:translate-x-1 group-hover:bg-orange-600">
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </span>
          </div>
        </button>

        {/* Card 2: Sports Committee (Admin Full Access) */}
        <button
          type="button"
          onClick={onSelectCommittee}
          className="glass-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-orange-300 active:scale-[0.99] sm:min-h-[245px] sm:p-8"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-slate-900/5 blur-2xl transition group-hover:bg-orange-500/10" />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-orange-400 shadow-md">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  isAdminAuthenticated
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-orange-200 bg-orange-50 text-orange-700'
                }`}
              >
                {isAdminAuthenticated ? 'Session Active' : 'Admin Login'}
              </span>
            </div>

            <h2 className="font-display mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
              Sports Committee
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Official scorer control deck with one-handed ball-by-ball pad, toss &amp; umpire
              setup, squads &amp; Impact Players, 2/1/1/1 bowler alerts, and awards manager.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {isAdminAuthenticated ? 'Resume Committee Panel' : 'Authorized Officials Only'}
            </span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white transition group-hover:translate-x-1 group-hover:bg-orange-600">
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </span>
          </div>
        </button>
      </div>

      {/* Footer note */}
      <div className="mt-8 text-center text-xs font-medium text-slate-400">
        FURNTECK — Innovative thermal solutions • Live Cricket Scoring Platform
      </div>
    </main>
  );
}
