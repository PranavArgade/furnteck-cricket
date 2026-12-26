import React, { useState } from 'react';
import { Radio, Calendar, BarChart3, Users, Award } from 'lucide-react';
import LiveScoreTab from './LiveScoreTab';
import ScheduleTab from './ScheduleTab';
import PointsTableTab from './PointsTableTab';
import TeamsTab from './TeamsTab';
import RulesAwardsTab from './RulesAwardsTab';
import MatchScorecardModal from './MatchScorecardModal';

const TABS = [
  { id: 'live', label: 'Live & Scores', shortLabel: 'Live', icon: Radio },
  { id: 'schedule', label: 'Schedule', shortLabel: 'Schedule', icon: Calendar },
  { id: 'points', label: 'Points Table', shortLabel: 'Points', icon: BarChart3 },
  { id: 'teams', label: 'Teams', shortLabel: 'Teams', icon: Users },
  { id: 'rules', label: 'Rules & Awards', shortLabel: 'Rules', icon: Award },
];

/**
 * PUBLIC VIEW SCORE DASHBOARD (STRICT READ-ONLY)
 * Never imports or accesses Firebase write handlers.
 */
export default function ViewerDashboard({ tournament }) {
  const [activeTab, setActiveTab] = useState('live');
  const [selectedMatchId, setSelectedMatchId] = useState(null);

  const selectedMatch = selectedMatchId ? tournament.matches[selectedMatchId] : null;

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 md:pb-12">
      {/* Desktop / Tablet Top Horizontal Tab Bar */}
      <nav
        aria-label="Viewer navigation"
        className="sticky top-[57px] z-30 hidden border-b border-white/10 bg-[#0a1628]/85 backdrop-blur-xl md:block"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-1 px-5 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition ${
                  active
                    ? 'bg-yellow-400 text-[#0a1628] shadow-md shadow-yellow-500/20'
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

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-6">
        {activeTab === 'live' && (
          <LiveScoreTab
            tournament={tournament}
            onOpenScorecard={(match) => setSelectedMatchId(match.id)}
          />
        )}
        {activeTab === 'schedule' && (
          <ScheduleTab
            tournament={tournament}
            onOpenScorecard={(match) => setSelectedMatchId(match.id)}
          />
        )}
        {activeTab === 'points' && <PointsTableTab tournament={tournament} />}
        {activeTab === 'teams' && <TeamsTab tournament={tournament} />}
        {activeTab === 'rules' && <RulesAwardsTab tournament={tournament} />}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#071120]/95 backdrop-blur-xl md:hidden"
      >
        <div className="grid grid-cols-5 gap-0.5 px-1 pt-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-bold transition ${
                  active ? 'bg-yellow-400/15 text-yellow-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-yellow-400' : ''}`} />
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Read-Only Full Scorecard Modal */}
      {selectedMatch && (
        <MatchScorecardModal
          match={selectedMatch}
          teams={tournament.teams}
          onClose={() => setSelectedMatchId(null)}
        />
      )}
    </div>
  );
}
