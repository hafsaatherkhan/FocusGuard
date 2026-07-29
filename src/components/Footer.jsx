import React from 'react';

export default function Footer() {
  return (
    <footer style={{ padding: '4rem 0 2rem', borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Focus Guard</h3>
          <p style={{ color: 'var(--color-text-secondary)' }}>Take back your time.</p>
        </div>
        <div style={{ display: 'flex', gap: '2rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          <a href="#" style={{ transition: 'color 0.2s' }}>Privacy</a>
          <a href="#" style={{ transition: 'color 0.2s' }}>Terms</a>
          <a href="#" style={{ transition: 'color 0.2s' }}>Contact</a>
        </div>
      </div>
      <div className="container" style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
        &copy; {new Date().getFullYear()} Focus Guard. All rights reserved.
      </div>
    </footer>
  );
}
