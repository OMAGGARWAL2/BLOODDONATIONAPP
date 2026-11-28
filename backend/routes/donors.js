const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST /api/donors - Register a new donor
router.post('/', async (req, res) => {
  try {
    const { name, email, blood_group, age, gender, location, contact_number, donation_center } = req.body;

    // Validation - donation_center is optional
    if (!name || !email || !blood_group || !age || !gender || !location || !contact_number) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Age validation
    if (age < 18 || age > 65) {
      return res.status(400).json({
        success: false,
        message: 'Age must be between 18 and 65 to donate blood'
      });
    }

    // Save to MySQL database
    const query = `INSERT INTO donors 
      (name, email, blood_group, age, gender, location, contact_number, donation_center, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
    
    const values = [
      name.trim(),
      email.trim(),
      blood_group,
      parseInt(age),
      gender,
      location.trim(),
      contact_number.trim(),
      donation_center || null  // Allow null if no drive selected
    ];

    const [result] = await db.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Thank you for registering as a blood donor!',
      donorId: result.insertId
    });

  } catch (error) {
    console.error('Donor registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register. Please try again later.'
    });
  }
});

// GET /api/donors - Get all donors
router.get('/', async (req, res) => {
  try {
    const { blood_group, location, donation_center } = req.query;
    
    let query = 'SELECT id, name, email, blood_group, age, gender, location, donation_center, status, created_at FROM donors';
    const values = [];
    const conditions = [];

    if (blood_group) {
      conditions.push('blood_group = ?');
      values.push(blood_group);
    }

    if (location) {
      conditions.push('location LIKE ?');
      values.push(`%${location}%`);
    }

    if (donation_center) {
      conditions.push('donation_center LIKE ?');
      values.push(`%${donation_center}%`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    const [results] = await db.query(query, values);
    
    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error fetching donors:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donors'
    });
  }
});

// GET /api/donors/stats - Get donor statistics
router.get('/stats', async (req, res) => {
  try {
    const [bloodGroupStats] = await db.query(`
      SELECT blood_group, COUNT(*) as count 
      FROM donors 
      GROUP BY blood_group 
      ORDER BY count DESC
    `);

    const [centerStats] = await db.query(`
      SELECT donation_center, COUNT(*) as count 
      FROM donors 
      GROUP BY donation_center 
      ORDER BY count DESC 
      LIMIT 10
    `);

    const [totalDonors] = await db.query('SELECT COUNT(*) as total FROM donors');

    res.status(200).json({
      success: true,
      data: {
        totalDonors: totalDonors[0].total,
        byBloodGroup: bloodGroupStats,
        byCenter: centerStats
      }
    });
  } catch (error) {
    console.error('Error fetching donor stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics'
    });
  }
});

// GET /api/donors/:id - Get single donor
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM donors WHERE id = ?';
    const [results] = await db.query(query, [id]);
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: results[0]
    });
  } catch (error) {
    console.error('Error fetching donor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donor'
    });
  }
});

module.exports = router;
