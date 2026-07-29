import React, { useState, useEffect } from 'react';
import { Plus, Heart, Trash2, Quote, ShieldAlert, Edit2, Shuffle } from 'lucide-react';
import './QuoteManagement.css';
import { Storage } from '../storage/index.js';
import { quotesService } from '../services/quotesService.js';

const generateId = () => Math.random().toString(36).substr(2, 9);

export default function QuoteManagement({ onClose }) {
  const [quotes, setQuotes] = useState([]);
  const [activeQuote, setActiveQuote] = useState(null);

  useEffect(() => {
    quotesService.getQuotes().then(customQuotes => {
      setQuotes(customQuotes);
      if (customQuotes.length > 0) setActiveQuote(customQuotes[0]);
    });

    Storage.onChange((changes) => {
      if (changes.settings) {
        const newQuotes = changes.settings.newValue.customQuotes || [];
        setQuotes(newQuotes);
        if (newQuotes.length > 0 && !newQuotes.find(q => q.id === activeQuote?.id)) {
           setActiveQuote(newQuotes[0]);
        }
      }
    });
  }, []);

  const saveQuotes = async (newQuotes) => {
    await quotesService.updateQuotes(newQuotes);
  };

  const handleAddQuote = async () => {
    const text = window.prompt("Enter a new quote:");
    if (!text || !text.trim()) return;
    const author = window.prompt("Enter the author (optional):") || "Unknown";
    
    const newQuote = { id: generateId(), text: text.trim(), author: author.trim(), favorite: false };
    const newQuotes = [...quotes, newQuote];
    await saveQuotes(newQuotes);
    setActiveQuote(newQuote);
  };

  const handleEditQuote = async (e, q) => {
    e.stopPropagation();
    const text = window.prompt("Edit quote:", q.text);
    if (!text || !text.trim()) return;
    const author = window.prompt("Edit author:", q.author) || "Unknown";

    const newQuotes = quotes.map(item => item.id === q.id ? { ...item, text: text.trim(), author: author.trim() } : item);
    await saveQuotes(newQuotes);
    if (activeQuote?.id === q.id) setActiveQuote(newQuotes.find(item => item.id === q.id));
  };

  const handleDeleteQuote = async (e, q) => {
    e.stopPropagation();
    if (window.confirm("Delete this quote?")) {
      const newQuotes = quotes.filter(item => item.id !== q.id);
      await saveQuotes(newQuotes);
      if (activeQuote?.id === q.id) setActiveQuote(newQuotes.length > 0 ? newQuotes[0] : null);
    }
  };

  const handleToggleFavorite = async (e, q) => {
    e.stopPropagation();
    const newQuotes = quotes.map(item => item.id === q.id ? { ...item, favorite: !item.favorite } : item);
    await saveQuotes(newQuotes);
    if (activeQuote?.id === q.id) setActiveQuote(newQuotes.find(item => item.id === q.id));
  };

  const handleRandomize = () => {
    if (quotes.length === 0) return;
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setActiveQuote(quotes[randomIndex]);
  };

  return (
    <div className="quotes-layout animate-fade-in">
      <div className="quotes-container">
        
        <header className="quotes-header">
          <div>
            <h1>Inspiration</h1>
            <p>Curate the quotes that keep you on track.</p>
          </div>
          <button onClick={onClose} className="btn btn-secondary close-btn">Close Preview</button>
        </header>

        <div className="quotes-content">
          
          {/* Left Column: Quotes List */}
          <div className="quotes-list-section">
            <div className="quotes-toolbar">
              <h2>Your Quotes</h2>
              <button className="btn btn-primary add-quote-btn" onClick={handleAddQuote}>
                <Plus size={18} /> Add Custom Quote
              </button>
            </div>

            <div className="quotes-section">
              <h3 className="section-subtitle">Custom Quotes</h3>
              <div className="quotes-grid">
                {quotes.map((quote) => (
                  <div 
                    key={quote.id} 
                    className={`quote-card ${activeQuote?.id === quote.id ? 'active' : ''}`}
                    onClick={() => setActiveQuote(quote)}
                  >
                    <div className="quote-text">"{quote.text}"</div>
                    <div className="quote-footer">
                      <span className="quote-author">— {quote.author}</span>
                      <div className="quote-actions">
                        <button className={`icon-btn favorite ${quote.favorite ? 'active-heart' : ''}`} title="Favorite" onClick={(e) => handleToggleFavorite(e, quote)}>
                          <Heart size={16} fill={quote.favorite ? '#ef4444' : 'none'} color={quote.favorite ? '#ef4444' : 'currentColor'} />
                        </button>
                        <button className="icon-btn edit" title="Edit" onClick={(e) => handleEditQuote(e, quote)}>
                          <Edit2 size={16} />
                        </button>
                        <button className="icon-btn delete" title="Delete" onClick={(e) => handleDeleteQuote(e, quote)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {quotes.length === 0 && (
                  <div style={{color: '#94A3B8', fontStyle: 'italic', padding: '16px'}}>No custom quotes yet. Click "Add Custom Quote" to get started!</div>
                )}
              </div>
            </div>
            </div>

          {/* Right Column: Preview Panel */}
          <div className="quotes-preview-section">
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
              <h3 className="section-subtitle" style={{margin: 0}}>Blocking Screen Preview</h3>
              <button className="btn btn-secondary" style={{padding: '6px 12px', fontSize: '14px'}} onClick={handleRandomize}>
                <Shuffle size={14} /> Shuffle Preview
              </button>
            </div>
            
            <div className="preview-panel glass">
              <div className="preview-backdrop">
                <div className="preview-card">
                  <div className="preview-icon">
                    <ShieldAlert size={32} color="var(--color-primary)" />
                  </div>
                  <h2 className="preview-title">Time's Up.</h2>
                  
                  {activeQuote ? (
                    <div className="preview-quote-box">
                      <Quote className="quote-icon-bg" size={60} />
                      <p className="preview-quote-text">"{activeQuote.text}"</p>
                      <span className="preview-quote-author">— {activeQuote.author}</span>
                    </div>
                  ) : (
                    <div className="preview-quote-box">
                      <Quote className="quote-icon-bg" size={60} />
                      <p className="preview-quote-text">"Your attention is your most valuable asset. Spend it on what truly matters."</p>
                      <span className="preview-quote-author">— Focus Guard</span>
                    </div>
                  )}

                  <div className="preview-btn-mock">Return to Work</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
