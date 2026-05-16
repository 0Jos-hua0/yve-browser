import React from 'react';

export default function GlassCard({ title, children, className = '', minHeight = 120 }) {
  return (
    <div
      className={className}
      style={{
        background: 'rgba(12, 8, 28, 0.58)',
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
        border: '1px solid rgba(147,51,234,0.22)',
        borderRadius: 18,
        padding: '18px 20px',          // generous on ALL sides
        boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
        minHeight: minHeight || 140,
        overflow: 'hidden',            // clips nothing — children must self-scroll
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        width: '100%',
        height: '100%',
      }}
    >
      {title && (
        <div
          className="text-xs font-semibold uppercase tracking-widest mb-4 flex-shrink-0"
          style={{ color: 'rgba(249,115,22,0.7)' }}
        >
          {title}
        </div>
      )}
      <div className="w-full h-full flex flex-col flex-1 min-h-0">{children}</div>
    </div>
  );
}
