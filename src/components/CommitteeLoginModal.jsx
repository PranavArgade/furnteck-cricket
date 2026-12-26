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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="committee-login-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl border border-orange-200 bg-white p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label="Close login modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-md shadow-orange-500/25">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 id="committee-login-title" className="font-display text-xl font-bold text-slate-900">
              Sports Committee Login
            </h2>
            <p className="text-xs text-slate-500">FURNTECK Official Scoring Access</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {lockout.locked ? (
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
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
              className="mb-1.5 block text-xs font-bold text-slate-700"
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
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20 disabled:opacity-50"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="committee-pass"
              className="mb-1.5 block text-xs font-bold text-slate-700"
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
                className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-12 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-500/20 disabled:opacity-50"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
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
              className="h-12 flex-1 rounded-xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700 transition hover:bg-slate-200 active:scale-[0.99]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={lockout.locked}
              className="h-12 flex-[1.5] rounded-xl bg-orange-500 text-sm font-extrabold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 active:scale-[0.99] disabled:opacity-45"
            >
              {lockout.locked ? `Locked (${lockout.remainingSec}s)` : 'Sign In to Scorer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
