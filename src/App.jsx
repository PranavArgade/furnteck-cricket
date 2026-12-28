import React from 'react';
import { Trophy, Medal, Sparkles, CalendarClock } from 'lucide-react';

const WINNER_TEAM = {
  name: 'Team Game Changers',
  badge: 'WINNER',
  logo: '/teams/game-changers.jpg',
  players: [
    'Akshay Kumar Patil',
    'Manohar Narkhede',
    'Nikhil Khanvilkar',
    'Vishwajeet Patil',
    'H. R. Soumya',
  ],
};

const RUNNER_UP_TEAM = {
  name: 'Team 7 Warriors',
  badge: 'RUNNER UP',
  logo: '/teams/7-warriors.jpg',
  players: [
    'Dattatray Chaudhary',
    'Vishal Shinde',
    'Tushar Jadhav',
    'Santosh Kedari',
    'Gaurang Shinde',
    'Anup Kumar Singh',
    'Rohini Narote',
  ],
};

export default function App() {
  return (
    <div className="stadium-bg min-h-screen w-full overflow-x-hidden text-slate-900">
      {/* Top FURNTECK thermal brand bar */}
      <div className="thermal-stripe h-[4px] w-full" />

      <main className="mx-auto flex min-h-[calc(100vh-4px)] max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
        {/* Official Logo & Results Header */}
        <header className="mb-8 text-center sm:mb-10">
          <div className="mx-auto mb-5 flex justify-center">
            <div className="rounded-3xl border border-orange-100 bg-white px-6 py-4 shadow-md shadow-orange-500/10 sm:px-9 sm:py-5">
              <img
                src="/furnteck-logo.png"
                alt="FURNTECK — Innovative thermal solutions"
                className="mx-auto h-11 w-auto object-contain sm:h-16"
              />
            </div>
          </div>

          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-600 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Official Championship Results</span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-wide text-slate-900 sm:text-4xl">
            🏆 FURNTECK CRICKET TOURNAMENT 2026 –{' '}
            <span className="text-orange-500">RESULTS</span> 🏏
          </h1>
          <p className="mt-2 text-sm font-semibold text-slate-600 sm:text-base">
            Congratulations to our winning teams!
          </p>
        </header>

        {/* Winner & Runner-Up Cards */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {/* WINNER CARD */}
          <article className="glass-card-highlight relative overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange-400/20 blur-3xl" />

            <div className="relative flex items-center gap-4 border-b border-orange-200/80 pb-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-orange-400 bg-slate-900 shadow-md sm:h-20 sm:w-20">
                <img
                  src={WINNER_TEAM.logo}
                  alt="Team Game Changers Logo"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-white shadow-sm shadow-orange-500/30">
                  <Trophy className="h-3.5 w-3.5" />
                  {WINNER_TEAM.badge}
                </span>
                <h2 className="font-display mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                  {WINNER_TEAM.name}
                </h2>
              </div>
            </div>

            <ol className="relative mt-4 space-y-2">
              {WINNER_TEAM.players.map((player, index) => (
                <li
                  key={player}
                  className="flex items-center gap-3 rounded-2xl border border-orange-200/70 bg-white/95 px-3.5 py-2.5 shadow-2xs"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500 font-display text-xs font-black text-white">
                    {index + 1}
                  </span>
                  <span className="text-sm font-bold text-slate-900 sm:text-base">{player}</span>
                </li>
              ))}
            </ol>
          </article>

          {/* RUNNER UP CARD */}
          <article className="glass-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-slate-400/15 blur-3xl" />

            <div className="relative flex items-center gap-4 border-b border-slate-200 pb-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-slate-300 bg-slate-900 shadow-md sm:h-20 sm:w-20">
                <img
                  src={RUNNER_UP_TEAM.logo}
                  alt="Team 7 Warriors Logo"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-orange-400 shadow-sm">
                  <Medal className="h-3.5 w-3.5" />
                  {RUNNER_UP_TEAM.badge}
                </span>
                <h2 className="font-display mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                  {RUNNER_UP_TEAM.name}
                </h2>
              </div>
            </div>

            <ol className="relative mt-4 space-y-2">
              {RUNNER_UP_TEAM.players.map((player, index) => (
                <li
                  key={player}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-800 font-display text-xs font-black text-white">
                    {index + 1}
                  </span>
                  <span className="text-sm font-bold text-slate-900 sm:text-base">{player}</span>
                </li>
              ))}
            </ol>
          </article>
        </section>

        {/* Closing Congratulatory Banner & Next Event Callout */}
        <footer className="mt-8 flex flex-col items-center text-center">
          <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-6 py-3.5 text-sm font-extrabold text-slate-900 shadow-sm sm:text-base">
            <span>🎉 Congratulations to both teams!</span>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-orange-300 bg-orange-50 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-orange-700 shadow-2xs sm:text-sm">
            <CalendarClock className="h-4 w-4 text-orange-500" />
            <span>Stay tuned for the next event!</span>
          </div>

          <p className="mt-4 text-xs font-medium text-slate-400">
            FURNTECK — Innovative thermal solutions
          </p>
        </footer>
      </main>
    </div>
  );
}
