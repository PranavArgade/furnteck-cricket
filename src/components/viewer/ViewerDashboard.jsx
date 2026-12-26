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
        className="sticky top-[59px] z-30 hidden border-b border-orange-100 bg-white/95 backdrop-blur-xl md:block"
      >
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-5 py-2">
          {TABS.map((tab) => {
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
        className="pb-safe fixed bottom-0 left-0 right-0 z-40 border-t border-orange-100 bg-white/98 shadow-[0_-6px_20px_-8px_rgba(15,23,42,0.12)] backdrop-blur-xl md:hidden"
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
                  active
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-orange-500' : ''}`} />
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
