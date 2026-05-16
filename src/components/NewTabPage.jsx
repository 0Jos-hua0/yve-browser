import React, { useState, useEffect } from 'react';
import Clock from './Clock';
import WeatherWidget from './WeatherWidget';
import NewsWidget from './NewsWidget';
import MostVisitedWidget from './MostVisitedWidget';
import NotesWidget from './NotesWidget';
import QuoteWidget from './QuoteWidget';
import StatsWidget from './StatsWidget';
import WikipediaWidget from './WikipediaWidget';

const { ipcRenderer } = window.require('electron');
const path = window.require?.('node:path');

const NewTabPage = ({ settings, setSettings, loadUrlIntoActiveTab, onOpenBookmarks }) => {
  const [bookmarks, setBookmarks] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [wpDataUrls, setWpDataUrls] = useState({});
  const [logos, setLogos] = useState({});
  const [useSecondaryLogo, setUseSecondaryLogo] = useState(false);

  useEffect(() => {
    ipcRenderer.invoke('db:getBookmarks').then(bms => {
      setBookmarks(bms.slice(0, 8));
    });
  }, []);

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

      try {
        const pLogo = path.resolve('assets/logo/logo(p).png');
        const oLogo = path.resolve('assets/logo/logo(o).png');
        const obj = {};
        if (fs.existsSync(pLogo)) obj.p = `data:image/png;base64,${fs.readFileSync(pLogo, 'base64')}`;
        if (fs.existsSync(oLogo)) obj.o = `data:image/png;base64,${fs.readFileSync(oLogo, 'base64')}`;
        setLogos(obj);
      } catch (e) {}
    }
  }, []);

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && searchInput.trim()) {
      loadUrlIntoActiveTab(searchInput);
      setSearchInput('');
    }
  };

  const currentWpIndex = settings?.wallpaperIndex || 1;

  return (
    <div
      className="relative w-full h-full overflow-y-auto"
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      {/* ── Wallpaper (fixed behind everything) ── */}
      <div
        className="fixed inset-0 bg-cover bg-center -z-10"
        style={{
          backgroundImage: wpDataUrls[currentWpIndex]
            ? `url(${wpDataUrls[currentWpIndex]})`
            : 'linear-gradient(135deg, #1a0a2e 0%, #2d1b4e 50%, #0f0a1a 100%)',
        }}
      >
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.38)' }} />
      </div>

      {/* ── Scrollable content layer ── */}
      <div
        className="relative flex flex-col"
        style={{
          zIndex: 1,
          minHeight: '100vh',
          padding: '32px 48px 48px 48px',
          gap: 0,
          maxWidth: 1400,
          margin: '0 auto',
          width: '100%',
        }}
      >

        {/* ════════════════════════════════════════
            ROW 1 — Hero Search (YVE + Omnibox + Clock)
        ════════════════════════════════════════ */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, marginBottom: 40 }}>
          
          <div>
            {logos.p && logos.o ? (
              <img
                src={useSecondaryLogo ? logos.p : logos.o}
                alt="Browser Logo"
                onClick={() => setUseSecondaryLogo(!useSecondaryLogo)}
                style={{
                  height: 80,
                  width: 260,
                  objectFit: 'contain',
                  cursor: 'pointer',
                  filter: 'drop-shadow(0 4px 24px rgba(147,51,234,0.4))',
                  transition: 'transform 0.3s ease',
                  transformOrigin: 'left bottom',
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              />
            ) : (
              <div style={{ height: 80, width: 260, background: 'rgba(255,255,255,0.05)', borderRadius: 12, animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16, width: '100%', maxWidth: 450 }}>
            {/* Clock stacked nicely above the Search */}
            <div style={{ transform: 'scale(0.9)', transformOrigin: 'right bottom' }}>
              <Clock />
            </div>
            
            <div style={{ position: 'relative', width: '100%' }}>
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: 20, display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
              <svg width="22" height="22" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.08)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(147,51,234,0.3)',
                boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
                borderRadius: 16,
                height: 56,
                paddingLeft: 56,
                paddingRight: 24,
                color: '#fff',
                fontSize: 15,
                fontWeight: 500,
                outline: 'none',
              }}
              placeholder="Search the web..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={handleSearchSubmit}
              spellCheck={false}
            />
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════
            ROW 2 — Quick Links (Tags)
        ════════════════════════════════════════ */}
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16, marginBottom: 32, msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
          {[
            { label: 'All Bookmarks', primary: true },
            { label: 'Design Inspiration' },
            { label: 'Development Tools' },
            { label: 'Social & News' },
            { label: 'Learning Resources' }
          ].map((tag, i) => (
            <button
              key={i}
              style={{
                padding: '8px 24px',
                background: tag.primary ? 'rgba(147,51,234,0.8)' : 'rgba(255,255,255,0.08)',
                color: tag.primary ? '#fff' : 'rgba(255,255,255,0.8)',
                border: tag.primary ? '1px solid rgba(147,51,234,1)' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: 9999,
                fontWeight: 600,
                fontSize: 13,
                whiteSpace: 'nowrap',
                boxShadow: tag.primary ? '0 4px 12px rgba(147,51,234,0.3)' : 'none',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => { if (!tag.primary) e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
              onMouseLeave={e => { if (!tag.primary) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
            >
              {tag.label}
            </button>
          ))}
          <button
            onClick={onOpenBookmarks}
            style={{
              width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '50%', color: 'rgba(255,255,255,0.8)', cursor: 'pointer', flexShrink: 0
            }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* ════════════════════════════════════════
            ROW 3 — Bento Bookmarks
        ════════════════════════════════════════ */}
        {bookmarks.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24, marginBottom: 48, gridAutoRows: 220 }}>
            
            {/* Bento Card 1 (Editor's Pick, explicitly pinned to Right Half) */}
            <div 
              onClick={() => loadUrlIntoActiveTab(bookmarks[0].url)}
              style={{
                gridColumn: '3 / 5', gridRow: '1 / 3', position: 'relative', overflow: 'hidden', cursor: 'pointer',
                borderRadius: 24, background: 'rgba(12, 8, 28, 0.7)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(147,51,234,0.3)', boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
                display: 'flex', flexDirection: 'column', transition: 'transform 0.3s ease'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at top right, rgba(147,51,234,0.15), transparent 60%)' }} />
              <div style={{ flex: 1, padding: 32, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(249,115,22,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(249,115,22,0.3)' }}>
                    <img src={`https://icons.duckduckgo.com/ip3/${new URL(bookmarks[0].url).hostname}.ico`} style={{ width: 20, height: 20 }} alt="" onError={e => e.target.style.display='none'} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.2em', color: '#f97316', textTransform: 'uppercase' }}>Featured</span>
                </div>
                
                <h3 style={{ fontSize: 28, fontWeight: 700, color: '#fff', marginBottom: 16, marginTop: 'auto', lineHeight: 1.3 }}>
                  {bookmarks[0].title || bookmarks[0].url}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 24 }}>
                  Curated collection from your active bookmarks library.
                </p>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
                  {new URL(bookmarks[0].url).hostname}
                </div>
              </div>
            </div>

            {/* Remaining Bookmarks (4 Square blocks filling Left Half) */}
            {bookmarks.slice(1, 5).map(bm => (
              <div 
                key={bm.id} onClick={() => loadUrlIntoActiveTab(bm.url)}
                style={{
                  gridColumn: 'span 1', gridRow: 'span 1', cursor: 'pointer', borderRadius: 20, padding: 24,
                  background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.3s ease',
                  display: 'flex', flexDirection: 'column'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.transform = 'translateY(0)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={`https://icons.duckduckgo.com/ip3/${new URL(bm.url).hostname}.ico`} style={{ width: 18, height: 18 }} alt="" onError={e => e.target.style.display='none'} />
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.3)' }}>
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" /></svg>
                  </div>
                </div>
                <h4 style={{ fontWeight: 600, color: '#fff', fontSize: 14, marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {bm.title || bm.url}
                </h4>
                <div style={{ padding: '4px 12px', background: 'rgba(147,51,234,0.15)', borderRadius: 99, color: '#e1c8f8', fontSize: 10, fontWeight: 700, alignSelf: 'flex-start', marginTop: 'auto', border: '1px solid rgba(147,51,234,0.3)' }}>
                  BOOKMARK
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ════════════════════════════════════════
            ROW 4 — Weather (1/3) + News (2/3)
        ════════════════════════════════════════ */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 2fr',
            gap: 20,
            marginBottom: 20,
            alignItems: 'stretch',
          }}
        >
          <WeatherWidget />
          <NewsWidget loadUrlIntoActiveTab={loadUrlIntoActiveTab} />
        </div>

        {/* ════════════════════════════════════════
            ROW 5 — Wikipedia (1/3) + Most Visited (2/3)
        ════════════════════════════════════════ */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 2fr',
            gap: 20,
            marginBottom: 20,
            alignItems: 'stretch',
          }}
        >
          <WikipediaWidget loadUrlIntoActiveTab={loadUrlIntoActiveTab} />
          <MostVisitedWidget loadUrlIntoActiveTab={loadUrlIntoActiveTab} />
        </div>

        {/* ════════════════════════════════════════
            ROW 6 — Notes + Quote + Stats (equal thirds)
        ════════════════════════════════════════ */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: 20,
            paddingBottom: 32,
            alignItems: 'stretch',
          }}
        >
          <NotesWidget />
          <QuoteWidget />
          <StatsWidget />
        </div>

      </div>
    </div>
  );
};



export default NewTabPage;
