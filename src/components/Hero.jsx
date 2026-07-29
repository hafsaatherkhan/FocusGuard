import React from 'react';
import { ArrowRight, Play, CheckCircle, Clock } from 'lucide-react';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="container">
        <header className="hero-header animate-fade-in">
          <div className="badge">
            <span className="badge-dot"></span>
            Focus Guard v2.0 is live
          </div>
          <h1 className="title-large">Take Back Your Time.</h1>
          <p className="subtitle">
            Focus Guard helps you beat distractions by automatically blocking websites after your daily limit while keeping you motivated.
          </p>
          <div className="hero-ctas">
            <a href="/focus-guard-extension.zip" download className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Install Extension <ArrowRight size={20} />
            </a>
            <button className="btn btn-secondary">
              <Play size={20} /> View Demo
            </button>
          </div>
        </header>

        <div className="hero-visuals animate-fade-in delay-200">
          <div className="browser-mockup glass">
            <div className="browser-header">
              <div className="traffic-lights">
                <span></span><span></span><span></span>
              </div>
              <div className="address-bar">
                <span className="lock-icon">🔒</span>
                youtube.com
              </div>
            </div>
            <div className="browser-content">
              <div className="blocked-screen">
                <div className="blocked-icon">🛡️</div>
                <h2>Website Blocked</h2>
                <p>You've reached your 30-minute daily limit for this site.</p>
                <div className="quote-preview">
                  "The key is not to prioritize what's on your schedule, but to schedule your priorities."
                  <span>— Stephen Covey</span>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-card stats-card glass animate-fade-in delay-300">
            <div className="card-icon"><Clock size={24} color="var(--color-primary)" /></div>
            <div className="card-content">
              <h4>2h 15m</h4>
              <p>Time Saved Today</p>
            </div>
          </div>

          <div className="floating-card active-card glass animate-fade-in delay-300">
            <div className="card-icon"><CheckCircle size={24} color="var(--color-accent)" /></div>
            <div className="card-content">
              <h4>Focus Mode Active</h4>
              <p>3 distracting sites blocked</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
