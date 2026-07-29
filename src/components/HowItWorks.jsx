import React from 'react';
import './HowItWorks.css';

const steps = [
  {
    number: '01',
    title: 'Install & Setup',
    description: 'Add the extension to your browser in one click. No account required to start.'
  },
  {
    number: '02',
    title: 'Set Your Limits',
    description: 'Choose which sites distract you and set daily time limits for them.'
  },
  {
    number: '03',
    title: 'Work in Peace',
    description: 'Browse normally. We only intervene when you cross your self-imposed limits.'
  }
];

export default function HowItWorks() {
  return (
    <section className="section">
      <div className="container">
        <div className="how-it-works-wrapper">
          <div className="how-it-works-content">
            <h2 className="title-section">Simple by design.</h2>
            <p className="subtitle" style={{ margin: '0 0 2rem 0' }}>
              We built Focus Guard to be invisible until you need it. Setup takes less than a minute.
            </p>
            <div className="steps-list">
              {steps.map((step, index) => (
                <div key={index} className="step-item">
                  <div className="step-number">{step.number}</div>
                  <div className="step-text">
                    <h4>{step.title}</h4>
                    <p>{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="how-it-works-visual">
            <div className="visual-mockup glass">
              {/* Mockup representation */}
              <div className="mockup-header">Extension Settings</div>
              <div className="mockup-body">
                <div className="setting-row">
                  <span className="domain">twitter.com</span>
                  <span className="limit">15m / day</span>
                </div>
                <div className="setting-row">
                  <span className="domain">reddit.com</span>
                  <span className="limit">30m / day</span>
                </div>
                <div className="setting-row">
                  <span className="domain">youtube.com</span>
                  <span className="limit">45m / day</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
