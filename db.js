const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data.sqlite');
let db;

async function init() {
  const SQL = await initSqlJs();
  

  let fileData = null;
  if (fs.existsSync(dbPath)) {
    fileData = fs.readFileSync(dbPath);
  }
  
  db = new SQL.Database(fileData);
  

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS actions (
    id INTEGER PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    action_type TEXT NOT NULL,
    target_user_id INTEGER,
    target_complaint_id INTEGER,
    details TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(admin_id) REFERENCES users(id)
  )`);
  
  // Create default admin
  try {
    const result = db.exec('SELECT id FROM users WHERE email = ?', ['admin@example.com']);
    if (result.length === 0) {
      const bcrypt = require('bcrypt');
      const hash = bcrypt.hashSync('admin', 10);
      db.run('INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
        ['Admin', 'admin@example.com', hash, 1]);
      saveDb();
      console.log('Created default admin: admin@example.com / admin');
    }
  } catch (err) {
    console.log('Admin user already exists');
  }
}

function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

// Helper to create prepared statements
function prepare(sql) {
  return {
    run: (...params) => {
      try {
        db.run(sql, params);
        saveDb();
        return { changes: 1 };
      } catch (err) {
        throw err;
      }
    },
    get: (...params) => {
      try {
        const result = db.exec(sql, params);
        if (result.length > 0 && result[0].values.length > 0) {
          const columns = result[0].columns;
          const values = result[0].values[0];
          const row = {};
          columns.forEach((col, idx) => {
            row[col] = values[idx];
          });
          return row;
        }
        return null;
      } catch (err) {
        throw err;
      }
    },
    all: (...params) => {
      try {
        const result = db.exec(sql, params);
        if (result.length > 0) {
          const columns = result[0].columns;
          return result[0].values.map(values => {
            const row = {};
            columns.forEach((col, idx) => {
              row[col] = values[idx];
            });
            return row;
          });
        }
        return [];
      } catch (err) {
        throw err;
      }
    }
  };
}

// Expose prepare for compatibility
const dbWrapper = {
  prepare: prepare
};

module.exports = { db: dbWrapper, init };
