# Authentication & Database SQL Queries

## Run these queries in MySQL Workbench

---

## Step 1: Create Database

```sql
CREATE DATABASE IF NOT EXISTS blood_donation;
USE blood_donation;
```

---

## Step 2: Create Users Table (for Signup/Login)

**Form Fields:**
- name (Full name)
- email (Email)
- password (Password - stored as hash)

```sql
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);
```

---

## Step 3: Create Contacts Table (for Contact Us Page)

**Form Fields:**
- name (Name)
- email (Email)
- subject (Subject)
- message (Message)

```sql
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('new', 'read', 'replied') DEFAULT 'new',
    INDEX idx_email (email),
    INDEX idx_status (status)
);
```

---

## Step 4: Create Donors Table (for Donate Now Form)

**Form Fields:**
- name (Full Name)
- email (Email)
- blood_group (Blood Group)
- age (Age)
- gender (Gender)
- location (Location)
- contact_number (Contact Number)
- donation_center (Preferred Donation Center)

```sql
CREATE TABLE IF NOT EXISTS donors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(10) NOT NULL,
    location VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    donation_center VARCHAR(255) NOT NULL,
    status ENUM('registered', 'verified', 'donated') DEFAULT 'registered',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_blood_group (blood_group),
    INDEX idx_location (location),
    INDEX idx_donation_center (donation_center)
);
```

---

## Step 5: Create Blood Drives Table (for Host a Blood Drive)

**Form Fields:**
- orgName (Organization Name)
- contactPerson (Contact Person)
- email (Email)
- phone (Phone Number)
- address (Address)
- city (City)
- date (Date)
- time (Time)
- expected (Expected Number of Donors)

```sql
CREATE TABLE IF NOT EXISTS blood_drives (
    id INT AUTO_INCREMENT PRIMARY KEY,
    org_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    address VARCHAR(500),
    city VARCHAR(100),
    drive_date DATE,
    drive_time TIME,
    expected_donors INT,
    status ENUM('pending', 'approved', 'completed', 'cancelled') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_city (city),
    INDEX idx_date (drive_date),
    INDEX idx_status (status)
);
```

---

## Step 6: Verify Tables Created

```sql
SHOW TABLES;
```

Expected output:
```
+---------------------------+
| Tables_in_blood_donation  |
+---------------------------+
| blood_drives              |
| contacts                  |
| donors                    |
| users                     |
+---------------------------+
```

---

## Step 7: Check Table Structures

```sql
DESCRIBE users;
DESCRIBE contacts;
DESCRIBE donors;
DESCRIBE blood_drives;
```

---

## 🚀 Copy-Paste ALL Queries at Once

```sql
-- =============================================
-- Run this entire block in MySQL Workbench
-- =============================================

CREATE DATABASE IF NOT EXISTS blood_donation;
USE blood_donation;

-- Users Table (Signup/Login)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Contacts Table (Contact Us Page)
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('new', 'read', 'replied') DEFAULT 'new',
    INDEX idx_email (email),
    INDEX idx_status (status)
);

-- Donors Table (Donate Now Form)
CREATE TABLE IF NOT EXISTS donors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    blood_group VARCHAR(5) NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(10) NOT NULL,
    location VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL,
    donation_center VARCHAR(255) NOT NULL,
    status ENUM('registered', 'verified', 'donated') DEFAULT 'registered',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_blood_group (blood_group),
    INDEX idx_location (location),
    INDEX idx_donation_center (donation_center)
);

-- Blood Drives Table (Host a Blood Drive)
CREATE TABLE IF NOT EXISTS blood_drives (
    id INT AUTO_INCREMENT PRIMARY KEY,
    org_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    address VARCHAR(500),
    city VARCHAR(100),
    drive_date DATE,
    drive_time TIME,
    expected_donors INT,
    status ENUM('pending', 'approved', 'completed', 'cancelled') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_city (city),
    INDEX idx_date (drive_date),
    INDEX idx_status (status)
);

-- Verify
SHOW TABLES;
```

---

## Useful Queries

### View All Users
```sql
SELECT id, name, email, created_at FROM users;
```

### View All Contacts
```sql
SELECT * FROM contacts ORDER BY created_at DESC;
```

### View All Blood Drives
```sql
SELECT * FROM blood_drives ORDER BY drive_date DESC;
```

### Count Records
```sql
SELECT 
    (SELECT COUNT(*) FROM users) AS total_users,
    (SELECT COUNT(*) FROM contacts) AS total_contacts,
    (SELECT COUNT(*) FROM donors) AS total_donors,
    (SELECT COUNT(*) FROM blood_drives) AS total_drives;
```

### Find Drives by City
```sql
SELECT * FROM blood_drives WHERE city = 'Chandigarh';
```

### Upcoming Drives
```sql
SELECT * FROM blood_drives WHERE drive_date >= CURDATE() ORDER BY drive_date;
```

### View Donors by Blood Group
```sql
SELECT * FROM donors WHERE blood_group = 'O+';
```

### View Donors by Donation Center
```sql
SELECT * FROM donors WHERE donation_center LIKE '%PGI%';
```

---

## Form Field Mapping

### Signup Page → users table
| Form Field | Database Column |
|------------|-----------------|
| name | name |
| email | email (unique) |
| password | password (hashed) |

### Login Page → users table
| Form Field | Database Column |
|------------|-----------------|
| email | email |
| password | password |

### Contact Us Page → contacts table
| Form Field | Database Column |
|------------|-----------------|
| name | name |
| email | email |
| subject | subject |
| message | message |

### Donate Now Page → donors table
| Form Field | Database Column |
|------------|-----------------|
| name | name |
| email | email |
| blood_group | blood_group |
| age | age |
| gender | gender |
| location | location |
| contact_number | contact_number |
| donation_center | donation_center |

### Host a Blood Drive → blood_drives table
| Form Field | Database Column |
|------------|-----------------|
| orgName | org_name |
| contactPerson | contact_person |
| email | email |
| phone | phone |
| address | address |
| city | city |
| date | drive_date |
| time | drive_time |
| expected | expected_donors |

---

## API Endpoints

| Method | Endpoint | Description | Table |
|--------|----------|-------------|-------|
| POST | `/api/auth/signup` | Register new user | users |
| POST | `/api/auth/login` | Login user | users |
| GET | `/api/auth/verify` | Verify token | users |
| POST | `/api/contact` | Submit contact form | contacts |
| POST | `/api/donors` | Register as donor | donors |
| GET | `/api/donors` | Get all donors | donors |
| POST | `/api/drives` | Submit blood drive | blood_drives |
| GET | `/api/drives` | Get all drives | blood_drives |

---

## After Running Queries

1. ✅ Run all SQL queries in MySQL Workbench
2. ✅ Start backend: `node backend/server.js`
3. ✅ Start frontend: `cd react-app && npm run dev`
4. ✅ Test signup at: http://localhost:5173/signup
5. ✅ Test login at: http://localhost:5173/login
6. ✅ Test contact at: http://localhost:5173/contact
7. ✅ Test donate now at: http://localhost:5173/donor-register
8. ✅ Test host drive from Home page
7. ✅ Test host drive from Home page
