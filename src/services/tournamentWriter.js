import { ref, set, update } from 'firebase/database';
import {
  database,
  isFirebaseConfigured,
  LOCAL_STORAGE_KEY,
  LOCAL_SYNC_EVENT,
  TOURNAMENT_DB_PATH,
} from '../firebase';
import {
  createInitialTournamentState,
  hydrateTournamentState,
  MATCH_ORDER,
  TEAM_ORDER,
} from '../data/tournamentData';
import { isCommitteeAuthenticated } from '../utils/auth';

/**
 * SPORTS COMMITTEE ADMIN WRITE SERVICE
 * Must ONLY be imported by authenticated Admin / Sports Committee components.
 * Defense-in-depth: every write verifies a valid signed committee session token before mutating data.
 */

function assertCommitteeAuthorized() {
  if (!isCommitteeAuthenticated()) {
    throw new Error('Unauthorized: Sports Committee login required.');
  }
}

function writeLocal(nextState) {
  const payload = {
    ...nextState,
    lastUpdated: Date.now(),
  };
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(LOCAL_SYNC_EVENT));
  } catch (err) {
    console.error('[FURNTECK] Failed to save to localStorage:', err);
  }
  return payload;
}

function readLocalRaw() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialTournamentState();
    return hydrateTournamentState(JSON.parse(raw));
  } catch {
    return createInitialTournamentState();
  }
}

export async function saveFullTournamentState(nextState) {
  assertCommitteeAuthorized();
  const payload = {
    ...hydrateTournamentState(nextState),
    lastUpdated: Date.now(),
  };

  if (isFirebaseConfigured && database) {
    await set(ref(database, TOURNAMENT_DB_PATH), payload);
    return payload;
  }

  return writeLocal(payload);
}

export async function saveMatchUpdate(matchId, updatedMatch) {
  assertCommitteeAuthorized();
  if (!MATCH_ORDER.includes(matchId)) {
    throw new Error(`Invalid match ID: ${matchId}`);
  }

  const now = Date.now();
  if (isFirebaseConfigured && database) {
    await update(ref(database, TOURNAMENT_DB_PATH), {
      [`matches/${matchId}`]: updatedMatch,
      lastUpdated: now,
    });
    return;
  }

  const current = readLocalRaw();
  current.matches[matchId] = updatedMatch;
  writeLocal(current);
}

export async function saveLiveMatchId(liveMatchId) {
  assertCommitteeAuthorized();
  if (!MATCH_ORDER.includes(liveMatchId)) {
    throw new Error(`Invalid live match ID: ${liveMatchId}`);
  }

  const now = Date.now();
  if (isFirebaseConfigured && database) {
    await update(ref(database, TOURNAMENT_DB_PATH), {
      liveMatchId,
      lastUpdated: now,
    });
    return;
  }

  const current = readLocalRaw();
  current.liveMatchId = liveMatchId;
  writeLocal(current);
}

export async function saveAwardsUpdate(awards) {
  assertCommitteeAuthorized();
  const now = Date.now();
  if (isFirebaseConfigured && database) {
    await update(ref(database, TOURNAMENT_DB_PATH), {
      awards,
      lastUpdated: now,
    });
    return;
  }

  const current = readLocalRaw();
  current.awards = awards;
  writeLocal(current);
}

export async function saveMatchesBatch(matchesPatch) {
  assertCommitteeAuthorized();
  const now = Date.now();
  const safeEntries = Object.entries(matchesPatch).filter(([mId]) => MATCH_ORDER.includes(mId));

  if (isFirebaseConfigured && database) {
    const updates = { lastUpdated: now };
    for (const [mId, mVal] of safeEntries) {
      updates[`matches/${mId}`] = mVal;
    }
    await update(ref(database, TOURNAMENT_DB_PATH), updates);
    return;
  }

  const current = readLocalRaw();
  for (const [mId, mVal] of safeEntries) {
    current.matches[mId] = mVal;
  }
  writeLocal(current);
}

export async function saveTeamUpdate(teamId, updatedTeam) {
  assertCommitteeAuthorized();
  if (!TEAM_ORDER.includes(teamId)) {
    throw new Error(`Invalid team ID: ${teamId}`);
  }

  const now = Date.now();
  if (isFirebaseConfigured && database) {
    await update(ref(database, TOURNAMENT_DB_PATH), {
      [`teams/${teamId}`]: updatedTeam,
      lastUpdated: now,
    });
    return;
  }

  const current = readLocalRaw();
  current.teams[teamId] = updatedTeam;
  writeLocal(current);
}

export async function resetTournamentData() {
  assertCommitteeAuthorized();
  const fresh = createInitialTournamentState();
  return saveFullTournamentState(fresh);
}
