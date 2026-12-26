import React, { useState } from 'react';
import { ClipboardEdit, Trophy, Settings, CheckCircle2, AlertCircle } from 'lucide-react';
import AdminScorerTab from './AdminScorerTab';
import KnockoutAwardsPanel from './KnockoutAwardsPanel';
import ResetTournamentCard from './ResetTournamentCard';

const ADMIN_TABS = [
  { id: 'scorer', label: 'Live Scorer', icon: ClipboardEdit },
  { id: 'knockouts', label: 'Knockouts & Awards', icon: Trophy },
  { id: 'settings', label: 'Reset & Sync', icon: Settings },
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
        className="sticky top-[57px] z-30 hidden border-b border-white/10 bg-[#0a1628]/85 backdrop-blur-xl md:block"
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
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
                  active
                    ? 'bg-red-500 text-white shadow-md shadow-red-500/25'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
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
        {activeTab === 'knockouts' && (
          <KnockoutAwardsPanel tournament={tournament} onToast={showToast} />
        )}
        {activeTab === 'settings' && <ResetTournamentCard onToast={showToast} />}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile admin navigation"
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#071120]/95 backdrop-blur-xl md:hidden"
      >
        <div className="grid grid-cols-3 gap-1 px-2 pt-1.5">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-bold transition ${
                  active ? 'bg-red-500/20 text-red-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-red-400' : ''}`} />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-20 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold shadow-2xl md:bottom-6 ${
            toast.type === 'error'
              ? 'border-red-400/60 bg-red-950/95 text-red-100'
              : 'border-emerald-400/50 bg-[#0c2420]/95 text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
