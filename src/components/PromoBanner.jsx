import React from 'react';
import { Shield, Clock, ShieldAlert, Monitor, CheckCircle, BarChart2 } from 'lucide-react';
import './PromoBanner.css';

export default function PromoBanner({ onClose }) {
  return (
    <div className="promo-layout animate-fade-in">
      <div className="promo-container">
        
        <header className="promo-header-controls">
          <div>
            <h1>Promo Banner</h1>
            <p>1400 x 560px - Ready for Chrome Web Store.</p>
          </div>
          <button onClick={onClose} className="btn btn-secondary close-btn">Close Preview</button>
        </header>

        <div className="banner-wrapper">
          <div className="chrome-store-banner">
            
            {/* Left Content */}
            <div className="banner-content">
              <div className="banner-logo">
                <Shield size={36} color="white" />
                <span>Focus Guard</span>
              </div>
              <h1 className="banner-headline">Beat Distractions.</h1>
              <p className="banner-subtitle">
                Stay productive with intelligent website blocking.
              </p>
            </div>

            {/* Right Visuals */}
            <div className="banner-visuals">
              
              {/* Browser Illustration */}
              <div className="banner-browser">
                <div className="banner-browser-header">
                  <div className="banner-dots">
                    <span></span><span></span><span></span>
                  </div>
                </div>
                <div className="banner-browser-content">
                  <div className="banner-blocked-state">
                    <ShieldAlert size={48} color="#ef4444" />
                    <div className="banner-mock-text line-1"></div>
                    <div className="banner-mock-text line-2"></div>
                  </div>
                </div>
              </div>

              {/* Time Tracker UI */}
              <div className="banner-widget banner-tracker glass">
                <Clock size={24} color="#2563EB" />
                <div className="widget-info">
                  <span className="widget-value">2h 15m</span>
                  <span className="widget-label">Time Saved Today</span>
                </div>
              </div>

              {/* Focus Icon / Active Status */}
              <div className="banner-widget banner-status glass">
                <CheckCircle size={24} color="#22C55E" />
                <div className="widget-info">
                  <span className="widget-value">Focus Mode</span>
                  <span className="widget-label">Active</span>
                </div>
              </div>

            </div>

            {/* Decorative Elements */}
            <div className="banner-glow glow-1"></div>
            <div className="banner-glow glow-2"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
