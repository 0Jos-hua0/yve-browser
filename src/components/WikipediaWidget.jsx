import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';

const { ipcRenderer } = window.require('electron');

const WikipediaWidget = ({ loadUrlIntoActiveTab }) => {
  const [article, setArticle] = useState(null);

  useEffect(() => {
    ipcRenderer.invoke('fetch:wikipedia').then(result => {
      if (result && result.ok) setArticle(result);
    });
  }, []);

  if (!article) return (
    <GlassCard title="Wikipedia">
      <div className="text-white/40 text-sm text-center py-4 animate-pulse">Loading article...</div>
    </GlassCard>
  );

  return (
    <GlassCard title="📖 Article of the Day">
      {article.thumbnail && (
        <img src={article.thumbnail} className="w-full h-24 object-cover rounded-lg mb-3 opacity-80" alt="" />
      )}
      <div className="text-white font-medium text-[13px] mb-1.5 leading-snug">{article.title}</div>
      <p
        style={{
          color: 'rgba(255,255,255,0.65)',
          fontSize: 12,
          lineHeight: '1.6',
          display: '-webkit-box',
          WebkitLineClamp: 4,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          marginBottom: 12,
        }}
      >
        {article.extract}
      </p>
      <button onClick={() => loadUrlIntoActiveTab(article.url)}
              className="text-blue-300 hover:text-blue-200 text-xs hover:underline mt-auto">
        Read full article →
      </button>
    </GlassCard>
  );
};

export default WikipediaWidget;
