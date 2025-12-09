require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const nodemailer = require('nodemailer');
const { db, init } = require('./db');
const path = require('path');


let dbInitialized = false;

// Email transporter
let emailTransporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  emailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

// Initialize database
init().then(() => {
  dbInitialized = true;
  startServer();
}).catch(err => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});

function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Helper to log admin actions
  function logAction(adminId, actionType, targetUserId = null, targetComplaintId = null, details = null) {
    try {
      db.prepare('INSERT INTO actions (admin_id, action_type, target_user_id, target_complaint_id, details) VALUES (?, ?, ?, ?, ?)').run(
        adminId, actionType, targetUserId, targetComplaintId, details ? JSON.stringify(details) : null
      );
    } catch (err) {
      console.error('Error logging action:', err);
    }
  }

  // Helper to send email
  async function sendEmail(to, subject, text) {
    if (!emailTransporter) {
      console.log('Email disabled: SMTP not configured');
      return false;
    }
    try {
      await emailTransporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to, subject, text
      });
      return true;
    } catch (err) {
      console.error('Email send error:', err);
      return false;
    }
  }

  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.set('trust proxy', process.env.TRUST_PROXY === '1' || process.env.NODE_ENV === 'production');
  app.use(helmet());
  app.use(
    session({
      name: process.env.SESSION_NAME || 'crs.sid',
      secret: process.env.SESSION_SECRET || 'change-me-secret',
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax'
      }
    })
  );

  app.use(express.static(path.join(__dirname, 'public')));

  // helpers
  function requireLogin(req, res, next) {
    if (req.session && req.session.userId) return next();
    res.status(401).json({ error: 'Unauthorized' });
  }

  function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) return next();
    res.status(403).json({ error: 'Forbidden' });
  }

  // Auth
  app.post('/api/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
    try {
      const hash = await bcrypt.hash(password, 10);
      
      // Check if email already exists
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return res.status(400).json({ error: 'Email already used' });
      }
      
      const stmt = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)');
      stmt.run(name, email, hash);
      
      // Retrieve the user ID
      const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      req.session.userId = user.id;
      req.session.isAdmin = 0;
      res.json({ success: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    }
  });

  app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    const user = stmt.get(email);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });
    req.session.userId = user.id;
    req.session.isAdmin = !!user.is_admin;
    res.json({ success: true });
  });

  app.post('/api/logout', (req, res) => {
    req.session.destroy(() => res.json({ success: true }));
  });

  app.get('/api/me', (req, res) => {
    if (!req.session || !req.session.userId) return res.json({ user: null });
    const stmt = db.prepare('SELECT id, name, email, is_admin FROM users WHERE id = ?');
    const user = stmt.get(req.session.userId);
    res.json({ user });
  });

  // Complaints
  app.post('/api/complaints', requireLogin, (req, res) => {
    const { title, description, category } = req.body;
    if (!title || !description || !category) return res.status(400).json({ error: 'Missing fields' });
    const stmt = db.prepare('INSERT INTO complaints (user_id, title, description, category) VALUES (?, ?, ?, ?)');
    stmt.run(req.session.userId, title, description, category);
    res.json({ success: true });
  });

  app.get('/api/complaints', (req, res) => {
    const stmt = db.prepare(`SELECT c.id, c.title, c.description, c.category, c.status, c.created_at, u.name as author FROM complaints c JOIN users u ON c.user_id = u.id ORDER BY c.created_at DESC`);
    const rows = stmt.all();
    res.json({ complaints: rows });
  });

  app.post('/api/complaints/:id/resolve', requireLogin, requireAdmin, (req, res) => {
    const id = req.params.id;
    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

    db.prepare('UPDATE complaints SET status = ? WHERE id = ?').run('Resolved', id);
    logAction(req.session.userId, 'resolve_complaint', null, id, { title: complaint.title });

    // Send email to complainant
    const author = db.prepare('SELECT email, name FROM users WHERE id = ?').get(complaint.user_id);
    if (author) {
      sendEmail(author.email, `Complaint Resolved: ${complaint.title}`, 
        `Hi ${author.name},\n\nYour complaint "${complaint.title}" has been resolved.\n\nThank you for reporting.\n\nBest regards,\nCampus Report System`);
    }

    res.json({ success: true });
  });

  app.get('/api/analytics', (req, res) => {
    const stmt1 = db.prepare('SELECT COUNT(*) AS c FROM complaints');
    const result1 = stmt1.get();
    const total = result1 ? result1.c : 0;
    
    const stmt2 = db.prepare("SELECT COUNT(*) AS c FROM complaints WHERE status = 'Resolved'");
    const result2 = stmt2.get();
    const resolved = result2 ? result2.c : 0;
    const pending = total - resolved;
    res.json({ total, resolved, pending });
  });

  // Admin: list users (admin-only)
  app.get('/api/users', requireLogin, requireAdmin, (req, res) => {
    const users = db.prepare('SELECT id, name, email, is_admin FROM users ORDER BY id DESC').all();
    res.json({ users });
  });

  // Admin: promote/demote user
  app.post('/api/users/:id/promote', requireLogin, requireAdmin, (req, res) => {
    const id = parseInt(req.params.id, 10);
    const promote = req.body.promote ? 1 : 0;

    // Prevent an admin from demoting themselves
    if (!promote && id === req.session.userId) {
      return res.status(400).json({ error: 'Cannot demote yourself' });
    }

    // Ensure at least one admin remains
    if (!promote) {
      const countRow = db.prepare('SELECT COUNT(*) AS c FROM users WHERE is_admin = 1').get();
      const adminCount = countRow ? countRow.c : 0;
      if (adminCount <= 1) {
        return res.status(400).json({ error: 'At least one admin is required' });
      }
    }

    const user = db.prepare('SELECT name, email FROM users WHERE id = ?').get(id);
    db.prepare('UPDATE users SET is_admin = ? WHERE id = ?').run(promote, id);
    logAction(req.session.userId, promote ? 'promote_user' : 'demote_user', id, null, { email: user.email });

    // Send email notification
    if (user) {
      const action = promote ? 'promoted to admin' : 'demoted from admin';
      sendEmail(user.email, `Admin Status Changed`, 
        `Hi ${user.name},\n\nYour account has been ${action}.\n\nBest regards,\nCampus Report System`);
    }

    res.json({ success: true });
  });

  // Admin: view audit log
  app.get('/api/audit-log', requireLogin, requireAdmin, (req, res) => {
    const actions = db.prepare(`
      SELECT a.*, u.name as admin_name FROM actions a 
      JOIN users u ON a.admin_id = u.id 
      ORDER BY a.created_at DESC LIMIT 100
    `).all();
    res.json({ actions });
  });

  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}
