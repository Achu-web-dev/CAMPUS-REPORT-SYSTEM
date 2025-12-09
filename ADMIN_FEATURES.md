# Campus Report System — Admin Features Guide

## New Features Added

### 1. **Audit Logging** 📊
- All admin actions are automatically logged to the `actions` table:
  - User promotions/demotions
  - Complaint resolutions
  - Admin action history (admin_id, action_type, target, timestamp)
- View audit log in the admin panel under **Audit Log** tab
- Useful for security, compliance, and tracking changes

**Database Table:**
```sql
CREATE TABLE actions (
  id INTEGER PRIMARY KEY,
  admin_id INTEGER NOT NULL,
  action_type TEXT NOT NULL,
  target_user_id INTEGER,
  target_complaint_id INTEGER,
  details TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

---

### 2. **Email Notifications** 📧
- Admins can configure SMTP to send automatic emails:
  - **When a complaint is resolved:** Student receives notification
  - **When status changes:** User is promoted/demoted, they get notified

**Setup:**
1. Copy `.env.example` to `.env`
2. Configure SMTP settings:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   SMTP_FROM=noreply@campusreport.com
   ```
3. For Gmail: Use an [app-specific password](https://support.google.com/mail/answer/185833)
4. Restart server: `npm start`

If SMTP is not configured, emails are silently skipped (no errors).

---

### 3. **Admin Control Panel** 👥

#### Users Tab
- **View all registered users**
- **Promote users to admin** (with confirmation)
- **Demote admins** (with safety checks)
- Search users by name or email
- Cannot demote yourself
- At least one admin must remain
- Shows "(You)" badge for current user

#### Complaints Tab
- **View all complaints** with status, category, author
- **Mark as Resolved** with one click
- Resolved complaints cannot be re-resolved
- Sorted by most recent first

#### Audit Log Tab
- **View all admin actions** with:
  - Timestamp (date + time)
  - Admin who performed action
  - Action type (promote_user, demote_user, resolve_complaint)
  - Target (user ID or complaint ID)
  - Details (JSON)
- Last 100 actions shown
- Useful for security auditing

---

### 4. **Hardened First-Run Setup** 🔒

#### Environment Configuration
Create `.env` file from `.env.example` with:
```bash
npm run setup
```

This interactive script will:
- Prompt for admin email and password
- Generate a secure session secret
- Save configuration to `.env`

#### Default Admin
- Email: `admin@example.com`
- Password: `admin` (can be changed)
- **CHANGE THIS BEFORE PRODUCTION**

---

## Security Improvements

1. **Helmet.js** — HTTP security headers
2. **Session hardening** — SameSite cookies, HttpOnly, secure flag
3. **Self-demotion prevention** — Admins cannot demote themselves
4. **Minimum admin requirement** — At least one admin must exist
5. **Audit logging** — All sensitive actions are tracked
6. **Email notifications** — Users are kept in the loop
7. **Role-based access control** — Admin endpoints require authentication

---

## API Endpoints (Admin-Only)

### Get All Users
```bash
GET /api/users
Authorization: Admin session required
Response: { users: [...] }
```

### Promote/Demote User
```bash
POST /api/users/:id/promote
Body: { promote: true|false }
Authorization: Admin session required
Response: { success: true } or { error: "..." }
```

### View Audit Log
```bash
GET /api/audit-log
Authorization: Admin session required
Response: { actions: [...] }
```

---

## Scripts

```bash
npm start              # Start server
npm run backup-db      # Backup database
npm run reset-admin    # Reset admin password (requires NODE_ENV configured)
npm run setup          # Interactive setup wizard
```

---

## Database Backups

Automatically backup before major changes:
```bash
npm run backup-db
```

Creates timestamped file: `data-backup-{timestamp}.sqlite`

---

## Configuration

Edit `.env` for:
- `PORT` — Server port (default: 3000)
- `SESSION_SECRET` — Session encryption key
- `SMTP_*` — Email configuration
- `NODE_ENV` — development or production

---

## Testing Admin Features

### 1. Login as Admin
- Go to: http://localhost:3000/login.html
- Email: `admin@example.com`
- Password: `admin`

### 2. Visit Admin Panel
- http://localhost:3000/admin.html
- Manage users, resolve complaints, view audit log

### 3. Promote a User
- Sign up a new account at `/signup.html`
- In admin panel, find user and click "Promote"
- Check audit log to see the action recorded

### 4. Resolve Complaint
- Submit complaint from student account
- Admin: Click "Resolve" in Complaints tab
- Student receives email notification
- Action logged to audit log

---

## Troubleshooting

**Admin page shows "You do not have admin access"**
- Ensure you're logged in
- Check user.is_admin in database
- Promote account to admin via SQL if needed

**Emails not sending**
- Verify SMTP config in `.env`
- Check server log for email errors
- Test email with: `node -e "const nodemailer=require('nodemailer'); ..."`

**Audit log empty**
- Audit table is created automatically
- Actions are logged only when admins perform changes
- Check database: `sqlite3 data.sqlite "SELECT * FROM actions;"`

---

## Next Steps

- [ ] Test email notifications (configure SMTP)
- [ ] Promote a test user to admin
- [ ] Submit and resolve a test complaint
- [ ] Review audit log
- [ ] Change default admin password
- [ ] Configure production SESSION_SECRET
- [ ] Deploy to production with SMTP configured
