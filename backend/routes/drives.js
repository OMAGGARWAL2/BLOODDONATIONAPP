const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST /api/drives - Save blood drive to MySQL database
router.post('/', async (req, res) => {
  try {
    const { orgName, contactPerson, email, phone, address, city, date, time, expected } = req.body;

    // Validation
    if (!orgName) {
      return res.status(400).json({
        success: false,
        message: 'Organization name is required'
      });
    }

    // Save to MySQL database
    const query = `INSERT INTO blood_drives 
      (org_name, contact_person, email, phone, address, city, drive_date, drive_time, expected_donors, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
    
    const values = [
      orgName.trim(),
      contactPerson ? contactPerson.trim() : null,
      email ? email.trim() : null,
      phone ? phone.trim() : null,
      address ? address.trim() : null,
      city ? city.trim() : null,
      date || null,
      time || null,
      expected ? parseInt(expected) : null
    ];

    const [result] = await db.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Blood drive submitted successfully!',
      driveId: result.insertId
    });

  } catch (error) {
    console.error('Blood drive submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit blood drive. Please try again later.'
    });
  }
});

// GET /api/drives - Get all blood drives
router.get('/', async (req, res) => {
  try {
    const { city, status } = req.query;
    
    let query = 'SELECT * FROM blood_drives';
    const values = [];
    const conditions = [];

    if (city) {
      conditions.push('city LIKE ?');
      values.push(`%${city}%`);
    }

    if (status) {
      conditions.push('status = ?');
      values.push(status);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY drive_date DESC, created_at DESC';

    const [results] = await db.query(query, values);
    
    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error fetching blood drives:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood drives'
    });
  }
});

// GET /api/drives/upcoming - Get upcoming blood drives
router.get('/upcoming', async (req, res) => {
  try {
    const query = `SELECT * FROM blood_drives 
      WHERE drive_date >= CURDATE() AND status IN ('pending', 'approved')
      ORDER BY drive_date ASC`;
    
    const [results] = await db.query(query);
    
    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    console.error('Error fetching upcoming drives:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch upcoming drives'
    });
  }
});

// GET /api/drives/:id - Get single blood drive
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM blood_drives WHERE id = ?';
    const [results] = await db.query(query, [id]);
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Blood drive not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: results[0]
    });
  } catch (error) {
    console.error('Error fetching blood drive:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood drive'
    });
  }
});

module.exports = router;
