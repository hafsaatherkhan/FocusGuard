import React from 'react';
import './WhyFocusGuard.css';

export default function WhyFocusGuard() {
  return (
    <section className="section bg-slate-50 why-section">
      <div className="container">
        <div className="why-content">
          <h2 className="title-section">Designed for calm. Built for focus.</h2>
          <p className="subtitle">
            Most productivity tools are noisy. They bombard you with notifications, guilt-trip you, and ultimately become another distraction.
          </p>
          <p className="subtitle">
            Focus Guard takes a different approach. We believe in quiet enforcement. No gamification, no guilt. Just a simple, beautiful tool that respects your time and helps you build better habits naturally.
          </p>
        </div>
      </div>
    </section>
  );
}
