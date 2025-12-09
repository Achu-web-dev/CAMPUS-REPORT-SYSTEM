const fs = require('fs');
const path = require('path');
const readline = require('readline');
const bcrypt = require('bcrypt');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function prompt(question) {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

async function run() {
  console.log('\n=== Campus Report System Setup ===\n');

  const envPath = path.join(__dirname, '..', '.env');
  const envExamplePath = path.join(__dirname, '..', '.env.example');

  // Check if .env exists
  if (fs.existsSync(envPath)) {
    console.log('✓ .env already exists. Skipping setup.\n');
    rl.close();
    return;
  }

  console.log('No .env file found. Let\'s set up your environment.\n');

  // Copy .env.example to .env
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✓ Created .env from .env.example\n');
  } else {
    console.warn('Warning: .env.example not found. Create .env manually.\n');
  }

  const adminEmail = await prompt('Admin email [admin@example.com]: ') || 'admin@example.com';
  const adminPass = await prompt('Admin password [leave empty for default "admin"]: ') || 'admin';
  const sessionSecret = require('crypto').randomBytes(32).toString('hex');

  // Update .env with values
  let envContent = fs.readFileSync(envPath, 'utf8');
  envContent = envContent
    .replace(/SESSION_SECRET=.*/g, `SESSION_SECRET=${sessionSecret}`)
    .replace(/INITIAL_ADMIN_EMAIL=.*/g, `INITIAL_ADMIN_EMAIL=${adminEmail}`)
    .replace(/INITIAL_ADMIN_PASSWORD=.*/g, `INITIAL_ADMIN_PASSWORD=${adminPass}`);

  fs.writeFileSync(envPath, envContent);
  console.log('\n✓ .env configured with your settings\n');
  console.log('Next steps:');
  console.log('  1. npm install');
  console.log('  2. npm start\n');

  rl.close();
}

run().catch(err => {
  console.error('Setup error:', err);
  rl.close();
  process.exit(1);
});
