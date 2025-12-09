const { init } = require('../db');
const fs = require('fs');
const bcrypt = require('bcrypt');

async function run() {
  await init();
  const db = require('../db').db; // wrapper

  const newPass = process.argv[2];
  if (!newPass) {
    console.error('Usage: node utils/reset-admin-password.js NEW_PASSWORD');
    process.exit(2);
  }
  const hash = bcrypt.hashSync(newPass, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(hash, 'admin@example.com');
  console.log('Admin password updated for admin@example.com');
}

run().catch(err => { console.error(err); process.exit(1); });
