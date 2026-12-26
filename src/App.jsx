import React, { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { createInitialTournamentState } from './data/tournamentData';
import { subscribeTournament } from './services/tournamentReader';
import { isCommitteeAuthenticated, setCommitteeSession } from './utils/auth';
import Header from './components/Header';
import LandingScreen from './components/LandingScreen';
import CommitteeLoginModal from './components/CommitteeLoginModal';
import ViewerDashboard from './components/viewer/ViewerDashboard';

// Lazy-loaded so public viewers never even download Admin UI or Firebase write handlers
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));

function isAdminUrl(pathname, hash) {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase().replace(/\/+$/, '');
  return (
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanHash === '#admin' ||
    cleanHash.startsWith('#admin/') ||
    cleanHash === '#/admin' ||
    cleanHash.startsWith('#/admin/')
  );
}

function isViewerUrl(pathname, hash) {
  const cleanPath = String(pathname || '').toLowerCase().replace(/\/+$/, '');
  const cleanHash = String(hash || '').toLowerCase().replace(/\/+$/, '');
  return (
    cleanPath === '/viewer' ||
    cleanPath.startsWith('/viewer/') ||
    cleanPath === '/scores' ||
    cleanHash === '#viewer' ||
    cleanHash === '#/viewer'
  );
}

function resolveRouteFromUrl(isAuthenticated) {
  const { pathname, hash } = window.location;

  if (isAdminUrl(pathname, hash)) {
    if (isAuthenticated) {
      return 'admin';
    }
    // STRICT RBAC: Unauthenticated users attempting /admin or #admin are immediately redirected to public View Score
    window.history.replaceState(null, '', '/viewer');
    return 'viewer';
  }

  if (isViewerUrl(pathname, hash)) {
    return 'viewer';
  }

  return 'landing';
}

export default function App() {
  const [tournament, setTournament] = useState(() => createInitialTournamentState());
  const [syncStatus, setSyncStatus] = useState('demo');
  const [isAdminAuth, setIsAdminAuth] = useState(() => isCommitteeAuthenticated());
  const [mode, setMode] = useState(() => resolveRouteFromUrl(isCommitteeAuthenticated()));
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Real-time read-only subscription to Firebase /tournament (or localStorage Demo Mode)
  useEffect(() => {
    const unsubscribe = subscribeTournament({
      onData: (nextState) => setTournament(nextState),
      onStatusChange: (status) => setSyncStatus(status),
    });
    return unsubscribe;
  }, []);

  // Listen to browser navigation, hash changes, and verify session integrity periodically
  useEffect(() => {
    const enforceRoute = () => {
      const authed = isCommitteeAuthenticated();
      setIsAdminAuth(authed);
      setMode(resolveRouteFromUrl(authed));
    };

    window.addEventListener('popstate', enforceRoute);
    window.addEventListener('hashchange', enforceRoute);
    const interval = window.setInterval(() => {
      if (mode === 'admin' && !isCommitteeAuthenticated()) {
        setIsAdminAuth(false);
        window.history.replaceState(null, '', '/viewer');
        setMode('viewer');
      }
    }, 30_000);

    return () => {
      window.removeEventListener('popstate', enforceRoute);
      window.removeEventListener('hashchange', enforceRoute);
      window.clearInterval(interval);
    };
  }, [mode]);

  const navigateTo = useCallback((nextMode, urlPath) => {
    if (window.location.pathname !== urlPath || window.location.hash) {
      window.history.pushState(null, '', urlPath);
    }
    setMode(nextMode);
  }, []);

  const handleGoHome = () => {
    setShowLoginModal(false);
    navigateTo('landing', '/');
  };

  const handleSelectViewer = () => {
    setShowLoginModal(false);
    navigateTo('viewer', '/viewer');
  };

  const handleSelectCommittee = () => {
    if (isCommitteeAuthenticated()) {
      setIsAdminAuth(true);
      navigateTo('admin', '/admin');
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLoginSuccess = () => {
    setCommitteeSession(true);
    setIsAdminAuth(true);
    setShowLoginModal(false);
    navigateTo('admin', '/admin');
  };

  const handleLogout = () => {
    setCommitteeSession(false);
    setIsAdminAuth(false);
    navigateTo('viewer', '/viewer');
  };

  return (
    <div className="stadium-bg min-h-screen w-full overflow-x-hidden text-slate-100">
      <Header
        syncStatus={syncStatus}
        mode={mode}
        onGoHome={handleGoHome}
        onLogout={handleLogout}
      />

      {mode === 'landing' && (
        <LandingScreen
          tournament={tournament}
          isAdminAuthenticated={isAdminAuth}
          onSelectViewer={handleSelectViewer}
          onSelectCommittee={handleSelectCommittee}
        />
      )}

      {mode === 'viewer' && <ViewerDashboard tournament={tournament} />}

      {mode === 'admin' && isAdminAuth && (
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center text-sm font-semibold text-yellow-300">
              Loading Sports Committee Scorer...
            </div>
          }
        >
          <AdminDashboard tournament={tournament} />
        </Suspense>
      )}

      {showLoginModal && (
        <CommitteeLoginModal
          onSuccess={handleLoginSuccess}
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </div>
  );
}
