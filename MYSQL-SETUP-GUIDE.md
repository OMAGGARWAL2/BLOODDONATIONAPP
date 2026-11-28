# MySQL Setup Guide for Blood Donation Portal

## What Changed:
- ✅ Removed Nodemailer email service
- ✅ Added MySQL database for contact form storage
- ✅ Installed mysql2 package
- ✅ Created database configuration
- ✅ Updated contact route to save data to MySQL

---

## Step-by-Step Setup Instructions:

### Step 1: Open MySQL Workbench
1. Launch MySQL Workbench on your computer
2. Connect to your local MySQL server (usually root user)

### Step 2: Run SQL Queries
1. Open the file: `database/setup_mysql.sql`
2. Copy and paste the following queries into MySQL Workbench:

```sql
-- Create Database
CREATE DATABASE IF NOT EXISTS blood_donation_db;

-- Use the database
USE blood_donation_db;

-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(500) NOT NULL,
  message TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('new', 'read', 'replied') DEFAULT 'new',
  INDEX idx_email (email),
  INDEX idx_created_at (created_at),
  INDEX idx_status (status)
);

-- Verify table creation
DESCRIBE contacts;
```

3. Click "Execute" (⚡ icon) or press Ctrl+Shift+Enter
4. You should see: "1 row(s) affected" for each query

### Step 3: Configure Database Connection
1. Open `.env` file in the root directory
2. Update MySQL credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=blood_donation_db
```

⚠️ **IMPORTANT:** Replace `your_mysql_password_here` with your actual MySQL root password!

### Step 4: Test Database Connection
1. Start your backend server:
```powershell
cd backend
node server.js
```

2. Look for this message:
```
✅ MySQL Database Connected Successfully
```

If you see this, you're all set! ✅

If you see an error ❌:
- Check your MySQL password in `.env`
- Make sure MySQL server is running
- Verify the database name is correct

### Step 5: Test Contact Form
1. Start both servers:
```powershell
cd react-app
npm run dev
```

2. Go to Contact page: http://localhost:3000/contact
3. Fill out the form and submit
4. Check MySQL Workbench:
```sql
SELECT * FROM contacts ORDER BY created_at DESC;
```

You should see your message stored in the database! 🎉

---

## View Contact Messages

### In MySQL Workbench:
```sql
-- View all messages
SELECT * FROM contacts ORDER BY created_at DESC;

-- View only new messages
SELECT * FROM contacts WHERE status = 'new';

-- Count total messages
SELECT COUNT(*) as total FROM contacts;
```

### Using API (optional):
- GET http://localhost:5000/api/contact
- This will return all contact messages as JSON

---

## Table Structure:

| Column     | Type        | Description                          |
|------------|-------------|--------------------------------------|
| id         | INT         | Auto-increment primary key           |
| name       | VARCHAR     | Sender's name                        |
| email      | VARCHAR     | Sender's email                       |
| subject    | VARCHAR     | Message subject                      |
| message    | TEXT        | Full message content                 |
| created_at | DATETIME    | When message was submitted           |
| status     | ENUM        | new/read/replied (for tracking)      |

---

## Troubleshooting:

### Error: "Access denied for user"
**Solution:** Update DB_PASSWORD in .env file with correct MySQL password

### Error: "Unknown database 'blood_donation_db'"
**Solution:** Run the CREATE DATABASE query in MySQL Workbench

### Error: "Table 'contacts' doesn't exist"
**Solution:** Run the CREATE TABLE query in MySQL Workbench

### Error: "Cannot find module 'mysql2'"
**Solution:** 
```powershell
cd backend
npm install mysql2
```

---

## File Changes Summary:

### Created:
- `backend/config/db.js` - MySQL connection configuration
- `database/setup_mysql.sql` - SQL queries for database setup

### Modified:
- `backend/routes/contact.js` - Now saves to MySQL instead of sending email
- `.env` - Added MySQL configuration variables

### Deleted (you can remove):
- `backend/services/emailService.js` - No longer needed
- Email configuration from `.env` - Replaced with MySQL config

---

## Next Steps (Optional):

1. **Create Admin Panel** to view messages
2. **Add status updates** (mark messages as read/replied)
3. **Add email notifications** when new message arrives (using MySQL triggers)
4. **Export messages** to CSV for reporting

---

## Need Help?
If you encounter any issues:
1. Check MySQL Workbench connection
2. Verify database and table exist
3. Check .env file credentials
4. Look at server console for error messages
