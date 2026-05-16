import React, { useState } from 'react';
import GlassCard from './GlassCard';

const CalendarWidget = () => {
  const today = new Date();
  const [viewDate, setViewDate] = useState(today);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <GlassCard title="Calendar">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setViewDate(new Date(year, month - 1))} className="text-white/60 hover:text-white transition-colors">‹</button>
        <span className="text-white text-sm font-medium">{monthName}</span>
        <button onClick={() => setViewDate(new Date(year, month + 1))} className="text-white/60 hover:text-white transition-colors">›</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d => (
          <div key={d} className="text-white/40 text-[10px] uppercase font-semibold tracking-wider pb-1">{d}</div>
        ))}
        {cells.map((day, i) => (
          <div key={i} className={`
            text-xs rounded-full w-6 h-6 flex items-center justify-center mx-auto transition-colors
            ${day === today.getDate() && month === today.getMonth() && year === today.getFullYear()
              ? 'bg-purple-500 text-white font-bold drop-shadow-md'
              : day ? 'text-white/80 hover:bg-white/20 cursor-pointer' : ''}
          `}>
            {day || ''}
          </div>
        ))}
      </div>
    </GlassCard>
  );
};

export default CalendarWidget;
