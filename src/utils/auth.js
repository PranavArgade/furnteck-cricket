export const ADMIN_SESSION_KEY = 'furnteck_sports_committee_session_v1';

const COMMITTEE_ID = 'Furnteck';
const COMMITTEE_PASS = 'Furnteck@2026';

export function validateCommitteeCredentials(id, password) {
  return String(id || '').trim() === COMMITTEE_ID && String(password || '') === COMMITTEE_PASS;
}

export function isCommitteeAuthenticated() {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'authenticated';
  } catch {
    return false;
  }
}

export function setCommitteeSession(authenticated) {
  try {
    if (authenticated) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'authenticated');
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
