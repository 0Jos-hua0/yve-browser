import React, { useState, useEffect } from 'react';

const NotesWidget = () => {
  const [content, setContent] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('newtab-notes');
    if (saved) setContent(saved);
  }, []);

  const handleChange = (e) => {
    const text = e.target.value;
    setContent(text);
    
    // Simulate debounce
    clearTimeout(window.notesTimeout);
    window.notesTimeout = setTimeout(() => {
      localStorage.setItem('newtab-notes', text);
    }, 500);
  };

  return (
    <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4 text-white w-52 shadow-lg h-24 overflow-hidden flex flex-col transition-all focus-within:bg-white/15 focus-within:border-white/30 group">
      <textarea 
        value={content}
        onChange={handleChange}
        placeholder="Jot something down..."
        className="w-full h-full bg-transparent resize-none outline-none text-xs leading-relaxed placeholder-white/50 text-white font-medium no-scrollbar flex-1 tracking-wide"
        spellCheck="false"
      />
    </div>
  );
};

export default NotesWidget;
