import React, { useState } from 'react';
import { UserPlus, Zap, Trash2, Users, X } from 'lucide-react';
import { TEAM_ORDER } from '../../data/tournamentData';
import { saveTeamUpdate } from '../../services/tournamentWriter';
import TeamLogo from '../TeamLogo';

export default function TeamRosterManager({ tournament, onToast }) {
  const { teams } = tournament;
  const [selectedTeamId, setSelectedTeamId] = useState(TEAM_ORDER[0]);

  // 'none' | 'impact' | 'regular'
  const [activeForm, setActiveForm] = useState('none');
  const [playerName, setPlayerName] = useState('');
  const [jersey, setJersey] = useState('');
  const [saving, setSaving] = useState(false);

  const team = teams[selectedTeamId] || teams[TEAM_ORDER[0]];

  const openForm = (mode) => {
    setActiveForm((prev) => (prev === mode ? 'none' : mode));
    setPlayerName('');
    setJersey('');
  };

  const handleSaveNewPlayer = async (e) => {
    e.preventDefault();
    const cleanName = playerName.trim().toUpperCase().slice(0, 40);
    const isImpactMode = activeForm === 'impact';
    const rawJersey = jersey.trim().replace(/^#/, '').slice(0, 8);
    const cleanJersey = rawJersey || (isImpactMode ? 'IP' : '0');

    if (!cleanName) {
      onToast('Please enter the player name.', 'error');
      return;
    }

    setSaving(true);
    try {
      const nextTeam = structuredClone(team);
      const newPlayer = {
        id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        jersey: cleanJersey,
        name: cleanName,
        isCustom: true,
      };
      nextTeam.players = [...(nextTeam.players || []), newPlayer];
      if (isImpactMode) {
        nextTeam.impactPlayerId = newPlayer.id;
      }

      await saveTeamUpdate(nextTeam.id, nextTeam);
      setPlayerName('');
      setJersey('');
      setActiveForm('none');
      onToast(
        isImpactMode
          ? `${nextTeam.name} Impact Player added: #${cleanJersey} ${cleanName} ⚡`
          : `Added #${cleanJersey} ${cleanName} to ${nextTeam.name}`
      );
    } catch (err) {
      onToast(`Failed to add player: ${err.message}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleImpact = async (playerId) => {
    try {
      const nextTeam = structuredClone(team);
      const isCurrentlyImpact = nextTeam.impactPlayerId === playerId;
      nextTeam.impactPlayerId = isCurrentlyImpact ? '' : playerId;
      await saveTeamUpdate(nextTeam.id, nextTeam);
      const player = nextTeam.players.find((p) => p.id === playerId);
      onToast(
        isCurrentlyImpact
          ? `Cleared Impact Player for ${nextTeam.name}`
          : `${nextTeam.name} Impact Player → #${player?.jersey} ${player?.name} ⚡`
      );
    } catch (err) {
      onToast(`Failed to update Impact Player: ${err.message}`, 'error');
    }
  };

  const handleDeletePlayer = async (player) => {
    try {
      const nextTeam = structuredClone(team);
      nextTeam.players = nextTeam.players.filter((p) => p.id !== player.id);
      if (!player.isCustom) {
        const prevRemoved = Array.isArray(nextTeam.removedPlayerIds)
          ? nextTeam.removedPlayerIds
          : [];
        if (!prevRemoved.includes(player.id)) {
          nextTeam.removedPlayerIds = [...prevRemoved, player.id];
        }
      }
      if (nextTeam.impactPlayerId === player.id) {
        nextTeam.impactPlayerId = '';
      }
      await saveTeamUpdate(nextTeam.id, nextTeam);
      onToast(`Deleted #${player.jersey} ${player.name} from ${nextTeam.name}`);
    } catch (err) {
      onToast(`Failed to delete player: ${err.message}`, 'error');
    }
  };

  const currentImpactPlayer = team.players.find((p) => p.id === team.impactPlayerId);

  return (
    <div className="space-y-5">
      {/* Team Selector Card */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900">
            <Users className="h-5 w-5 text-orange-500" />
            Squads &amp; Impact Players
          </h2>
          <p className="text-xs text-slate-500">
            Select a team, then click <strong className="text-orange-600">Impact Player</strong> to
            manually enter a new Impact Player&apos;s name or add a squad player
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TEAM_ORDER.map((tId) => {
            const t = teams[tId];
            if (!t) return null;
            const active = tId === selectedTeamId;
            return (
              <button
                key={tId}
                type="button"
                onClick={() => {
                  setSelectedTeamId(tId);
                  setActiveForm('none');
                }}
                className={`flex min-h-[54px] items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition active:scale-95 ${
                  active
                    ? 'border-orange-400 bg-orange-50 text-slate-900 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-orange-200'
                }`}
              >
                <TeamLogo team={t} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{t.name}</p>
                  <p className="text-[10px] text-slate-500">
                    Grp {t.group} • {t.players.length} Players
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Team Roster + Impact Player Action Bar */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <TeamLogo team={team} size="lg" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">{team.name}</h3>
              <p className="text-xs text-slate-500">
                Group {team.group} • {team.players.length} Players
                {currentImpactPlayer && (
                  <span className="ml-1.5 font-bold text-orange-600">
                    • ⚡ {currentImpactPlayer.name}
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Primary Action Buttons: Click Impact Player -> Manual Add Name */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openForm('impact')}
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition active:scale-95 sm:flex-initial ${
                activeForm === 'impact'
                  ? 'bg-slate-900 text-white'
                  : 'bg-orange-500 text-white shadow-md shadow-orange-500/25 hover:bg-orange-600'
              }`}
            >
              <Zap className="h-4 w-4 fill-current" />
              <span>Impact Player</span>
            </button>

            <button
              type="button"
              onClick={() => openForm('regular')}
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition active:scale-95 sm:flex-initial ${
                activeForm === 'regular'
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Player</span>
            </button>
          </div>
        </div>

        {/* Manual Player Entry Form (opens when clicking Impact Player or Add Player) */}
        {activeForm !== 'none' && (
          <form
            onSubmit={handleSaveNewPlayer}
            className="mt-4 rounded-2xl border border-orange-300 bg-orange-50/75 p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {activeForm === 'impact' ? (
                  <Zap className="h-4 w-4 fill-orange-500 text-orange-600" />
                ) : (
                  <UserPlus className="h-4 w-4 text-orange-600" />
                )}
                <h4 className="font-display text-sm font-bold uppercase tracking-wider text-orange-800">
                  {activeForm === 'impact'
                    ? `Add New Impact Player for ${team.name}`
                    : `Add New Player to ${team.name}`}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveForm('none')}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-orange-100 hover:text-slate-900"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label
                  htmlFor="manual-player-name"
                  className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
                >
                  Player Name *
                </label>
                <input
                  id="manual-player-name"
                  type="text"
                  autoFocus
                  maxLength={40}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder={
                    activeForm === 'impact'
                      ? 'Type Impact Player name...'
                      : 'Type new player name...'
                  }
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold uppercase text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="manual-player-jersey"
                  className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
                >
                  Jersey # (Optional)
                </label>
                <input
                  id="manual-player-jersey"
                  type="text"
                  maxLength={8}
                  value={jersey}
                  onChange={(e) => setJersey(e.target.value)}
                  placeholder={activeForm === 'impact' ? 'IP' : 'e.g. 19'}
                  className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-display text-sm font-bold text-orange-600 placeholder-slate-400 outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-end sm:col-span-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 active:scale-95 disabled:opacity-50"
                >
                  {activeForm === 'impact' ? (
                    <Zap className="h-4 w-4 fill-white" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  <span>
                    {saving
                      ? 'Saving...'
                      : activeForm === 'impact'
                      ? 'Save Impact'
                      : 'Save Player'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Squad Player List */}
        <div className="mt-4 space-y-2">
          {team.players.map((p) => {
            const isImpact = team.impactPlayerId === p.id;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                  isImpact
                    ? 'border-orange-300 bg-orange-50'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex min-w-[44px] items-center justify-center rounded-lg bg-orange-100 px-2 py-1 font-display text-xs font-bold text-orange-700">
                    #{p.jersey}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-slate-900">{p.name}</span>
                      {p.isCustom && (
                        <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-sky-700">
                          Added
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleImpact(p.id)}
                    className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-extrabold transition active:scale-95 ${
                      isImpact
                        ? 'border-orange-600 bg-orange-500 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300 hover:text-orange-700'
                    }`}
                  >
                    <Zap className={`h-3.5 w-3.5 ${isImpact ? 'fill-white' : ''}`} />
                    <span>{isImpact ? 'Impact' : 'Set Impact'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeletePlayer(p)}
                    className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white active:scale-95"
                    title={`Delete ${p.name}`}
                    aria-label={`Delete ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
