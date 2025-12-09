const fs = require('fs');
const path = require('path');
const dbPath = path.join(__dirname, '..', 'data.sqlite');
const backupPath = path.join(__dirname, '..', `data-backup-${Date.now()}.sqlite`);

if (!fs.existsSync(dbPath)) {
  console.error('No database file found at', dbPath);
  process.exit(1);
}

fs.copyFileSync(dbPath, backupPath);
console.log('Database backed up to', backupPath);
