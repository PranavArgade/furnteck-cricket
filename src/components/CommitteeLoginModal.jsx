import React, { useEffect, useState } from 'react';
import { ShieldCheck, Lock, User, Eye, EyeOff, AlertCircle, X, Clock } from 'lucide-react';
import {
  clearLoginLockout,
  getLoginLockoutStatus,
  recordFailedLoginAttempt,
  validateCommitteeCredentials,
} from '../utils/auth';

export default function CommitteeLoginModal({ onSuccess, onClose }) {
  const [committeeId, setCommitteeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [lockout, setLockout] = useState(() => getLoginLockoutStatus());

  // Tick down lockout timer cleanly
  useEffect(() => {
    if (!lockout.locked) return undefined;
    const id = window.setInterval(() => {
      const next = getLoginLockoutStatus();
      setLockout(next);
      if (!next.locked) {
        setError('');
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [lockout.locked]);

  // Escape key closes modal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const currentLock = getLoginLockoutStatus();
    if (currentLock.locked) {
      setLockout(currentLock);
      setError(`Too many failed attempts. Please wait ${currentLock.remainingSec}s before retrying.`);
      return;
    }

    if (validateCommitteeCredentials(committeeId, password)) {
      clearLoginLockout();
      setError('');
      onSuccess();
    } else {
      const nextLock = recordFailedLoginAttempt();
      setLockout(nextLock);
      if (nextLock.locked) {
        setError(
          `Too many failed login attempts. Access temporarily locked for ${nextLock.remainingSec} seconds.`
        );
      } else {
        setError('Invalid Sports Committee ID or Password. Please verify your credentials.');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040a14]/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="committee-login-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card-highlight relative w-full max-w-md rounded-3xl p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Close login modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 ring-1 ring-red-400/40">
            <ShieldCheck className="h-6 w-6 text-red-400" />
          </div>
          <div>
            <h2 id="committee-login-title" className="font-display text-xl font-bold text-white">
              Sports Committee Login
            </h2>
            <p className="text-xs text-slate-400">FURNTECK Official Scoring Access</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/15 p-3 text-xs font-medium text-red-200">
              {lockout.locked ? (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              )}
              <span>
                {lockout.locked
                  ? `Too many failed attempts. Retry in ${lockout.remainingSec}s.`
                  : error}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="committee-id"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Committee ID
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="committee-id"
                type="text"
                autoComplete="username"
                disabled={lockout.locked}
                value={committeeId}
                onChange={(e) => {
                  setCommitteeId(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter Committee ID"
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 disabled:opacity-50"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="committee-pass"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="committee-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                disabled={lockout.locked}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter Password"
                className="h-12 w-full rounded-xl border border-white/15 bg-[#071120] pl-10 pr-12 text-sm text-white placeholder-slate-500 outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/20 disabled:opacity-50"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-12 flex-1 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 active:scale-[0.99]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={lockout.locked}
              className="h-12 flex-[1.5] rounded-xl bg-gradient-to-r from-yellow-400 to-amber-500 text-sm font-extrabold text-[#0a1628] shadow-lg shadow-yellow-500/20 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-45"
            >
              {lockout.locked ? `Locked (${lockout.remainingSec}s)` : 'Sign In to Scorer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
