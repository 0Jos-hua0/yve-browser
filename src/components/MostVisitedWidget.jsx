import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';

const { ipcRenderer } = window.require('electron');

const MostVisitedWidget = ({ loadUrlIntoActiveTab }) => {
  const [sites, setSites] = useState([]);

  useEffect(() => {
    ipcRenderer.invoke('db:getMostVisited').then(res => {
      // Guard against potential undefined returns
      if (res && Array.isArray(res)) setSites(res);
    });
  }, []);

  return (
    <GlassCard title="Most Visited">
      {sites.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {sites.map(site => (
            <div key={site.base_url} onClick={() => loadUrlIntoActiveTab(`https://${site.base_url}`)}
                 className="flex flex-col items-center space-y-1.5 cursor-pointer group p-1 z-10 hover:z-20">
              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 shadow-md
                              flex items-center justify-center
                              group-hover:scale-110 group-hover:bg-white/20 group-hover:border-white/30 transition-all duration-300">
                <img src={`https://icons.duckduckgo.com/ip3/${site.base_url}.ico`}
                     className="w-5 h-5 drop-shadow-md" alt="" onError={e => e.target.style.display='none'} />
              </div>
              <span
                style={{
                  color: 'rgba(255,255,255,0.65)',
                  fontSize: 11,
                  maxWidth: 72,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: 'block',
                  textAlign: 'center',
                }}
              >
                {site.title ? site.title.split('-')[0].trim() : site.domain_raw}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-white/40 text-xs text-center py-4">Not enough history...</div>
      )}
    </GlassCard>
  );
};

export default MostVisitedWidget;
