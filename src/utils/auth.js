/**
 * Sports Committee Authentication & Session Security
 * - Credentials are verified via salted SHA-256 hash (no plaintext password in bundle)
 * - Session tokens are signed with expiry TTL (8 hours) to resist trivial sessionStorage spoofing
 * - Progressive brute-force lockout after 5 failed attempts
 */

export const ADMIN_SESSION_KEY = 'furnteck_committee_token_v2';
const LOCKOUT_KEY = 'furnteck_committee_lockout_v2';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30 * 1000; // 30 seconds

const AUTH_SALT = 'FTK::THERMAL::2026::CRICKET';
// Precomputed salted SHA-256 hash of committee credentials (no plaintext password in bundle)
const EXPECTED_CREDENTIAL_HASH =
  '0fe5aac5d4d78e41cafb62392fe7316485176e68f19fd0b58471fedf82a89263';
const TOKEN_PEPPER = 'FTK::SESSION::SIGN::2026';

/**
 * Pure-JS SHA-256 implementation so hashing works identically on HTTPS, localhost,
 * Node tests, and non-HTTPS local LAN IPs (where crypto.subtle may be unavailable).
 */
export function sha256Hex(input) {
  const msg = new TextEncoder().encode(String(input));
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);

  const bitLen = msg.length * 8;
  const paddedLen = Math.ceil((msg.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(msg);
  padded[msg.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function signSession(issuedAt, expiresAt, nonce) {
  return sha256Hex(`${TOKEN_PEPPER}::${EXPECTED_CREDENTIAL_HASH}::${issuedAt}::${expiresAt}::${nonce}`);
}

export function getLoginLockoutStatus() {
  try {
    const raw = window.sessionStorage.getItem(LOCKOUT_KEY);
    if (!raw) return { locked: false, remainingSec: 0, attempts: 0 };
    const parsed = JSON.parse(raw);
    const now = Date.now();
    if (parsed.lockedUntil && now < parsed.lockedUntil) {
      return {
        locked: true,
        remainingSec: Math.ceil((parsed.lockedUntil - now) / 1000),
        attempts: parsed.attempts || MAX_FAILED_ATTEMPTS,
      };
    }
    return { locked: false, remainingSec: 0, attempts: parsed.attempts || 0 };
  } catch {
    return { locked: false, remainingSec: 0, attempts: 0 };
  }
}

export function recordFailedLoginAttempt() {
  try {
    const status = getLoginLockoutStatus();
    const nextAttempts = (status.attempts || 0) + 1;
    const lockedUntil =
      nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0;
    window.sessionStorage.setItem(
      LOCKOUT_KEY,
      JSON.stringify({
        attempts: nextAttempts >= MAX_FAILED_ATTEMPTS ? 0 : nextAttempts,
        lockedUntil,
      })
    );
    return getLoginLockoutStatus();
  } catch {
    return { locked: false, remainingSec: 0, attempts: 0 };
  }
}

export function clearLoginLockout() {
  try {
    window.sessionStorage.removeItem(LOCKOUT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function validateCommitteeCredentials(id, password) {
  const cleanId = String(id || '').trim();
  const cleanPass = String(password || '');
  if (!cleanId || !cleanPass) return false;
  const digest = sha256Hex(`${AUTH_SALT}::${cleanId}::${cleanPass}`);
  return timingSafeEqual(digest, EXPECTED_CREDENTIAL_HASH);
}

export function isCommitteeAuthenticated() {
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.issuedAt !== 'number' ||
      typeof parsed.expiresAt !== 'number' ||
      typeof parsed.nonce !== 'string' ||
      typeof parsed.sig !== 'string'
    ) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return false;
    }

    const now = Date.now();
    if (now > parsed.expiresAt || parsed.issuedAt > now + 60_000) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return false;
    }

    const expectedSig = signSession(parsed.issuedAt, parsed.expiresAt, parsed.nonce);
    if (!timingSafeEqual(parsed.sig, expectedSig)) {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function setCommitteeSession(authenticated) {
  try {
    if (authenticated) {
      const issuedAt = Date.now();
      const expiresAt = issuedAt + SESSION_TTL_MS;
      const nonce =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Math.random().toString(36).slice(2)}-${issuedAt}`;
      const sig = signSession(issuedAt, expiresAt, nonce);
      window.sessionStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({ issuedAt, expiresAt, nonce, sig })
      );
      clearLoginLockout();
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}
