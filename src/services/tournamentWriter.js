import { ref, set, update } from 'firebase/database';
import {
  database,
  isFirebaseConfigured,
  LOCAL_STORAGE_KEY,
  LOCAL_SYNC_EVENT,
  TOURNAMENT_DB_PATH,
} from '../firebase';
import { createInitialTournamentState, hydrateTournamentState } from '../data/tournamentData';

/**
 * SPORTS COMMITTEE ADMIN WRITE SERVICE
 * Must ONLY be imported by authenticated Admin / Sports Committee components.
 * Public Viewer components never import this module.
 */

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
  const payload = {
    ...nextState,
    lastUpdated: Date.now(),
  };

  if (isFirebaseConfigured && database) {
    await set(ref(database, TOURNAMENT_DB_PATH), payload);
    return payload;
  }

  return writeLocal(payload);
}

export async function saveMatchUpdate(matchId, updatedMatch) {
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
  const now = Date.now();
  if (isFirebaseConfigured && database) {
    const updates = { lastUpdated: now };
    for (const [mId, mVal] of Object.entries(matchesPatch)) {
      updates[`matches/${mId}`] = mVal;
    }
    await update(ref(database, TOURNAMENT_DB_PATH), updates);
    return;
  }

  const current = readLocalRaw();
  for (const [mId, mVal] of Object.entries(matchesPatch)) {
    current.matches[mId] = mVal;
  }
  writeLocal(current);
}

export async function resetTournamentData() {
  const fresh = createInitialTournamentState();
  return saveFullTournamentState(fresh);
}
