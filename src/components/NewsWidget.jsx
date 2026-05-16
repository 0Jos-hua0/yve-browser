import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';

const { ipcRenderer } = window.require('electron');

const NewsWidget = ({ loadUrlIntoActiveTab }) => {
  const [headlines, setHeadlines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNews = async () => {
      // Get feed URL from settings, fallback to BBC
      const settings = await ipcRenderer.invoke('settings:get');
      const feedUrl = settings?.newsFeed || 'http://feeds.bbci.co.uk/news/rss.xml';
      const result = await ipcRenderer.invoke('fetch:rss', feedUrl);
      if (result.ok) setHeadlines(result.items);
      setLoading(false);
    };
    loadNews();
  }, []);

  return (
    <GlassCard title="News">
      {loading ? (
        <div className="text-white/40 text-sm text-center py-4 animate-pulse">Fetching Headlines...</div>
      ) : headlines.length > 0 ? (
        <div className="space-y-2">
          {headlines.map((item, i) => (
            <div
              key={i}
              onClick={() => loadUrlIntoActiveTab(item.link)}
              className="cursor-pointer py-2 transition-colors"
              style={{
                color: 'rgba(255,255,255,0.8)',
                fontSize: 13,
                lineHeight: '1.5',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.8)'}
            >
              {item.title}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-white/40 text-sm text-center py-4">Failed to load news source</div>
      )}
    </GlassCard>
  );
};

export default NewsWidget;
