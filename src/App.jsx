import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import Hero from './components/Hero';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import WhyFocusGuard from './components/WhyFocusGuard';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import WebsiteManagement from './components/WebsiteManagement';
import QuoteManagement from './components/QuoteManagement';
import SettingsPage from './components/SettingsPage';
import AuthModal from './components/AuthModal';
import { authService } from './services/authService';

// --- Auth Context (simple prop drilling) ---
function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/" replace />;
  return children;
}

// --- App Shell for authenticated pages ---
function AppShell({ user, onLogout, children }) {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg, #0F172A)' }}>
      {/* Top app nav bar */}
      <nav style={{
        padding: '12px 32px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(15,23,42,0.9)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'white', textDecoration: 'none', letterSpacing: '-0.5px' }}>
          ⚡ Focus Guard
        </Link>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/quotes">Quotes</NavLink>
          <NavLink to="/websites">Websites</NavLink>
          <NavLink to="/settings">Settings</NavLink>
          <button
            onClick={onLogout}
            style={{ marginLeft: '12px', padding: '8px 18px', borderRadius: '999px', background: '#ef4444', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 500, fontSize: '0.875rem' }}
          >
            Logout ({user?.email?.split('@')[0]})
          </button>
        </div>
      </nav>
      {children}
    </div>
  );
}

function NavLink({ to, children }) {
  return (
    <Link to={to} style={{
      padding: '8px 16px',
      borderRadius: '8px',
      color: '#94A3B8',
      textDecoration: 'none',
      fontSize: '0.875rem',
      fontWeight: 500,
      transition: 'all 0.15s'
    }}
    onMouseEnter={e => { e.target.style.color = 'white'; e.target.style.background = 'rgba(255,255,255,0.06)'; }}
    onMouseLeave={e => { e.target.style.color = '#94A3B8'; e.target.style.background = 'transparent'; }}
    >
      {children}
    </Link>
  );
}

// --- Landing Page ---
function LandingPage({ user, onOpenAuth, onLogout }) {
  const navigate = useNavigate();
  return (
    <div className="app">
      <nav style={{ padding: '24px 0', position: 'absolute', top: 0, width: '100%', zIndex: 100 }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.5px' }}>
            ⚡ Focus Guard
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {user ? (
              <>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/dashboard')}
                  style={{ padding: '8px 20px', fontSize: '0.875rem' }}
                >
                  Open Dashboard →
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={onLogout}
                  style={{ padding: '8px 16px', fontSize: '0.875rem' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-secondary" onClick={onOpenAuth} style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
                  Sign In
                </button>
                <button className="btn btn-primary" onClick={onOpenAuth} style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
                  Get Started Free
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <WhyFocusGuard />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}

// --- Root App ---
function AppContent() {
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    authService.checkSession().then(userData => {
      if (userData) setUser(userData);
      setAuthLoading(false);
    });
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    navigate('/');
  };

  const handleAuthSuccess = async () => {
    setShowAuthModal(false);
    const userData = await authService.checkSession();
    if (userData) {
      setUser(userData);
      navigate('/dashboard');
    }
  };

  if (authLoading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0F172A', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
        Loading...
      </div>
    );
  }

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <LandingPage
              user={user}
              onOpenAuth={() => setShowAuthModal(true)}
              onLogout={handleLogout}
            />
          }
        />

        {/* Protected routes — wrapped in AppShell */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <AppShell user={user} onLogout={handleLogout}>
                <Dashboard onClose={() => navigate('/')} embedded />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/quotes"
          element={
            <ProtectedRoute user={user}>
              <AppShell user={user} onLogout={handleLogout}>
                <QuoteManagement onClose={() => navigate('/')} embedded />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/websites"
          element={
            <ProtectedRoute user={user}>
              <AppShell user={user} onLogout={handleLogout}>
                <WebsiteManagement onClose={() => navigate('/')} embedded />
              </AppShell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute user={user}>
              <AppShell user={user} onLogout={handleLogout}>
                <SettingsPage onClose={() => navigate('/')} embedded />
              </AppShell>
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
