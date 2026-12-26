import { onValue, ref } from 'firebase/database';
import {
  database,
  isFirebaseConfigured,
  LOCAL_STORAGE_KEY,
  LOCAL_SYNC_EVENT,
  TOURNAMENT_DB_PATH,
} from '../firebase';
import { createInitialTournamentState, hydrateTournamentState } from '../data/tournamentData';

/**
 * STRICT READ-ONLY TOURNAMENT READER
 * Used by Public Viewer components and shared state observers.
 * Intentionally does NOT import or expose any Firebase write handlers (set, update, remove).
 */

function readLocalState() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createInitialTournamentState();
    return hydrateTournamentState(JSON.parse(raw));
  } catch {
    return createInitialTournamentState();
  }
}

export function subscribeTournament({ onData, onStatusChange }) {
  if (isFirebaseConfigured && database) {
    const tournamentRef = ref(database, TOURNAMENT_DB_PATH);
    const connectedRef = ref(database, '.info/connected');

    const unsubConn = onValue(connectedRef, (snap) => {
      const connected = Boolean(snap.val());
      onStatusChange?.(connected ? 'live' : 'connecting');
    });

    const unsubData = onValue(
      tournamentRef,
      (snapshot) => {
        const val = snapshot.val();
        onData(hydrateTournamentState(val));
      },
      (error) => {
        console.warn('[FURNTECK] Firebase read error, switching to local demo data:', error);
        onStatusChange?.('demo');
        onData(readLocalState());
      }
    );

    return () => {
      unsubConn();
      unsubData();
    };
  }

  // Automatic localStorage fallback (Demo Mode) with cross-tab + same-tab real-time sync
  onStatusChange?.('demo');
  onData(readLocalState());

  const handleStorage = (e) => {
    if (e.key === LOCAL_STORAGE_KEY) {
      onData(readLocalState());
    }
  };

  const handleLocalCustom = () => {
    onData(readLocalState());
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener(LOCAL_SYNC_EVENT, handleLocalCustom);

  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener(LOCAL_SYNC_EVENT, handleLocalCustom);
  };
}
