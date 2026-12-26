import React, { useState } from 'react';
import { UserPlus, Zap, Trash2, Users } from 'lucide-react';
import { TEAM_ORDER } from '../../data/tournamentData';
import { saveTeamUpdate } from '../../services/tournamentWriter';

export default function TeamRosterManager({ tournament, onToast }) {
  const { teams } = tournament;
  const [selectedTeamId, setSelectedTeamId] = useState(TEAM_ORDER[0]);
  const [jersey, setJersey] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [markAsImpact, setMarkAsImpact] = useState(false);
  const [saving, setSaving] = useState(false);

  const team = teams[selectedTeamId] || teams[TEAM_ORDER[0]];

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    const cleanName = playerName.trim().toUpperCase().slice(0, 40);
    const cleanJersey = jersey.trim().replace(/^#/, '').slice(0, 8);

    if (!cleanName) {
      onToast('Please enter a player name.', 'error');
      return;
    }
    if (!cleanJersey) {
      onToast('Please enter a jersey number.', 'error');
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
      if (markAsImpact) {
        nextTeam.impactPlayerId = newPlayer.id;
      }

      await saveTeamUpdate(nextTeam.id, nextTeam);
      setJersey('');
      setPlayerName('');
      setMarkAsImpact(false);
      onToast(
        `Added #${cleanJersey} ${cleanName} to ${nextTeam.name}${
          markAsImpact ? ' as Impact Player ⚡' : ''
        }`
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

  const handleRemoveCustomPlayer = async (player) => {
    try {
      const nextTeam = structuredClone(team);
      nextTeam.players = nextTeam.players.filter((p) => p.id !== player.id);
      if (nextTeam.impactPlayerId === player.id) {
        nextTeam.impactPlayerId = '';
      }
      await saveTeamUpdate(nextTeam.id, nextTeam);
      onToast(`Removed #${player.jersey} ${player.name} from ${nextTeam.name}`);
    } catch (err) {
      onToast(`Failed to remove player: ${err.message}`, 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Team Selector Card */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-slate-900">
              <Users className="h-5 w-5 text-orange-500" />
              Squads &amp; Impact Players
            </h2>
            <p className="text-xs text-slate-500">
              Add new players to any squad &amp; designate each team&apos;s Impact Player live
            </p>
          </div>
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
                onClick={() => setSelectedTeamId(tId)}
                className={`flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition active:scale-95 ${
                  active
                    ? 'border-orange-400 bg-orange-50 text-slate-900 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-orange-200'
                }`}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-[11px] font-black text-white shadow-2xs"
                  style={{ backgroundColor: t.color || '#f97316' }}
                >
                  {t.shortName}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{t.name}</p>
                  <p className="text-[10px] text-slate-500">
                    Grp {t.group} • {t.players.length}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Add New Player Form */}
      <section className="glass-card-highlight rounded-2xl p-4 sm:p-5">
        <h3 className="font-display mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-700">
          <UserPlus className="h-4 w-4" />
          Add New Player to {team.name}
        </h3>

        <form onSubmit={handleAddPlayer} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <div className="sm:col-span-3">
              <label
                htmlFor="new-player-jersey"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
              >
                Jersey #
              </label>
              <input
                id="new-player-jersey"
                type="text"
                maxLength={8}
                value={jersey}
                onChange={(e) => setJersey(e.target.value)}
                placeholder="e.g. 13"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 font-display text-sm font-bold text-orange-600 placeholder-slate-400 outline-none focus:border-orange-500"
                required
              />
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="new-player-name"
                className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
              >
                Player Name
              </label>
              <input
                id="new-player-name"
                type="text"
                maxLength={40}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="e.g. RAHUL"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold uppercase text-slate-900 placeholder-slate-400 outline-none focus:border-orange-500"
                required
              />
            </div>

            <div className="flex items-end sm:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 transition hover:bg-orange-600 active:scale-95 disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
                <span>{saving ? 'Adding...' : 'Add Player'}</span>
              </button>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={markAsImpact}
              onChange={(e) => setMarkAsImpact(e.target.checked)}
              className="h-4 w-4 rounded accent-orange-500"
            />
            <Zap className="h-3.5 w-3.5 text-orange-500" />
            <span>Also select as {team.name}&apos;s Impact Player</span>
          </label>
        </form>
      </section>

      {/* Squad Roster & Impact Player Selector */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {team.name} Roster ({team.players.length} Players)
            </h3>
            <p className="text-xs text-slate-500">
              Tap <strong className="text-orange-600">Impact</strong> on any player to toggle them
              as Impact Player
            </p>
          </div>
          {team.impactPlayerId && (
            <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-50 px-3 py-1 text-[11px] font-bold text-orange-700">
              <Zap className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              Impact Active
            </span>
          )}
        </div>

        <div className="space-y-2">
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

                  {p.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomPlayer(p)}
                      className="flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white active:scale-95"
                      title={`Remove ${p.name}`}
                      aria-label={`Remove ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
