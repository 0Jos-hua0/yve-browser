const Database = require('better-sqlite3');
const { app } = require('electron');
const path = require('node:path');

const userDataPath = app.getPath('userData');
const dbPath = path.join(userDataPath, 'browser.db');

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    title TEXT,
    visited_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE NOT NULL,
    title TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS downloads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT,
    path TEXT,
    url TEXT,
    state TEXT,
    size INTEGER,
    received INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = {
  addHistory: (url, title) => {
    const stmt = db.prepare('INSERT INTO history (url, title) VALUES (?, ?)');
    return stmt.run(url, title);
  },
  getHistory: () => {
    const stmt = db.prepare('SELECT * FROM history ORDER BY visited_at DESC LIMIT 50');
    return stmt.all();
  },
  addBookmark: (url, title) => {
    const stmt = db.prepare('INSERT OR REPLACE INTO bookmarks (url, title) VALUES (?, ?)');
    return stmt.run(url, title);
  },
  removeBookmark: (url) => {
    const stmt = db.prepare('DELETE FROM bookmarks WHERE url = ?');
    return stmt.run(url);
  },
  getBookmarks: () => {
    const stmt = db.prepare('SELECT * FROM bookmarks ORDER BY created_at DESC');
    return stmt.all();
  },
  isBookmarked: (url) => {
    const stmt = db.prepare('SELECT 1 FROM bookmarks WHERE url = ?');
    return !!stmt.get(url);
  },
  addDownload: (filename, path, url, state, size, received) => {
    const stmt = db.prepare('INSERT INTO downloads (filename, path, url, state, size, received) VALUES (?, ?, ?, ?, ?, ?)');
    const info = stmt.run(filename, path, url, state, size, received);
    return info.lastInsertRowid;
  },
  updateDownload: (id, state, received, path, size) => {
    const stmt = db.prepare(
      'UPDATE downloads SET state = ?, received = ?, path = ?, size = ? WHERE id = ?'
    );
    return stmt.run(state, received, path, size ?? 0, id);
  },
  getDownloads: () => {
    const stmt = db.prepare('SELECT * FROM downloads ORDER BY timestamp DESC');
    return stmt.all();
  },
  clearHistory: () => {
    return db.prepare('DELETE FROM history').run();
  },
  clearBookmarks: () => {
    return db.prepare('DELETE FROM bookmarks').run();
  },
  getMostVisited: () => {
    try {
      const stmt = db.prepare(`
        SELECT url, title 
        FROM history 
        WHERE url NOT LIKE 'about:%' 
          AND url NOT LIKE 'app:%' 
          AND url NOT LIKE 'browser:%'
        ORDER BY visited_at DESC 
        LIMIT 300
      `);
      
      const rows = stmt.all();
      const domainCounts = {};
      
      for (const row of rows) {
        try {
          const urlObj = new URL(row.url);
          let base = urlObj.hostname.replace(/^www\./, '');
          if (!base || base.includes('localhost') || base.includes('127.0.0.1')) continue;
          
          if (!domainCounts[base]) {
            domainCounts[base] = { 
              base_url: base, 
              domain_raw: base,
              title: row.title || base, 
              visits: 0 
            };
          }
          domainCounts[base].visits++;
        } catch (err) {}
      }
      
      return Object.values(domainCounts)
        .sort((a, b) => b.visits - a.visits)
        .slice(0, 6);
    } catch (e) {
      console.error('getMostVisited error', e);
      return [];
    }
  }
};
