import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import './FAQ.css';

const faqs = [
  {
    question: "Is Focus Guard free?",
    answer: "Yes, the core features of Focus Guard are completely free. We also offer a premium version for advanced analytics and cross-device syncing."
  },
  {
    question: "Does it collect my browsing data?",
    answer: "No. Focus Guard works entirely locally on your device. We do not track, collect, or store your browsing history on our servers."
  },
  {
    question: "Can I bypass the block?",
    answer: "You can set up 'strict mode' which prevents bypassing, or 'flexible mode' which allows a 5-minute override in emergencies."
  },
  {
    question: "Which browsers are supported?",
    answer: "Currently, Focus Guard is available for Chrome, Edge, Brave, and other Chromium-based browsers. Firefox and Safari versions are coming soon."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="section">
      <div className="container faq-container">
        <h2 className="title-section text-center mb-16">Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`faq-item ${openIndex === index ? 'open' : ''}`}
              onClick={() => toggle(index)}
            >
              <div className="faq-question">
                <h3>{faq.question}</h3>
                {openIndex === index ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
