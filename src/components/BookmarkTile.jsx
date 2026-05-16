import React, { useState } from 'react';

const BookmarkTile = ({ bookmark, onClick }) => {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="flex flex-col items-center space-y-2 cursor-pointer group"
      style={{ width: 72 }}
    >
      {/* Glow layer — sits behind the circle */}
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full transition-all duration-500"
          style={{
            background: 'linear-gradient(135deg, #9333ea, #f97316)',
            opacity: hovered ? 0.6 : 0,
            filter: 'blur(12px)',
            transform: hovered ? 'scale(1.4)' : 'scale(1)',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        />

        {/* Circle */}
        <div
          className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300"
          style={{
            background: hovered
              ? 'linear-gradient(135deg, rgba(147,51,234,0.35), rgba(249,115,22,0.35))'
              : 'rgba(255,255,255,0.12)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: hovered
              ? '1.5px solid rgba(249,115,22,0.6)'
              : '1.5px solid rgba(255,255,255,0.2)',
            boxShadow: hovered
              ? '0 0 0 1px rgba(147,51,234,0.3), inset 0 1px 0 rgba(255,255,255,0.2)'
              : 'inset 0 1px 0 rgba(255,255,255,0.1)',
            transform: hovered ? 'scale(1.12) translateY(-2px)' : 'scale(1)',
          }}
        >
          {!imgError ? (
            <img
              src={`https://www.google.com/s2/favicons?domain=${bookmark.url}&sz=32`}
              className="w-7 h-7 rounded-full"
              alt=""
              onError={() => setImgError(true)}
            />
          ) : (
            // Fallback — first letter of title in gradient text
            <span
              className="text-lg font-bold"
              style={{
                background: 'linear-gradient(135deg, #9333ea, #f97316)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {(bookmark.title || bookmark.url)?.[0]?.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* Label */}
      <span
        className="text-xs font-medium text-center truncate transition-all duration-300"
        style={{
          maxWidth: 68,
          color: hovered ? '#fff' : 'rgba(255,255,255,0.65)',
          textShadow: hovered ? '0 0 12px rgba(249,115,22,0.5)' : 'none',
        }}
      >
        {bookmark.title || new URL(bookmark.url).hostname.replace('www.', '')}
      </span>
    </div>
  );
};

export const AddBookmarkTile = ({ onClick }) => (
  <div
    onClick={onClick}
    className="flex flex-col items-center space-y-2 cursor-pointer group"
    style={{ width: 72 }}
  >
    <div
      className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300"
      style={{
        background: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        border: '1.5px dashed rgba(255,255,255,0.2)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(147,51,234,0.6)';
        e.currentTarget.style.background = 'rgba(147,51,234,0.15)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
        e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
      }}
    >
      <svg className="w-6 h-6 text-white/40 group-hover:text-purple-400 transition-colors" 
           fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
      </svg>
    </div>
    <span className="text-xs text-white/40 group-hover:text-purple-300 transition-colors">
      Add Link
    </span>
  </div>
);

export default BookmarkTile;
