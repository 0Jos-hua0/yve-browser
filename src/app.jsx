import React, { useState, useEffect, useRef } from 'react';
import NewTabPage from './components/NewTabPage';

const { ipcRenderer } = window.require('electron');

const DownloadHistoryPage = ({ downloads }) => {
  return (
    <div className="internal-page w-full h-full overflow-y-auto font-sans" style={{ background: '#0a0a0f', color: '#fff' }}>
      <div className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-3xl font-bold mb-10 flex items-center" style={{ textShadow: '0 0 20px rgba(147,51,234,0.3)' }}>
          <svg className="w-8 h-8 mr-4" style={{ color: '#9333ea' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Download History
        </h1>
        <div className="space-y-4">
          {downloads.map(dl => {
            const isComplete = dl.state === 'completed';
            const isCancelled = dl.state === 'cancelled' || dl.state === 'interrupted';
            return (
              <div key={dl.id} className="flex items-center space-x-5 p-5 rounded-2xl border transition-all hover:bg-white/5" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(147,51,234,0.15)', backdropFilter: 'blur(10px)' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{
                  background: isComplete ? 'linear-gradient(135deg, rgba(147,51,234,0.3), rgba(249,115,22,0.3))' : isCancelled ? 'rgba(255,255,255,0.06)' : 'rgba(147,51,234,0.15)',
                  border: isComplete ? '1px solid rgba(249,115,22,0.3)' : '1px solid rgba(255,255,255,0.05)'
                }}>
                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" style={{ color: isComplete ? '#f97316' : isCancelled ? 'rgba(255,255,255,0.3)' : '#9333ea' }}><path d="M12 16l4-5h-3V4h-2v7H8l4 5zm9-1v6H3v-6H1v8h22v-8h-2z" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-base truncate">{dl.filename}</div>
                  <div className="text-sm text-white/40 truncate mt-1">{dl.url}</div>
                  <div className="text-xs text-white/30 mt-2 tracking-wide">{new Date(dl.timestamp + 'Z').toLocaleString()}</div>
                </div>
                <div className="text-right space-y-1 w-32 flex-shrink-0">
                  <div className="font-semibold text-sm capitalize" style={{ color: isComplete ? '#f97316' : isCancelled ? 'rgba(255,255,255,0.3)' : '#9333ea' }}>{dl.state}</div>
                  <div className="text-white/50 text-xs font-mono">{(dl.size / 1024 / 1024).toFixed(1)} MB</div>
                </div>
              </div>
            );
          })}
          {downloads.length === 0 && (
            <div className="text-center text-white/30 py-20 text-lg">No downloads yet</div>
          )}
        </div>
      </div>
    </div>
  );
};

const DownloadItem = ({ dl, onCancel, onOpenFolder }) => {
  const [hovered, setHovered] = useState(false);
  const isActive = dl.state === 'progressing' || dl.state === 'paused';
  const isComplete = dl.state === 'completed';
  const isCancelled = dl.state === 'cancelled' || dl.state === 'interrupted';
  const percent = dl.size > 0 ? Math.round((dl.received / dl.size) * 100) : 0;

  return (
    <div
      className="px-4 py-3 transition-all duration-200 group"
      style={{ background: hovered ? 'rgba(255,255,255,0.04)' : 'transparent' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center space-x-3">

        {/* File icon with gradient bg */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{
            background: isComplete
              ? 'linear-gradient(135deg, rgba(147,51,234,0.3), rgba(249,115,22,0.3))'
              : isCancelled
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(147,51,234,0.2)',
            border: isComplete
              ? '1px solid rgba(249,115,22,0.3)'
              : '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"
               style={{ color: isComplete ? '#f97316' : isCancelled ? 'rgba(255,255,255,0.3)' : '#9333ea' }}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 16l4-5h-3V4h-2v7H8l4 5zm9-1v6H3v-6" />
          </svg>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="text-white text-xs font-medium truncate">{dl.filename}</div>

          {/* Status line */}
          <div className="flex items-center justify-between mt-0.5">
            {isComplete && (
              <span style={{ color: '#f97316', fontSize: 10 }}>Completed</span>
            )}
            {isCancelled && (
              <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10 }}>Cancelled</span>
            )}
            {isActive && (
              <span style={{ color: '#9333ea', fontSize: 10 }}>
                {percent}% • {(dl.received / 1024 / 1024).toFixed(1)} / {(dl.size / 1024 / 1024).toFixed(1)} MB
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Progress bar — only when active */}
      {isActive && (
        <div className="mt-2 w-full rounded-full overflow-hidden" style={{ height: 3, background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${percent}%`,
              background: 'linear-gradient(90deg, #9333ea, #f97316)',
              boxShadow: '0 0 8px rgba(249,115,22,0.5)',
            }}
          />
        </div>
      )}

      {/* Hover actions */}
      <div
        className="flex space-x-3 mt-2 transition-all duration-200"
        style={{ opacity: hovered ? 1 : 0, height: hovered ? 'auto' : 0, overflow: 'hidden' }}
      >
        {isComplete && (
          <button
            onClick={() => onOpenFolder(dl.path)}
            className="text-xs transition-colors"
            style={{ color: 'rgba(147,51,234,0.8)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#9333ea'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(147,51,234,0.8)'}
          >
            Show in folder
          </button>
        )}
        {isActive && (
          <button
            onClick={() => onCancel(dl.id)}
            className="text-xs transition-colors"
            style={{ color: 'rgba(255,100,100,0.7)' }}
            onMouseEnter={e => e.currentTarget.style.color = '#ff6464'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,100,100,0.7)'}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

const DownloadPopup = ({ downloads, showDownloads, onCancel, onOpenFolder, onViewAll }) => (
  <div
    className={`absolute top-12 right-0 w-80 rounded-2xl overflow-hidden shadow-2xl z-50 origin-[90%_0%] transition-all duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${showDownloads ? 'scale-100 opacity-100 pointer-events-auto' : 'w-2 h-2 scale-0 opacity-0 pointer-events-none !rounded-full'}`}
    style={{
      background: 'rgba(15, 10, 30, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid rgba(147,51,234,0.3)',
      boxShadow: '0 0 0 1px rgba(249,115,22,0.1), 0 25px 50px rgba(0,0,0,0.5)',
    }}
  >
    {/* Header */}
    <div
      className="px-4 py-3 flex items-center justify-between"
      style={{
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        background: 'linear-gradient(135deg, rgba(147,51,234,0.2), rgba(249,115,22,0.1))',
      }}
    >
      <span className="text-white font-semibold text-sm tracking-wide">Downloads</span>
      <div
        className="w-2 h-2 rounded-full"
        style={{ background: 'linear-gradient(135deg, #9333ea, #f97316)' }}
      />
    </div>

    {/* Download items */}
    <div className="max-h-80 overflow-y-auto no-scrollbar divide-y divide-white/5">
      {downloads.slice(0, 5).map(dl => (
        <DownloadItem
          key={dl.id}
          dl={dl}
          onCancel={onCancel}
          onOpenFolder={onOpenFolder}
        />
      ))}
      {downloads.length === 0 && (
        <div className="py-10 text-center text-white/30 text-sm">
          No recent downloads
        </div>
      )}
    </div>

    {/* Footer */}
    {downloads.length > 0 && (
      <div
        onClick={onViewAll}
        className="px-4 py-2.5 text-center text-xs cursor-pointer transition-colors"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          color: 'rgba(249,115,22,0.8)',
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#f97316'}
        onMouseLeave={e => e.currentTarget.style.color = 'rgba(249,115,22,0.8)'}
      >
        View all downloads →
      </div>
    )}
  </div>
);

const SettingsPage = ({ settings, setSettings }) => {
  const [wpDataUrls, setWpDataUrls] = useState({});
  const currentWpIndex = settings?.wallpaperIndex || 1;
  const path = window.require?.('node:path');

  useEffect(() => {
    if (path && window.require) {
      const fs = window.require('fs');
      const newUrls = {};
      [1, 2, 3, 4, 5, 6].forEach(i => {
        try {
          const fullPath = path.resolve(`assets/bg/bg${i}.png`);
          if (fs.existsSync(fullPath)) {
            newUrls[i] = `data:image/png;base64,${fs.readFileSync(fullPath, 'base64')}`;
          }
        } catch (e) {}
      });
      setWpDataUrls(newUrls);
    }
  }, []);

  const saveSetting = (k, v) => { const n = {...settings, [k]: v}; setSettings(n); ipcRenderer.invoke('settings:set', n); };
  const askClear = async (type) => {
    if(window.confirm(`Clear all ${type}?`)) { await ipcRenderer.invoke(`db:clear${type}`); alert(`${type} cleared!`); }
  };
  return (
    <div className="internal-page w-full h-full overflow-y-auto font-sans" style={{ background: '#0a0a0f', color: '#fff' }}>
      <div className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-3xl font-bold mb-10 flex items-center" style={{ textShadow: '0 0 20px rgba(147,51,234,0.3)' }}>
          <svg className="w-8 h-8 mr-4" style={{ color: '#f97316' }} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          Browser Settings
        </h1>
        <div className="space-y-8">
          
          <div className="p-8 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(147,51,234,0.15)', backdropFilter: 'blur(10px)' }}>
            <h2 className="text-xl font-semibold mb-6 flex items-center" style={{ color: '#fff' }}>
              <span className="w-1.5 h-6 rounded-full mr-3" style={{ background: 'linear-gradient(135deg, #9333ea, #f97316)' }}></span>
              Appearance
            </h2>
            
            <label className="block text-sm font-medium mb-3 text-white/70">New Tab Wallpaper</label>
            <div className="flex space-x-4 mb-8">
              {[1, 2, 3, 4, 5, 6].map(i => {
                const thumb = wpDataUrls[i];
                return (
                  <div 
                    key={i} onClick={() => saveSetting('wallpaperIndex', i)}
                    className={`w-16 h-16 rounded-xl cursor-pointer bg-cover bg-center transition-all duration-300 border-2 ${currentWpIndex === i ? 'scale-110 shadow-xl' : 'border-transparent opacity-50 hover:opacity-100'}`}
                    style={{ 
                      backgroundImage: thumb ? `url(${thumb})` : 'none', 
                      backgroundColor: thumb ? 'transparent' : 'rgba(255,255,255,0.05)',
                      borderColor: currentWpIndex === i ? '#9333ea' : 'transparent',
                      boxShadow: currentWpIndex === i ? '0 0 15px rgba(147,51,234,0.4)' : 'none'
                    }}
                  />
                );
              })}
            </div>
            
            <label className="block text-xs font-semibold mb-3 text-white/40 uppercase tracking-widest">Customer Support</label>
            <button onClick={() => window.open('https://github.com/0Jos-hua0/yve-browser/issues', '_blank')} className="w-64 p-3 rounded-xl border text-sm font-medium transition-all group flex items-center justify-center space-x-3" style={{ background: 'rgba(147,51,234,0.1)', borderColor: 'rgba(147,51,234,0.3)', color: '#fff' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(147,51,234,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(147,51,234,0.1)'}>
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#f97316' }}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              <span>Get Help via GitHub</span>
            </button>
          </div>

          <div className="p-8 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(147,51,234,0.15)', backdropFilter: 'blur(10px)' }}>
             <h2 className="text-xl font-semibold mb-6 flex items-center" style={{ color: '#fff' }}>
              <span className="w-1.5 h-6 rounded-full mr-3" style={{ background: 'linear-gradient(135deg, #9333ea, #f97316)' }}></span>
              Search Engine
            </h2>
             <label className="block text-sm font-medium mb-3 text-white/70">Address bar search engine</label>
             <select value={settings.searchEngine || 'google'} onChange={e=>saveSetting('searchEngine', e.target.value)} className="w-64 p-3 rounded-xl border text-sm focus:outline-none appearance-none cursor-pointer" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
               <option value="google" className="bg-black text-white">Google</option>
               <option value="bing" className="bg-black text-white">Bing</option>
               <option value="duckduckgo" className="bg-black text-white">DuckDuckGo</option>
               <option value="brave" className="bg-black text-white">Brave</option>
             </select>
          </div>

          <div className="p-8 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(147,51,234,0.15)', backdropFilter: 'blur(10px)' }}>
             <h2 className="text-xl font-semibold mb-6 flex items-center" style={{ color: '#fff' }}>
              <span className="w-1.5 h-6 rounded-full mr-3" style={{ background: 'linear-gradient(135deg, #9333ea, #f97316)' }}></span>
              Startup & New Tab
            </h2>
             <label className="block text-sm font-medium mb-3 text-white/70">Homepage URL</label>
             <input type="text" value={settings.homepage || ''} onChange={e=>saveSetting('homepage', e.target.value)} className="w-full max-w-md p-3 mb-6 rounded-xl border text-sm focus:outline-none focus:border-purple-500 transition-colors" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
             
             <label className="block text-sm font-medium mb-3 text-white/70">New Tab Behavior</label>
             <select value={settings.newTabBehavior || 'blank'} onChange={e=>saveSetting('newTabBehavior', e.target.value)} className="w-64 p-3 rounded-xl border text-sm focus:outline-none appearance-none cursor-pointer mb-4" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }}>
               <option value="blank" className="bg-black text-white">Custom Dashboard</option>
               <option value="homepage" className="bg-black text-white">Homepage</option>
               <option value="custom" className="bg-black text-white">Custom URL</option>
             </select>
             {settings.newTabBehavior === 'custom' && <input type="text" value={settings.customNewTabUrl || ''} onChange={e=>saveSetting('customNewTabUrl', e.target.value)} className="w-full max-w-md p-3 rounded-xl border text-sm focus:outline-none focus:border-purple-500 transition-colors" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />}
          </div>

          <div className="p-8 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(249,115,22,0.3)', backdropFilter: 'blur(10px)' }}>
             <h2 className="text-xl font-semibold mb-6 flex items-center" style={{ color: '#fff' }}>
              <span className="w-1.5 h-6 rounded-full mr-3" style={{ background: '#f97316' }}></span>
              Privacy & Data
            </h2>
             <div className="flex gap-4">
               <button onClick={()=>askClear('History')} className="px-6 py-3 rounded-xl font-medium text-sm transition-all" style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', color: '#f97316' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(249,115,22,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(249,115,22,0.1)'}>Clear Browsing History</button>
               <button onClick={()=>askClear('Bookmarks')} className="px-6 py-3 rounded-xl font-medium text-sm transition-all" style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.3)', color: '#f97316' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(249,115,22,0.2)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(249,115,22,0.1)'}>Clear All Bookmarks</button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const HistoryPage = ({ onNavigate }) => {
  const [historyItems, setHistoryItems] = useState([]);

  useEffect(() => {
    ipcRenderer.invoke('db:getHistory').then(setHistoryItems);
  }, []);

  return (
    <div className="w-full h-full overflow-y-auto font-sans" style={{ background: '#0a0a0f', color: '#fff' }}>
      <div className="max-w-4xl mx-auto py-12 px-6">
        <h1 className="text-3xl font-bold mb-10 flex items-center" style={{ textShadow: '0 0 20px rgba(147,51,234,0.3)' }}>
          <svg className="w-8 h-8 mr-4" style={{ color: '#9333ea' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Browsing History
        </h1>
        <div className="rounded-2xl border overflow-hidden shadow-2xl" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(147,51,234,0.15)', backdropFilter: 'blur(10px)' }}>
          <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            {historyItems.map(item => {
               let dateStr = '';
               try {
                 const d = new Date(item.visited_at + 'Z');
                 dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
               } catch(e) {}
               let hostname = '';
               try { hostname = new URL(item.url).hostname; } catch(e) {}
               
               return (
                 <div key={item.id} className="flex items-center px-6 py-4 hover:bg-white/5 cursor-pointer transition-colors group" onClick={() => onNavigate(item.url)}>
                   <div className="w-36 text-xs text-white/40 tracking-wide font-mono group-hover:text-purple-300 transition-colors">{dateStr}</div>
                   {hostname ? (
                     <img src={`https://icons.duckduckgo.com/ip3/${hostname}.ico`} className="w-5 h-5 mx-4 opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all drop-shadow-md" alt="" onError={e => e.target.style.display='none'}/>
                   ) : (
                     <div className="w-5 h-5 mx-4 opacity-50 bg-white/20 rounded-sm"></div>
                   )}
                   <div className="flex-1 min-w-0 pr-4">
                     <div className="text-[15px] font-medium text-white/90 truncate group-hover:text-white transition-colors">{item.title || item.url}</div>
                     <div className="text-[13px] text-white/40 truncate mt-1 group-hover:text-purple-300/70 transition-colors">{item.url}</div>
                   </div>
                 </div>
               );
            })}
          </div>
          {historyItems.length === 0 && <div className="p-12 text-center text-white/30 text-lg">No browsing history found</div>}
        </div>
      </div>
    </div>
  );
};

const TabWebview = ({ tab, isActive, webviewRef, onTitleUpdate, onUrlUpdate, onLoadingUpdate, onFaviconUpdate, onNewWindow }) => {
  useEffect(() => {
    const wv = webviewRef.current;
    if (!wv) return;

    const handleStartLoading = () => onLoadingUpdate(tab.id, true);
    const handleStopLoading = () => onLoadingUpdate(tab.id, false);
    const handlePageTitleUpdated = (e) => onTitleUpdate(tab.id, e.title);
    
    // Save history exactly once per successful navigation in page or main frame
    const handleNavigate = (e) => {
      onUrlUpdate(tab.id, e.url);
      if (e.url && !e.url.includes('about:blank') && !e.url.includes('browser://')) {
        ipcRenderer.invoke('db:addHistory', e.url, tab.title || e.url).catch(console.error);
      }
    };
    
    const handleFailLoad = (e) => {
      onLoadingUpdate(tab.id, false);
      if (e.errorCode !== -3) { // Ignore ERR_ABORTED which happens on normal manual stops
        console.warn('Webview failed to load:', e.errorDescription, e.validatedURL);
      }
    };
    
    const handleFavicon = (e) => {
      if (e.favicons && e.favicons.length > 0) {
        onFaviconUpdate(tab.id, e.favicons[0]);
      }
    };

    const handleNewWindow = (e) => {
      e.preventDefault();
      onNewWindow(e.url);
    };

    wv.addEventListener('did-start-loading', handleStartLoading);
    wv.addEventListener('did-stop-loading', handleStopLoading);
    wv.addEventListener('page-title-updated', handlePageTitleUpdated);
    wv.addEventListener('did-navigate', handleNavigate);
    wv.addEventListener('did-navigate-in-page', handleNavigate);
    wv.addEventListener('did-fail-load', handleFailLoad);
    wv.addEventListener('page-favicon-updated', handleFavicon);
    wv.addEventListener('new-window', handleNewWindow);

    return () => {
      wv.removeEventListener('did-start-loading', handleStartLoading);
      wv.removeEventListener('did-stop-loading', handleStopLoading);
      wv.removeEventListener('page-title-updated', handlePageTitleUpdated);
      wv.removeEventListener('did-navigate', handleNavigate);
      wv.removeEventListener('did-navigate-in-page', handleNavigate);
      wv.removeEventListener('did-fail-load', handleFailLoad);
      wv.removeEventListener('page-favicon-updated', handleFavicon);
      wv.removeEventListener('new-window', handleNewWindow);
    };
  }, [tab.id, webviewRef, onTitleUpdate, onUrlUpdate, onLoadingUpdate, onFaviconUpdate, onNewWindow, tab.title]);

  return (
    <webview
      ref={webviewRef}
      src={tab.initialUrl || 'about:blank'}
      className={`w-full h-full ${isActive ? 'flex' : 'hidden'}`}
      allowpopups="true"
    />
  );
};

export default function App() {
  const [tabs, setTabs] = useState([{ id: 1, title: 'New Tab', url: '', initialUrl: 'about:blank', loading: false, favicon: null, zoomFactor: 1.0 }]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [addressInput, setAddressInput] = useState('');
  
  const [settings, setSettings] = useState({
    homepage: 'https://www.google.com',
    searchEngine: 'google',
    newTabBehavior: 'blank',
    customNewTabUrl: ''
  });
  const [newTabIcon, setNewTabIcon] = useState(null);

  useEffect(() => {
    const path = window.require?.('node:path');
    if (path && window.require) {
      const fs = window.require('fs');
      try {
         const iconPath = path.resolve('assets/logo/icon.png');
         if (fs.existsSync(iconPath)) {
           setNewTabIcon(`data:image/png;base64,${fs.readFileSync(iconPath, 'base64')}`);
         }
      } catch(e) {}
    }
  }, []);

  useEffect(() => {
    ipcRenderer.invoke('settings:get').then(setSettings);
  }, []);
  
  // UI Panels State
  const [showBrowserMenu, setShowBrowserMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showBookmarksSidebar, setShowBookmarksSidebar] = useState(false);
  const [showDownloads, setShowDownloads] = useState(false);
  
  // DB Data State
  const [historyItems, setHistoryItems] = useState([]);
  const [bookmarkItems, setBookmarkItems] = useState([]);
  const [isCurrentBookmarked, setIsCurrentBookmarked] = useState(false);
  const [downloads, setDownloads] = useState([]);

  const webviewRefs = useRef({});

  const handleZoom = (e, delta) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const wv = webviewRefs.current[activeTabId]?.current;
    if (wv && typeof wv.getZoomFactor === 'function') {
      let current = wv.getZoomFactor();
      if (delta === 0) current = 1.0;
      else current += delta;
      current = Math.max(0.25, Math.min(5.0, current));
      wv.setZoomFactor(current);
      updateTab(activeTabId, { zoomFactor: current });
    }
  };

  // Sync state when active tab changes
  useEffect(() => {
    const activeTab = tabs.find(t => t.id === activeTabId);
    if (activeTab) {
      setAddressInput(activeTab.url);
      checkIfBookmarked(activeTab.url);
    }
  }, [activeTabId]);

  // Handle global shortcuts overriding webviews / wheel zoom
  useEffect(() => {
    const handleShortcut = (e, action) => {
      switch (action) {
        case 'new-tab': handleNewTab(); break;
        case 'close-tab': handleCloseTab({ stopPropagation: () => {} }, activeTabId); break;
        case 'focus-address':
          const addr = document.getElementById('address-bar');
          if (addr) { addr.focus(); addr.select(); }
          break;
        case 'reload': getActiveWebview()?.reload?.(); break;
        case 'hard-reload': getActiveWebview()?.reloadIgnoringCache?.(); break;
        case 'next-tab':
          const nextIdx = tabs.findIndex(t => t.id === activeTabId) + 1;
          if (nextIdx < tabs.length) setActiveTabId(tabs[nextIdx].id);
          else if (tabs.length > 0) setActiveTabId(tabs[0].id);
          break;
        case 'prev-tab':
          const prevIdx = tabs.findIndex(t => t.id === activeTabId) - 1;
          if (prevIdx >= 0) setActiveTabId(tabs[prevIdx].id);
          else if (tabs.length > 0) setActiveTabId(tabs[tabs.length - 1].id);
          break;
        case 'go-back': getActiveWebview()?.goBack?.(); break;
        case 'go-forward': getActiveWebview()?.goForward?.(); break;
        case 'zoom-in': handleZoom(null, 0.1); break;
        case 'zoom-out': handleZoom(null, -0.1); break;
        case 'zoom-reset': handleZoom(null, 0); break;
        case 'dev-tools-webview': getActiveWebview()?.openDevTools(); break;
        default: break;
      }
    };

    ipcRenderer.on('shortcut', handleShortcut);
    
    // Ctrl + Scroll Wheel over UI specifically
    const handleWheel = (e) => {
      if (e.ctrlKey) {
        if (e.deltaY < 0) handleShortcut(null, 'zoom-in');
        else handleShortcut(null, 'zoom-out');
      }
    };
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      ipcRenderer.removeListener('shortcut', handleShortcut);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [activeTabId, tabs]);

  // Load bookmarks & downloads on mount
  useEffect(() => {
    if (showBookmarksSidebar) loadBookmarks();
  }, [showBookmarksSidebar]);

  useEffect(() => {
    ipcRenderer.invoke('downloads:get').then(setDownloads).catch(console.error);

    const handleProgress = (e, dl) => {
      setDownloads(prev => {
        const exists = prev.find(d => d.id === dl.id);
        if (exists) return prev.map(d => d.id === dl.id ? dl : d);
        return [dl, ...prev]; // Push to front
      });
    };

    ipcRenderer.on('download-progress', handleProgress);
    return () => ipcRenderer.removeListener('download-progress', handleProgress);
  }, []);

  const loadBookmarks = async () => {
    const bms = await ipcRenderer.invoke('db:getBookmarks');
    setBookmarkItems(bms);
  };

  const loadHistory = async () => {
    const hx = await ipcRenderer.invoke('db:getHistory');
    setHistoryItems(hx);
  };

  const toggleHistory = () => {
    if (!showHistory) loadHistory();
    setShowHistory(!showHistory);
    setShowDownloads(false);
    setShowBrowserMenu(false);
  };

  const openHistoryTab = () => {
    const hxTab = tabs.find(t => t.url === 'browser://history' || t.initialUrl === 'browser://history');
    if (hxTab) {
      setActiveTabId(hxTab.id);
    } else {
      handleNewTab('browser://history');
    }
    setShowHistory(false);
  };

  // Download History UI Integration
  const openDownloadHistoryTab = async () => {
    const existing = tabs.find(t => t.url === 'app://downloads');
    if (existing) {
      setActiveTabId(existing.id);
      setShowDownloads(false);
      return;
    }
    const newId = Date.now();
    const allDownloads = await ipcRenderer.invoke('downloads:get');
    setTabs(prev => [...prev, { 
      id: newId, title: 'Downloads', url: 'app://downloads', 
      initialUrl: 'about:blank', loading: false, favicon: null,
      zoomFactor: 1.0, isInternal: true, internalData: allDownloads
    }]);
    setActiveTabId(newId);
    setShowDownloads(false);
  };

  const toggleDownloads = () => {
    if (!showDownloads) {
      ipcRenderer.invoke('downloads:get').then(setDownloads).catch(console.error);
    }
    setShowDownloads(!showDownloads);
    setShowHistory(false);
    setShowBrowserMenu(false);
  };

  const toggleBookmarksSidebar = () => {
    setShowBookmarksSidebar(!showBookmarksSidebar);
    setShowBrowserMenu(false);
  };

  const checkIfBookmarked = async (url) => {
    if (!url || url.includes('browser://') || url.includes('app://')) return setIsCurrentBookmarked(false);
    const bookmarked = await ipcRenderer.invoke('db:isBookmarked', url);
    setIsCurrentBookmarked(bookmarked);
  };

  const toggleCurrentBookmark = async () => {
    const activeTab = tabs.find(t => t.id === activeTabId);
    if (!activeTab || !activeTab.url || activeTab.url === 'about:blank' || activeTab.url.includes('browser://') || activeTab.url.includes('app://')) return;

    if (isCurrentBookmarked) {
      await ipcRenderer.invoke('db:removeBookmark', activeTab.url);
      setIsCurrentBookmarked(false);
    } else {
      await ipcRenderer.invoke('db:addBookmark', activeTab.url, activeTab.title || activeTab.url);
      setIsCurrentBookmarked(true);
    }
    if (showBookmarksSidebar) loadBookmarks();
  };

  const handleOpenPath = (path) => {
    if (path) ipcRenderer.invoke('downloads:open-path', path);
  };

  const handleCancelDownload = (id) => {
    ipcRenderer.send('downloads:cancel', id);
  };

  const handleHideFromPopup = (e, id) => {
    e.stopPropagation();
    setDownloads(prev => prev.map(d => d.id === id ? { ...d, hiddenInPopup: true } : d));
  };

  // Tab Logic
  const updateTab = (id, updates) => setTabs(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  
  const handleNewTab = (url = '') => {
    const newId = Date.now();
    let title = 'New Tab';
    let targetUrl = url;
    
    if (!url) {
       if (settings.newTabBehavior === 'homepage') {
         targetUrl = settings.homepage || 'https://www.google.com';
         if (targetUrl.includes('app://newtab')) targetUrl = 'app://newtab';
       } else if (settings.newTabBehavior === 'custom') {
         targetUrl = settings.customNewTabUrl || 'about:blank';
         if (targetUrl.includes('app://newtab')) targetUrl = 'app://newtab';
       } else targetUrl = 'about:blank';
    }

    if (targetUrl === 'browser://history') title = 'History';
    else if (targetUrl === 'app://downloads') title = 'Downloads';
    else if (targetUrl === 'app://settings') title = 'Settings';
    
    setTabs(prev => [...prev, { id: newId, title, url: targetUrl, initialUrl: targetUrl || 'about:blank', loading: false, favicon: null, zoomFactor: 1.0 }]);
    setActiveTabId(newId);
  };

  const handleCloseTab = (e, id) => {
    e.stopPropagation();
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (newTabs.length === 0) {
        const newId = Date.now();
        setActiveTabId(newId);
        return [{ id: newId, title: 'New Tab', url: '', initialUrl: 'about:blank', loading: false, favicon: null, zoomFactor: 1.0 }];
      } else {
        if (activeTabId === id) setActiveTabId(newTabs[newTabs.length - 1].id);
        return newTabs;
      }
    });
    delete webviewRefs.current[id];
  };

  const loadUrlIntoActiveTab = (urlStr) => {
    let finalUrl = urlStr.trim();
    if (finalUrl === 'app://newtab/' || finalUrl.includes('(app://newtab)')) finalUrl = 'app://newtab';
    
    if (!finalUrl.includes('://') && finalUrl !== '' && !finalUrl.includes('browser://') && !finalUrl.includes('app://') && !finalUrl.startsWith('about:')) {
      if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
        finalUrl = `https://${finalUrl}`;
      } else {
        const query = encodeURIComponent(finalUrl);
        if (settings.searchEngine === 'bing') finalUrl = `https://www.bing.com/search?q=${query}`;
        else if (settings.searchEngine === 'duckduckgo') finalUrl = `https://duckduckgo.com/?q=${query}`;
        else if (settings.searchEngine === 'brave') finalUrl = `https://search.brave.com/search?q=${query}`;
        else finalUrl = `https://www.google.com/search?q=${query}`;
      }
    }
    
    // Allow custom tabs to act appropriately
    let newTitle = finalUrl;
    let isInternal = false;
    
    if (finalUrl === 'browser://history') newTitle = 'History';
    else if (finalUrl === 'app://downloads') { newTitle = 'Downloads'; isInternal = true; }
    else if (finalUrl === 'app://settings') newTitle = 'Settings';
    else if (finalUrl === 'app://newtab' || finalUrl === 'about:blank') newTitle = 'New Tab';
    
    if (!finalUrl.includes('browser://') && !finalUrl.includes('app://')) {
      const activeWv = webviewRefs.current[activeTabId]?.current;
      if (activeWv && activeWv.loadURL) {
        activeWv.loadURL(finalUrl).catch(() => {});
        updateTab(activeTabId, { url: finalUrl, title: newTitle, favicon: null, zoomFactor: 1.0, isInternal: false });
      } else {
        updateTab(activeTabId, { url: finalUrl, initialUrl: finalUrl, title: newTitle, favicon: null, zoomFactor: 1.0, isInternal: false });
      }
    } else if (isInternal) {
      // Re-initialize correct tab state if someone pastes app://downloads
      openDownloadHistoryTab();
      return;
    } else {
      updateTab(activeTabId, { url: finalUrl, title: newTitle, favicon: null, zoomFactor: 1.0, isInternal: false });
    }

    setAddressInput(finalUrl);
    setShowDownloads(false);
  };

  const handleAddressSubmit = (e) => {
    if (e.key === 'Enter') {
      loadUrlIntoActiveTab(addressInput);
      e.target.blur();
    }
  };

  // Nav callbacks
  const onTitleUpdate = (id, title) => updateTab(id, { title });
  const onUrlUpdate = (id, url) => {
    updateTab(id, { url });
    if (id === activeTabId) {
      setAddressInput(url);
      checkIfBookmarked(url);
    }
  };
  const onLoadingUpdate = (id, loading) => updateTab(id, { loading });
  const onFaviconUpdate = (id, favicon) => updateTab(id, { favicon });
  const onNewWindow = (url) => handleNewTab(url);

  // Actions
  const getActiveWebview = () => webviewRefs.current[activeTabId]?.current;
  const goBack = () => getActiveWebview()?.goBack?.();
  const goForward = () => getActiveWebview()?.goForward?.();
  const reload = () => getActiveWebview()?.reload?.();
  const stop = () => getActiveWebview()?.stop?.();

  const openSettingsTab = () => {
    const existing = tabs.find(t => t.url === 'app://settings');
    if (existing) {
      setActiveTabId(existing.id);
      setShowBrowserMenu(false);
      return;
    }
    handleNewTab('app://settings');
    setShowBrowserMenu(false);
  };

  return (
    <div className="dark h-screen w-screen overflow-hidden text-zinc-100 flex flex-col font-sans" style={{ background: '#0a0a0f' }}>
      
      {/* Title / Tab Bar */}
      <div 
        className="h-10 flex items-center px-2 select-none relative z-[100]" 
        style={{ WebkitAppRegion: 'drag', background: '#0d0d14', borderBottom: '1px solid rgba(147,51,234,0.15)' }}
      >
        <div className="flex-1 flex items-end h-full space-x-1 pt-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTabId === tab.id;

            return (
              <div 
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`group flex items-center h-full px-3 min-w-[120px] max-w-[240px] rounded-t-[10px] cursor-pointer text-sm font-medium transition-colors`}
                style={{
                  WebkitAppRegion: 'no-drag',
                  background: isActive ? 'rgba(147,51,234,0.2)' : 'transparent',
                  borderTop: isActive ? '2px solid #9333ea' : '2px solid transparent',
                  boxShadow: isActive ? '0 -4px 12px rgba(147,51,234,0.15)' : 'none',
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.45)'
                }}
              >
                <div className="w-4 h-4 mr-2 flex-shrink-0 flex items-center justify-center">
                  {tab.loading ? (
                    <svg className="animate-spin w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : tab.url === 'browser://history' || tab.initialUrl === 'browser://history' ? (
                    <svg className="w-3.5 h-3.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  ) : tab.url === 'app://downloads' || tab.initialUrl === 'app://downloads' ? (
                    <svg className="w-3.5 h-3.5 text-zinc-500" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
                  ) : tab.url === 'app://newtab' || tab.url === '' || tab.url === 'about:blank' || tab.initialUrl === 'app://newtab' || tab.initialUrl === 'about:blank' ? (
                    newTabIcon ? <img src={newTabIcon} className="w-4 h-4 opacity-90 drop-shadow-sm" alt="" /> :
                    <svg className="w-3.5 h-3.5 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  ) : tab.favicon ? (
                    <img src={tab.favicon} className="w-3.5 h-3.5" alt="" onError={e => e.target.style.display='none'} />
                  ) : (
                    <svg className="w-3.5 h-3.5 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  )}
                </div>
                <div className="flex-1 truncate leading-relaxed">{tab.title}</div>
                <button onClick={(e) => handleCloseTab(e, tab.id)} className="ml-2 w-5 h-5 flex items-center justify-center rounded-md opacity-0 group-hover:opacity-100 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-opacity">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            );
          })}
          <button onClick={() => handleNewTab()} style={{ WebkitAppRegion: 'no-drag' }} className="h-8 w-8 mb-0.5 ml-1 flex items-center justify-center rounded-md text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-300 dark:hover:bg-zinc-800 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="h-14 flex items-center px-4 space-x-4 relative z-50 shadow-md" style={{ background: '#111118', borderBottom: '1px solid rgba(147,51,234,0.2)' }}>
        <div className="flex flex-shrink-0 items-center space-x-2">
          <button onClick={goBack} className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <button onClick={goForward} className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
          {tabs.find(t => t.id === activeTabId)?.loading ? (
             <button onClick={stop} className="p-1.5 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
          ) : (
             <button onClick={reload} className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors">
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
             </button>
          )}
        </div>

        {/* Address */}
        <div className="flex-1 flex items-center min-w-0 relative">
          <input 
            id="address-bar"
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            onKeyDown={handleAddressSubmit}
            placeholder="Search typing a URL or query"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(147,51,234,0.25)',
              color: '#fff',
              borderRadius: 9999,
              padding: '6px 16px',
              outline: 'none',
              width: '100%',
              fontSize: 13,
              transition: 'all 0.2s ease-in-out'
            }}
            onFocus={e => {
              e.target.style.border = '1px solid rgba(147,51,234,0.6)';
              e.target.style.boxShadow = '0 0 0 3px rgba(147,51,234,0.15)';
            }}
            onBlur={e => {
              e.target.style.border = '1px solid rgba(147,51,234,0.25)';
              e.target.style.boxShadow = 'none';
            }}
          />
          {/* Bookmark Star Icon in Address Bar */}
          <button onClick={toggleCurrentBookmark} className="absolute right-2 p-1 rounded-full hover:bg-white/10 transition-colors">
            <svg className={`w-4 h-4 ${isCurrentBookmarked ? 'text-blue-500 fill-current' : 'text-zinc-400 dark:text-zinc-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
          </button>
        </div>

        <div className="flex flex-shrink-0 items-center space-x-0.5 pl-1 relative">
          
          {/* Downloads Dropdown Toggle */}
          <button onClick={toggleDownloads} className={`relative p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors ${showDownloads ? 'bg-zinc-100 dark:bg-zinc-800' : ''}`}>
             {downloads.some(d => d.state === 'progressing') && (
                <span className="absolute top-0 right-0 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                </span>
             )}
             <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
             </svg>
          </button>
          
          {/* Downloads Dropdown Panel */}
          <DownloadPopup 
            downloads={downloads.filter(d => !d.hiddenInPopup)} 
            showDownloads={showDownloads} 
            onCancel={handleCancelDownload} 
            onOpenFolder={handleOpenPath} 
            onViewAll={openDownloadHistoryTab} 
          />

          {/* Browser Menu Toggle */}
          <button onClick={() => { setShowBrowserMenu(!showBrowserMenu); setShowDownloads(false); setShowHistory(false); setShowBookmarksSidebar(false); }} className={`p-1.5 ml-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 transition-colors ${showBrowserMenu ? 'bg-zinc-100 dark:bg-zinc-800' : ''}`}>
            <svg className="w-[18px] h-[18px]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
            </svg>
          </button>

          {/* Browser Main Menu Dropdown */}
          <div className={`absolute top-12 right-0 w-64 rounded-2xl overflow-hidden shadow-2xl z-50 origin-[90%_0%] transition-all duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${showBrowserMenu ? 'scale-100 opacity-100 pointer-events-auto' : 'w-2 h-2 scale-0 opacity-0 pointer-events-none !rounded-full'}`}
               style={{
                 background: 'rgba(15, 10, 30, 0.85)',
                 backdropFilter: 'blur(20px)',
                 WebkitBackdropFilter: 'blur(20px)',
                 border: '1px solid rgba(147,51,234,0.3)',
                 boxShadow: '0 0 0 1px rgba(249,115,22,0.1), 0 25px 50px rgba(0,0,0,0.5)',
                 color: '#fff'
               }}>
              <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'linear-gradient(135deg, rgba(147,51,234,0.2), rgba(249,115,22,0.1))' }}>
                <span className="text-white font-semibold text-sm tracking-wide">Zoom Layer</span>
                <div className="flex items-center space-x-1 p-0.5 rounded-lg border" style={{ background: 'rgba(0,0,0,0.2)', borderColor: 'rgba(255,255,255,0.1)' }}>
                  <button onClick={(e) => handleZoom(e, -0.1)} className="w-[30px] h-6 flex items-center justify-center rounded-md hover:bg-white/10 font-bold text-white transition-colors">-</button>
                  <span className="w-10 h-6 flex items-center justify-center text-[11px] font-mono tracking-wider font-semibold opacity-90">
                    {Math.round((tabs.find(t=>t.id === activeTabId)?.zoomFactor || 1.0) * 100)}%
                  </span>
                  <button onClick={(e) => handleZoom(e, 0.1)} className="w-[30px] h-6 flex items-center justify-center rounded-md hover:bg-white/10 font-bold text-white transition-colors">+</button>
                </div>
              </div>
              <div className="py-2 flex flex-col space-y-0.5 px-2">
                <button onClick={() => { handleNewTab(); setShowBrowserMenu(false); }} className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center group">
                   <span className="group-hover:translate-x-1 tracking-tight transition-transform">New Tab Dashboard</span>
                </button>
                <div className="h-px mx-2 my-1" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <button onClick={() => { openHistoryTab(); setShowBrowserMenu(false); }} className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center space-x-3 group">
                   <svg className="w-4 h-4 opacity-50 group-hover:text-purple-400 group-hover:opacity-100 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> 
                   <span className="group-hover:translate-x-1 transition-transform">History Vault</span>
                </button>
                <button onClick={() => { openDownloadHistoryTab(); setShowBrowserMenu(false); }} className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center space-x-3 group">
                   <svg className="w-4 h-4 opacity-50 group-hover:text-purple-400 group-hover:opacity-100 transition-colors" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg> 
                   <span className="group-hover:translate-x-1 transition-transform">Downloads</span>
                </button>
                <button onClick={() => { toggleBookmarksSidebar(); setShowBrowserMenu(false); }} className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center space-x-3 group">
                   <svg className="w-4 h-4 opacity-50 group-hover:text-purple-400 group-hover:opacity-100 transition-colors" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg> 
                   <span className="group-hover:translate-x-1 transition-transform">Bookmarks Sidebar</span>
                </button>
                <button onClick={() => { openSettingsTab(); setShowBrowserMenu(false); }} className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-white/10 transition-colors flex items-center space-x-3 group">
                   <svg className="w-4 h-4 opacity-50 group-hover:text-orange-400 group-hover:opacity-100 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg> 
                   <span className="group-hover:translate-x-1 transition-transform" style={{ color: '#f97316' }}>Global Settings</span>
                </button>
              </div>
          </div>

        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Bookmarks Sidebar */}
        <div className={`transition-all duration-[500ms] ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col shadow-2xl z-20 overflow-hidden whitespace-nowrap ${showBookmarksSidebar ? 'w-[280px] opacity-100 translate-x-0' : 'w-0 opacity-0 -translate-x-12 pointer-events-none'}`}
             style={{
               background: 'rgba(15,10,30,0.85)',
               backdropFilter: 'blur(20px)',
               borderRight: showBookmarksSidebar ? '1px solid rgba(147,51,234,0.3)' : '1px solid transparent',
               color: '#fff'
             }}>
          <div className="px-6 py-5 flex justify-between items-center min-w-[280px]" style={{ background: 'linear-gradient(135deg, rgba(147,51,234,0.2), rgba(249,115,22,0.1))', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="font-semibold text-sm tracking-widest uppercase" style={{ color: '#fff' }}>Bookmarks</span>
            <button onClick={() => setShowBookmarksSidebar(false)} className="p-1.5 rounded-full hover:bg-white/10 transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto min-w-[280px] py-3 no-scrollbar space-y-1">
              {bookmarkItems.map((bm) => {
                let host = '';
                try { host = new URL(bm.url).hostname; } catch(e) {}
                return (
                  <div key={bm.id} onClick={() => loadUrlIntoActiveTab(bm.url)} className="flex items-center space-x-4 px-6 py-3 hover:bg-white/5 cursor-pointer transition-colors group">
                    {host ? (
                      <div className="w-6 h-6 rounded flex items-center justify-center border transition-all group-hover:scale-110" style={{ background: 'linear-gradient(135deg, rgba(147,51,234,0.2), rgba(249,115,22,0.1))', borderColor: 'rgba(147,51,234,0.3)' }}>
                        <img src={`https://icons.duckduckgo.com/ip3/${host}.ico`} className="w-3.5 h-3.5 drop-shadow-md" alt="" onError={e => e.target.style.display='none'}/>
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded bg-white/10" />
                    )}
                    <div className="text-[13.5px] font-medium truncate w-full text-white/90 group-hover:text-purple-300 transition-colors">{bm.title || bm.url}</div>
                  </div>
                );
              })}
              {bookmarkItems.length === 0 && <div className="p-8 text-center text-white/40 text-xs leading-relaxed uppercase tracking-widest font-semibold mt-10">No bookmarks saved</div>}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 relative">
          {tabs.length === 0 && (
             <div className="absolute inset-0 flex items-center justify-center text-zinc-400 text-sm">
               No Tabs Open
             </div>
          )}
          
          {tabs.map(tab => {
            if (tab.url === 'browser://history') {
              return (
                <div key={tab.id} className={`w-full h-full bg-white dark:bg-zinc-900 overflow-y-auto ${activeTabId === tab.id ? 'block' : 'hidden'}`}>
                  <HistoryPage onNavigate={(url) => loadUrlIntoActiveTab(url)} />
                </div>
              );
            }
            if (tab.url === 'app://settings') {
              return (
                <div key={tab.id} className={`w-full h-full bg-white dark:bg-zinc-900 overflow-y-auto ${activeTabId === tab.id ? 'block' : 'hidden'}`}>
                  <SettingsPage settings={settings} setSettings={setSettings} />
                </div>
              );
            }
            if (tab.url === 'app://newtab' || tab.url === '' || tab.url === 'about:blank') {
              return (
                <div key={tab.id} className={`w-full h-full bg-white dark:bg-zinc-900 overflow-y-auto overflow-x-hidden ${activeTabId === tab.id ? 'block' : 'hidden'}`}>
                  <NewTabPage settings={settings} setSettings={setSettings} loadUrlIntoActiveTab={loadUrlIntoActiveTab} onOpenBookmarks={() => setShowBookmarksSidebar(true)} />
                </div>
              );
            }
            if (tab.isInternal && tab.url === 'app://downloads') {
              return activeTabId === tab.id ? (
                <DownloadHistoryPage key={tab.id} downloads={tab.internalData} />
              ) : null;
            }

            if (!webviewRefs.current[tab.id]) {
              webviewRefs.current[tab.id] = React.createRef();
            }
            return (
              <TabWebview
                key={tab.id}
                tab={tab}
                isActive={activeTabId === tab.id}
                webviewRef={webviewRefs.current[tab.id]}
                onTitleUpdate={onTitleUpdate}
                onUrlUpdate={onUrlUpdate}
                onLoadingUpdate={onLoadingUpdate}
                onFaviconUpdate={onFaviconUpdate}
                onNewWindow={onNewWindow}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
