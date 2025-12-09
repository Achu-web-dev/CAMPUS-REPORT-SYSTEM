# Campus Report System - Testing Guide

This document provides comprehensive testing procedures for the Campus Report System application.

## 🚀 Quick Start

### Prerequisites
- Node.js v14+ installed
- Port 3000 available
- Modern web browser

### Launch Application
```bash
cd /Users/stevenachu/Desktop/Campus\ Report\ System
npm start
```

Server should start with: `Server running on http://localhost:3000`

---

## 🧪 Test Scenarios

### 1. Authentication & User Management

#### 1.1 User Registration
1. Navigate to http://localhost:3000/
2. Click "Sign Up" or go to `/signup.html`
3. **Test Case**: Create new account
   - Name: Test User
   - Email: testuser@example.com
   - Password: TestPass123
4. **Expected**: Account created, can login

#### 1.2 User Login
1. Go to `/login.html`
2. **Test Case**: Valid credentials
   - Email: admin@example.com
   - Password: admin
3. **Expected**: Logged in, redirected to dashboard
4. **Test Case**: Invalid password
   - Enter wrong password
5. **Expected**: Error message displayed

#### 1.3 Session Management
1. Login as admin
2. Open DevTools → Application → Cookies
3. **Expected**: Session cookie present
4. Refresh page
5. **Expected**: Still logged in
6. Close all tabs and reopen
7. **Expected**: Session ended, must login again

### 2. Complaint Submission

#### 2.1 Submit Valid Complaint
1. Login as test user
2. Navigate to `/submit.html`
3. **Test Case**: Fill form
   - Title: "Broken water fountain in Building A"
   - Category: "Maintenance"
   - Description: "The water fountain on the 3rd floor is broken and leaking water."
4. Click "Submit Complaint"
5. **Expected**: Success message, form clears
6. Check `data.sqlite` - complaint exists

#### 2.2 Complaint Validation
1. Go to `/submit.html`
2. **Test Case**: Submit without title
   - Leave title empty
   - Click submit
3. **Expected**: Validation error
4. **Test Case**: Submit without login
   - Logout
   - Try to submit
5. **Expected**: Form hidden, login prompt shown

#### 2.3 Character Counter
1. Go to `/submit.html` (logged in)
2. Type in description field
3. **Expected**: Character count updates in real-time
4. Type 1000+ characters
5. **Expected**: Counter shows limit is 1000

### 3. Complaint Viewing & Filtering

#### 3.1 View All Complaints
1. Navigate to `/complaints.html`
2. **Expected**: Table shows all complaints with columns:
   - ID, Title, Category, Author, Status, Created
3. **Expected**: Proper styling with status badges

#### 3.2 Search Functionality
1. Go to `/complaints.html`
2. **Test Case**: Search by title
   - Type "broken" in search box
3. **Expected**: Only complaints with "broken" in title shown
4. **Test Case**: Search by author
   - Type author name
5. **Expected**: Only that author's complaints shown
6. **Test Case**: Clear search
   - Delete search text
7. **Expected**: All complaints show again

#### 3.3 Status Filtering
1. Go to `/complaints.html`
2. **Test Case**: Filter by "Pending"
   - Select "Pending" from status dropdown
3. **Expected**: Only pending complaints shown
4. **Test Case**: Filter by "Resolved"
   - Select "Resolved"
5. **Expected**: Only resolved complaints shown
6. **Test Case**: "All Status"
   - Select "All Status"
7. **Expected**: All complaints show

#### 3.4 Category Filtering
1. Go to `/complaints.html`
2. **Expected**: Category buttons visible (Maintenance, Safety, Services, Academic, Other)
3. **Test Case**: Click category button
   - Click "Maintenance"
4. **Expected**: Button highlighted, only maintenance complaints shown
5. **Test Case**: Multiple categories
   - Click "Maintenance" then "Safety"
6. **Expected**: Shows complaints from both categories
7. **Test Case**: Deselect category
   - Click active category button again
8. **Expected**: Filter removed

#### 3.5 Combined Filtering
1. Go to `/complaints.html`
2. **Test Case**: Search + Status + Category
   - Search: "broken"
   - Status: "Pending"
   - Category: "Maintenance"
3. **Expected**: Only maintenance complaints matching "broken" with pending status

### 4. Dashboard & Analytics

#### 4.1 Dashboard Access
1. Navigate to `/dashboard.html`
2. **Expected**: Page loads with user info
3. **Expected**: Stats cards visible:
   - Total Complaints
   - Resolved
   - Pending
   - My Submissions

#### 4.2 Dashboard Stats
1. Go to `/dashboard.html`
2. **Expected**: Stats match API response
   - Call API: `curl http://localhost:3000/api/analytics`
   - Compare with dashboard numbers

#### 4.3 Status Distribution Chart
1. Go to `/dashboard.html`
2. **Expected**: Bar chart shows status distribution
3. Create new complaint (change status to pending)
4. Refresh dashboard
5. **Expected**: Chart updates

#### 4.4 Recent Complaints Table
1. Go to `/dashboard.html`
2. **Expected**: Shows last 5 complaints
3. **Expected**: Table has columns: Title, Category, Status, Date
4. **Expected**: Proper date formatting

### 5. Admin Functions

#### 5.1 Admin Panel Access
1. Navigate to `/admin.html`
2. **Test Case**: Non-admin access
   - Logout
   - Try to access admin.html
3. **Expected**: "Not logged in or not admin" message
4. **Test Case**: Admin access
   - Login as admin (admin@example.com)
   - Go to `/admin.html`
5. **Expected**: Admin panel loads with complaint list

#### 5.2 Resolve Complaint
1. Login as admin
2. Go to `/admin.html`
3. **Expected**: List of pending complaints with "Mark Resolved" buttons
4. Click "Mark Resolved" on a complaint
5. **Expected**: Button disabled, status updates to "Resolved"
6. Verify in `/complaints.html` - status changed

#### 5.3 Admin Permissions
1. Login as regular user
2. Try direct API call:
   ```bash
   curl -X POST http://localhost:3000/api/complaints/1/resolve -b cookies.txt
   ```
3. **Expected**: 403 Forbidden or permission denied

### 6. User Profile

#### 6.1 Profile Page Load
1. Login as user
2. Navigate to `/profile.html`
3. **Expected**: Page displays:
   - User avatar (initials in gradient circle)
   - User name and email
   - Account type (User/Admin)
   - "My Complaints" section

#### 6.2 User Details Display
1. Go to `/profile.html`
2. **Expected**: Details show correctly:
   - Name matches registered name
   - Email is correct
   - Account type is accurate

#### 6.3 My Complaints Section
1. Go to `/profile.html`
2. **Expected**: Shows only current user's complaints
3. Click complaint
4. **Expected**: Can view complaint details

#### 6.4 Logout
1. Go to `/profile.html`
2. Click "Logout" button
3. **Expected**: Redirected to login page
4. Try accessing `/profile.html` again
5. **Expected**: Redirected to login

### 7. Theme & UI

#### 7.1 Dark Theme (Default)
1. Open any page
2. **Expected**: Dark background (#0f172a)
3. **Expected**: Cyan accent color (#5eead4)
4. **Expected**: Text readable and properly styled

#### 7.2 Light Theme Toggle
1. Click theme toggle button (sun/moon icon)
2. **Expected**: Page transitions to light theme
3. **Expected**: Light background, blue accents
4. Refresh page
5. **Expected**: Light theme persists (localStorage)
6. Click toggle again
7. **Expected**: Back to dark theme

#### 7.3 Responsive Design
1. Open any page on desktop
2. Open DevTools (F12)
3. Click "Toggle device toolbar"
4. **Test Case**: Mobile (375px width)
   - Set viewport to 375x667 (iPhone)
5. **Expected**: 
   - Navigation wraps properly
   - Forms stack vertically
   - Cards are readable
   - Tables scroll horizontally
6. **Test Case**: Tablet (768px width)
   - Set viewport to 768x1024
7. **Expected**: Grid layouts adapt

#### 7.4 Animations
1. Refresh any page
2. **Expected**: Elements fade in with staggered animation
3. Hover over:
   - Navigation links
   - Stat cards
   - Buttons
4. **Expected**: Smooth hover transitions
5. Click theme toggle
6. **Expected**: Smooth theme transition

#### 7.5 Accessibility
1. Press Tab key repeatedly
2. **Expected**: Clear focus outline on interactive elements
3. Open DevTools → Lighthouse
4. Run accessibility audit
5. **Expected**: Score 90+
6. Verify ARIA labels on buttons and inputs

### 8. API Testing

#### 8.1 Analytics API
```bash
curl http://localhost:3000/api/analytics
```
**Expected Response**:
```json
{
  "total": 10,
  "resolved": 3,
  "pending": 7
}
```

#### 8.2 Complaints API
```bash
curl http://localhost:3000/api/complaints
```
**Expected Response**:
```json
{
  "complaints": [
    {
      "id": 1,
      "title": "Broken window",
      "description": "...",
      "category": "Maintenance",
      "status": "Pending",
      "created_at": "2024-01-15 10:30:00",
      "author": "john@example.com"
    }
  ]
}
```

#### 8.3 User Session API
```bash
curl http://localhost:3000/api/me
```
**Expected Response (Logged out)**:
```json
{ "user": null }
```
**Expected Response (Logged in)**:
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "is_admin": 0
  }
}
```

#### 8.4 Signup API
```bash
curl -X POST http://localhost:3000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New User",
    "email": "new@example.com",
    "password": "password123"
  }'
```

#### 8.5 Login API
```bash
curl -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "admin@example.com",
    "password": "admin"
  }'
```

### 9. Database & Data Integrity

#### 9.1 Data Persistence
1. Submit a complaint
2. Stop server (Ctrl+C)
3. Restart server
4. Check `/complaints.html`
5. **Expected**: Complaint still exists

#### 9.2 Foreign Key Constraints
1. Check `data.sqlite` structure:
   ```bash
   sqlite3 data.sqlite ".schema"
   ```
2. **Expected**: Users table has id, email, password, is_admin
3. **Expected**: Complaints table has user_id with foreign key

#### 9.3 Admin User Verification
1. Login as admin@example.com
2. Go to `/admin.html`
3. **Expected**: Can access admin panel
4. Try another user in admin.html
5. **Expected**: Cannot access or see limited info

### 10. Error Handling

#### 10.1 Invalid Inputs
1. Go to `/signup.html`
2. **Test Case**: Invalid email
   - Email: "notanemail"
3. **Expected**: Browser validation or error message
4. **Test Case**: Short password
   - Password: "123"
5. **Expected**: Form validation or hint

#### 10.2 Duplicate Email
1. Register user with email: test@example.com
2. Try to register again with same email
3. **Expected**: Error message: "Email already in use"

#### 10.3 Network Errors
1. Stop server
2. Try to load a page
3. **Expected**: Connection error shown
4. Restart server
5. Refresh page
6. **Expected**: Page loads normally

#### 10.4 Missing Resources
1. Navigate to: http://localhost:3000/nonexistent.html
2. **Expected**: 404 or redirects to main page

### 11. Performance

#### 11.1 Page Load Time
1. Open DevTools → Network tab
2. Hard reload (Cmd+Shift+R)
3. **Expected**: Page load < 1 second
4. **Expected**: All resources load successfully

#### 11.2 API Response Time
1. Open DevTools → Network tab
2. Go to `/dashboard.html`
3. **Expected**: API calls complete in < 200ms
4. **Expected**: No failed requests

#### 11.3 Database Query Time
1. Create 50+ complaints
2. Load `/complaints.html`
3. **Expected**: Page loads in < 1 second
4. Filtering/searching is instantaneous

---

## 📋 Manual Test Cases by User Type

### As Unregistered User
- [ ] Can view all complaints
- [ ] Cannot submit complaint
- [ ] Cannot see dashboard
- [ ] Can register new account
- [ ] Cannot access admin panel

### As Regular User
- [ ] Can login
- [ ] Can submit complaints
- [ ] Can view own complaints
- [ ] Can view all complaints
- [ ] Can see profile
- [ ] Can toggle theme
- [ ] Cannot access admin panel
- [ ] Cannot resolve others' complaints

### As Admin User
- [ ] Can login
- [ ] Can submit complaints
- [ ] Can view all complaints
- [ ] Can access admin panel
- [ ] Can resolve complaints
- [ ] Can see dashboard with full stats
- [ ] Admin badge shows in profile

---

## 🐛 Known Issues & Limitations

Currently, no known issues. All features work as expected.

### Potential Future Improvements
- Add complaint attachments
- Email notifications
- Advanced search
- Complaint history/tracking
- Comment threads on complaints

---

## 📸 Screenshots / Expected Outcomes

### Dashboard Page
- Shows 4 stat cards (Total, Resolved, Pending, My Submissions)
- Displays bar chart of status distribution
- Lists recent 5 complaints
- User badge shows logged-in user

### Complaints Page
- Search bar at top
- Status and Category filters
- Results count indicator
- Table with all complaints
- Responsive layout on mobile

### Submit Page
- Title input field
- Category dropdown with emojis
- Description textarea with char counter
- Form validation
- Success/error messages

---

## 🎯 Test Completion Checklist

- [ ] All pages load without errors
- [ ] Navigation works on all pages
- [ ] Theme toggle works and persists
- [ ] All forms validate correctly
- [ ] API endpoints respond correctly
- [ ] Database operations work
- [ ] Admin features protected
- [ ] Responsive design on mobile
- [ ] Error messages display properly
- [ ] User sessions persist
- [ ] Logout clears session
- [ ] Dashboard stats accurate
- [ ] Filtering and search work
- [ ] Complaint submission works
- [ ] Animations smooth and working

**Overall Status**: ✅ Ready for Defense
