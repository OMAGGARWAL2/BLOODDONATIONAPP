-- ============================================
-- SQL QUERIES FOR MYSQL WORKBENCH
-- Blood Donation Portal - Contact Form Database
-- ============================================

-- Step 1: Create Database
CREATE DATABASE IF NOT EXISTS blood_donation_db;

-- Step 2: Use the database
USE blood_donation_db;

-- Step 3: Create users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
);

-- Step 4: Create contacts table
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

-- Step 5: Verify table creation
DESCRIBE users;
DESCRIBE contacts;

-- Step 6: Test query - Insert sample data (optional)
INSERT INTO contacts (name, email, subject, message) 
VALUES ('Test User', 'test@example.com', 'Test Subject', 'This is a test message');

-- Step 7: View all users and contacts
SELECT * FROM users ORDER BY created_at DESC;
SELECT * FROM contacts ORDER BY created_at DESC;

-- ============================================
-- USEFUL QUERIES FOR ADMINISTRATION
-- ============================================

-- View only new messages
SELECT * FROM contacts WHERE status = 'new' ORDER BY created_at DESC;

-- Count total messages
SELECT COUNT(*) as total_messages FROM contacts;

-- Count messages by status
SELECT status, COUNT(*) as count 
FROM contacts 
GROUP BY status;

-- Search by email
SELECT * FROM contacts WHERE email LIKE '%example.com%';

-- Mark message as read
UPDATE contacts SET status = 'read' WHERE id = 1;

-- Delete old test messages (older than 30 days)
DELETE FROM contacts WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY) AND status = 'replied';

-- Get recent messages (last 7 days)
SELECT * FROM contacts 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
ORDER BY created_at DESC;

-- ============================================
-- BACKUP AND MAINTENANCE
-- ============================================

-- Create backup of contacts table
CREATE TABLE contacts_backup AS SELECT * FROM contacts;

-- Drop table (use carefully!)
-- DROP TABLE IF EXISTS contacts;
