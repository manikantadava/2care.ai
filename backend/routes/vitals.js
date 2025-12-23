const express = require('express');
const { dbRun, dbAll } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Add vital reading
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { vitalType, value, unit, recordedDate, notes } = req.body;

        if (!vitalType || !value || !unit || !recordedDate) {
            return res.status(400).json({ error: 'Please provide all required fields' });
        }

        const result = await dbRun(
            `INSERT INTO vitals (user_id, vital_type, value, unit, recorded_date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, vitalType, value, unit, recordedDate, notes || null]
        );

        res.status(201).json({
            message: 'Vital added successfully',
            vital: {
                id: result.lastID,
                vitalType,
                value,
                unit,
                recordedDate
            }
        });
    } catch (error) {
        console.error('Add vital error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get vitals with filters
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { startDate, endDate, vitalType } = req.query;

        let query = 'SELECT * FROM vitals WHERE user_id = ?';
        const params = [req.user.id];

        if (startDate) {
            query += ' AND recorded_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND recorded_date <= ?';
            params.push(endDate);
        }

        if (vitalType) {
            query += ' AND vital_type = ?';
            params.push(vitalType);
        }

        query += ' ORDER BY recorded_date DESC';

        const vitals = await dbAll(query, params);

        res.json({ vitals });
    } catch (error) {
        console.error('Get vitals error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get vitals trends for charts
router.get('/trends', authMiddleware, async (req, res) => {
    try {
        const { vitalType, startDate, endDate } = req.query;

        if (!vitalType) {
            return res.status(400).json({ error: 'vitalType is required' });
        }

        let query = `
      SELECT vital_type, value, unit, recorded_date
      FROM vitals
      WHERE user_id = ? AND vital_type = ?
    `;
        const params = [req.user.id, vitalType];

        if (startDate) {
            query += ' AND recorded_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND recorded_date <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY recorded_date ASC';

        const trends = await dbAll(query, params);

        res.json({ trends });
    } catch (error) {
        console.error('Get trends error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get available vital types for user
router.get('/types', authMiddleware, async (req, res) => {
    try {
        const types = await dbAll(
            'SELECT DISTINCT vital_type FROM vitals WHERE user_id = ? ORDER BY vital_type',
            [req.user.id]
        );

        res.json({ types: types.map(t => t.vital_type) });
    } catch (error) {
        console.error('Get vital types error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
