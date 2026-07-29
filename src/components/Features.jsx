import React from 'react';
import { Shield, BarChart3, Settings, BellOff } from 'lucide-react';
import './Features.css';

const features = [
  {
    icon: <Shield size={24} />,
    title: 'Smart Auto-Blocking',
    description: 'Set daily limits for distracting sites. Focus Guard automatically steps in when your time is up.'
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Insightful Analytics',
    description: 'Track where your time goes with beautiful, easy-to-read charts that help you build better habits.'
  },
  {
    icon: <Settings size={24} />,
    title: 'Granular Control',
    description: 'Customize blocking rules per site, set specific focus hours, and manage exceptions effortlessly.'
  },
  {
    icon: <BellOff size={24} />,
    title: 'Distraction-Free Mode',
    description: 'One click to block all non-essential sites and notifications for deep, uninterrupted work sessions.'
  }
];

export default function Features() {
  return (
    <section className="section bg-slate-50">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="title-section">Everything you need to stay focused.</h2>
          <p className="subtitle">Powerful features designed to keep you in the flow state without being intrusive.</p>
        </div>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card glass">
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
