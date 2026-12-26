import React from 'react';
import {
  Eye,
  ShieldCheck,
  Trophy,
  Flame,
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
      {/* Stadium Hero Branding */}
      <div className="mb-8 text-center sm:mb-10">
        <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-yellow-300">
          <Trophy className="h-3.5 w-3.5" />
          <span>Official Cricket Tournament 2026</span>
        </div>

        <h1 className="font-display text-3xl font-bold tracking-wide text-white sm:text-5xl">
          <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            FURNTECK
          </span>{' '}
          CRICKET CUP
        </h1>
        <p className="mt-2 text-sm font-medium tracking-wide text-slate-300 sm:text-base">
          Innovative Thermal Solutions — Live Stadium Match Center
        </p>

        {/* Quick Tournament Stats Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Users className="h-3.5 w-3.5 text-yellow-400" />6 Squads (Groups A &amp; B)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Calendar className="h-3.5 w-3.5 text-sky-400" />9 Matches
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
            <Zap className="h-3.5 w-3.5 text-red-400" />5 Overs • 2/1/1/1 Format
          </span>
        </div>

        {/* Live Match Teaser Pill if a match is currently Live */}
        {isActuallyLive && activeInn && (
          <button
            type="button"
            onClick={onSelectViewer}
            className="mx-auto mt-5 inline-flex max-w-full items-center gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-2 text-left text-xs transition hover:bg-red-500/20 sm:text-sm"
          >
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-dot" />
              LIVE
            </span>
            <span className="truncate font-semibold text-white">
              {getTeamName(tournament.teams, activeInn.battingTeamId)}{' '}
              <span className="font-display font-bold text-yellow-400">
                {activeInn.runs}/{activeInn.wickets}
              </span>{' '}
              <span className="text-slate-300">({formatOvers(activeInn.legalBalls)} ov)</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-red-300" />
          </button>
        )}
      </div>

      {/* Two Large, Touch-Friendly Role Selection Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        {/* Card 1: View Score (Public Read-Only) */}
        <button
          type="button"
          onClick={onSelectViewer}
          className="glass-card-highlight group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-yellow-400/60 active:scale-[0.99] sm:min-h-[250px] sm:p-8"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-yellow-400/10 blur-2xl transition group-hover:bg-yellow-400/20" />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/15 ring-1 ring-yellow-400/35">
                <Eye className="h-7 w-7 text-yellow-400" />
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Radio className="h-3 w-3" />
                No Login Needed
              </span>
            </div>

            <h2 className="font-display mt-5 text-2xl font-bold text-white sm:text-3xl">
              View Score
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Follow ball-by-ball live scores, match schedule, auto-updated Group A &amp; B points
              table, squad rosters, rules, and tournament awards.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-yellow-300">
              Public Read-Only Access
            </span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-[#0a1628] transition group-hover:translate-x-1">
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </span>
          </div>
        </button>

        {/* Card 2: Sports Committee (Admin Full Access) */}
        <button
          type="button"
          onClick={onSelectCommittee}
          className="glass-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition duration-200 hover:-translate-y-1 hover:border-red-400/50 active:scale-[0.99] sm:min-h-[250px] sm:p-8"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition group-hover:bg-red-500/20" />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 ring-1 ring-red-400/35">
                <ShieldCheck className="h-7 w-7 text-red-400" />
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                  isAdminAuthenticated
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-red-400/35 bg-red-500/15 text-red-300'
                }`}
              >
                {isAdminAuthenticated ? 'Session Active' : 'Admin Login'}
              </span>
            </div>

            <h2 className="font-display mt-5 text-2xl font-bold text-white sm:text-3xl">
              Sports Committee
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Official scorer control deck with one-handed ball-by-ball pad, toss setup, 2/1/1/1
              bowler alerts, knockout bracket &amp; awards manager.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-300">
              {isAdminAuthenticated ? 'Resume Committee Panel' : 'Authorized Officials Only'}
            </span>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-500 text-white transition group-hover:translate-x-1">
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </span>
          </div>
        </button>
      </div>

      {/* Footer note */}
      <div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-slate-500">
        <Flame className="h-3.5 w-3.5 text-yellow-400/70" />
        <span>FURNTECK — Innovative Thermal Solutions • Real-Time Stadium Scoring Platform</span>
      </div>
    </main>
  );
}
