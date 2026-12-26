import React, { useState } from 'react';
import { ClipboardEdit, Trophy, Settings, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import AdminScorerTab from './AdminScorerTab';
import TeamRosterManager from './TeamRosterManager';
import KnockoutAwardsPanel from './KnockoutAwardsPanel';
import ResetTournamentCard from './ResetTournamentCard';

const ADMIN_TABS = [
  { id: 'scorer', label: 'Live Scorer', shortLabel: 'Scorer', icon: ClipboardEdit },
  { id: 'squads', label: 'Squads & Impact', shortLabel: 'Squads', icon: Users },
  { id: 'knockouts', label: 'Knockouts & Awards', shortLabel: 'Knockouts', icon: Trophy },
  { id: 'settings', label: 'Reset & Sync', shortLabel: 'Reset', icon: Settings },
];

export default function AdminDashboard({ tournament }) {
  const [activeTab, setActiveTab] = useState('scorer');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 md:pb-12">
      {/* Desktop / Tablet Top Sub-Nav */}
      <nav
        aria-label="Committee admin navigation"
        className="sticky top-[59px] z-30 hidden border-b border-orange-100 bg-white/95 backdrop-blur-xl md:block"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-5 py-2">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
                  active
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/25'
                    : 'text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-3 py-4 sm:px-5 sm:py-6">
        {activeTab === 'scorer' && (
          <AdminScorerTab tournament={tournament} onToast={showToast} />
        )}
        {activeTab === 'squads' && (
          <TeamRosterManager tournament={tournament} onToast={showToast} />
        )}
        {activeTab === 'knockouts' && (
          <KnockoutAwardsPanel tournament={tournament} onToast={showToast} />
        )}
        {activeTab === 'settings' && <ResetTournamentCard onToast={showToast} />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile admin navigation"
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-orange-100 bg-white/98 shadow-[0_-6px_20px_-8px_rgba(15,23,42,0.12)] backdrop-blur-xl md:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-1.5 pt-1.5">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
                  active ? 'bg-orange-50 text-orange-600' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-orange-500' : ''}`} />
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold shadow-xl md:bottom-6 ${
            toast.type === 'error'
              ? 'border-red-200 bg-red-600 text-white'
              : 'border-slate-800 bg-slate-900 text-white'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-200" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-orange-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
