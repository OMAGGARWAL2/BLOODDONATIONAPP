const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, '..')));


app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
});  


const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-this-12345';
const PORT = process.env.PORT || 5000;

console.log('🔧 Configuration:');
console.log('  MySQL Database:', process.env.DB_NAME || 'blood_donation_db');
console.log('  Port:', PORT);
console.log('  JWT Secret:', JWT_SECRET ? '✅ Loaded' : '❌ Not loaded');

// Auth Middleware - Check if user has valid token
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'No token provided. Please login.' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token. Please login again.' });
    }
};



// Sign Up Route
app.post('/api/auth/signup', async (req, res) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const password = typeof req.body?.password === 'string' ? req.body.password : '';

        if (name.length < 2 || name.length > 255) {
            return res.status(400).json({ message: 'Please enter a name between 2 and 255 characters.' });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }
        if (password.length < 6 || password.length > 72) {
            return res.status(400).json({ message: 'Password must be between 6 and 72 characters.' });
        }
        
        // Check if user already exists
        const [existingUsers] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create new user
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, created_at) VALUES (?, ?, ?, NOW())',
            [name, email, hashedPassword]
        );
        
        const userId = result.insertId;
        
        // Generate token
        const token = jwt.sign({ userId: userId }, JWT_SECRET, { expiresIn: '24h' });
        
        res.status(201).json({
            message: 'User created successfully',
            token,
            user: { id: userId, name: name, email: email }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'An account with this email already exists.' });
        }
        console.error('Error in /api/auth/signup:', error.message);
        res.status(500).json({ message: 'Could not create your account right now. Please try again.' });
    }
});

// Login Route
app.post('/api/auth/login', async (req, res) => {
    try {
        const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        const password = typeof req.body?.password === 'string' ? req.body.password : '';
        if (!email || !password) {
            return res.status(400).json({ message: 'Please enter your email and password.' });
        }
        
        // Find user
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        
        const user = users[0];
        
        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        
        // Generate token
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
        
        res.json({
            message: 'Login successful',
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Error in /api/auth/login:', error.message);
        res.status(500).json({ message: 'Could not log you in right now. Please try again.' });
    }
});

// Verify Token Route (Check if user is logged in)
app.get('/api/auth/verify', authMiddleware, async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ user: users[0] });
    } catch (error) {
        res.status(500).json({ message: 'Error verifying token', error: error.message });
    }
});

// Logout Route (Client-side will remove token)
app.post('/api/auth/logout', (req, res) => {
    res.json({ message: 'Logout successful' });
});

app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email || typeof email !== 'string') {
        return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    res.json({
        message: 'If an account exists for that email, password reset instructions will be sent.'
    });
});

// Contact Route
const contactRoutes = require('./routes/contact');
app.use('/api/contact', contactRoutes);

// Blood Drives Route
const drivesRoutes = require('./routes/drives');
app.use('/api/drives', drivesRoutes);

// Donors Route
const donorsRoutes = require('./routes/donors');
app.use('/api/donors', donorsRoutes);



// Example: Get user profile
app.get('/api/user/profile', authMiddleware, async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ user: users[0] });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
});

// Serve HTML files
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/donation.html'));
});

app.get('/html/:page', (req, res) => {
    res.sendFile(path.join(__dirname, `../html/${req.params.page}`));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/signup.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/login.html'));
});

app.get('/forgot-password', (req, res) => {
    res.sendFile(path.join(__dirname, '../html/forgot-password.html'));
});

function startServer() {
    return app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📁 Serving files from: ${path.join(__dirname, '..')}`);
    });
}

if (require.main === module) {
    startServer();
}

module.exports = app;
module.exports.app = app;
module.exports.startServer = startServer;
