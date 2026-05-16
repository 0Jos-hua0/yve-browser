import React, { useState, useEffect } from 'react';

import GlassCard from './GlassCard';

const QuoteWidget = () => {
  const [quote, setQuote] = useState({ content: "The best way to predict the future is to invent it.", author: "Alan Kay" });
  const [loading, setLoading] = useState(false);

  const fetchQuote = async () => {
    setLoading(true);
    try {
      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('fetch:quote');
      if (result.ok) {
        setQuote({ content: result.data[0].q, author: result.data[0].a });
      } else throw new Error();
    } catch(e) {
      setQuote({ content: "The only way to do great work is to love what you do.", author: "Steve Jobs" });
    }
    setLoading(false);
  };

  useEffect(() => { fetchQuote(); }, []);

  return (
    <GlassCard title="Quote of the Day">
      <div className="relative flex flex-col justify-center h-full">
        <button onClick={fetchQuote} className="absolute -top-6 right-0 opacity-50 hover:opacity-100 transition-opacity" disabled={loading}>
          <svg className={`w-3.5 h-3.5 text-white drop-shadow ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        </button>
        <blockquote
          style={{
            color: 'rgba(255,255,255,0.85)',
            fontSize: 13,
            fontStyle: 'italic',
            lineHeight: '1.7',
            display: '-webkit-box',
            WebkitLineClamp: 5,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            marginBottom: 8,
          }}
        >
          "{quote.content}"
        </blockquote>
        <div className="text-[10px] opacity-70 mt-2 font-semibold tracking-wider uppercase">— {quote.author}</div>
      </div>
    </GlassCard>
  );
};

export default QuoteWidget;
