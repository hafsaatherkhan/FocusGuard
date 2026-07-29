import React from 'react';
import { ArrowLeft, Clock, ShieldAlert } from 'lucide-react';
import './BlockScreen.css';

export default function BlockScreen({ onClose }) {
  return (
    <div className="block-overlay">
      {/* Fake blurred background simulating a website */}
      <div className="fake-website">
        <header></header>
        <div className="fake-content">
          <div className="fake-sidebar"></div>
          <div className="fake-feed">
            <div className="fake-post"></div>
            <div className="fake-post"></div>
            <div className="fake-post"></div>
          </div>
        </div>
      </div>

      <div className="block-backdrop">
        <button onClick={onClose} className="close-preview-btn">
          Close Preview
        </button>

        <div className="block-card glass animate-fade-in">
          <div className="block-icon">
            <ShieldAlert size={48} color="var(--color-primary)" />
          </div>
          
          <h1 className="block-title">Time's Up.</h1>
          <p className="block-subtitle">
            You've reached today's limit for <strong>Instagram</strong>.
          </p>

          <div className="block-quote">
            "Your attention is your most valuable asset. Spend it on what truly matters."
          </div>

          <div className="block-stats">
            <div className="stat-item">
              <span className="stat-label">Today's Usage</span>
              <span className="stat-value text-accent">45 min</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-label">Remaining Productive Time</span>
              <span className="stat-value text-primary">6 hrs</span>
            </div>
          </div>

          <div className="block-actions">
            <button className="btn btn-primary block-btn-primary">
              <ArrowLeft size={20} /> Return to Work
            </button>
            <button className="btn btn-secondary block-btn-secondary">
              <Clock size={20} /> Allow 5 More Minutes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
