const express = require('express');
const { dbRun, dbGet, dbAll } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Grant access to a report
router.post('/grant', authMiddleware, async (req, res) => {
    try {
        const { reportId, sharedWithEmail, accessRole } = req.body;

        if (!reportId || !sharedWithEmail) {
            return res.status(400).json({ error: 'Please provide reportId and sharedWithEmail' });
        }

        // Verify user owns the report
        const report = await dbGet(
            'SELECT * FROM health_reports WHERE id = ? AND user_id = ?',
            [reportId, req.user.id]
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found or you do not own this report' });
        }

        // Check if shared user exists
        const sharedUser = await dbGet('SELECT id FROM users WHERE email = ?', [sharedWithEmail]);

        // Check if access already granted
        const existingAccess = await dbGet(
            'SELECT * FROM report_access WHERE report_id = ? AND shared_with_email = ?',
            [reportId, sharedWithEmail]
        );

        if (existingAccess) {
            return res.status(400).json({ error: 'Access already granted to this user' });
        }

        const result = await dbRun(
            `INSERT INTO report_access (report_id, owner_id, shared_with_email, shared_with_user_id, access_role)
       VALUES (?, ?, ?, ?, ?)`,
            [reportId, req.user.id, sharedWithEmail, sharedUser?.id || null, accessRole || 'viewer']
        );

        res.status(201).json({
            message: 'Access granted successfully',
            access: {
                id: result.lastID,
                reportId,
                sharedWithEmail,
                accessRole: accessRole || 'viewer'
            }
        });
    } catch (error) {
        console.error('Grant access error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get reports shared with current user
router.get('/shared-with-me', authMiddleware, async (req, res) => {
    try {
        const sharedReports = await dbAll(
            `SELECT hr.*, ra.access_role, ra.granted_at, u.name as owner_name, u.email as owner_email
       FROM health_reports hr
       JOIN report_access ra ON hr.id = ra.report_id
       JOIN users u ON hr.user_id = u.id
       WHERE ra.shared_with_user_id = ?
       ORDER BY ra.granted_at DESC`,
            [req.user.id]
        );

        res.json({ sharedReports });
    } catch (error) {
        console.error('Get shared reports error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get users who have access to a specific report (owner only)
router.get('/report/:reportId', authMiddleware, async (req, res) => {
    try {
        // Verify user owns the report
        const report = await dbGet(
            'SELECT * FROM health_reports WHERE id = ? AND user_id = ?',
            [req.params.reportId, req.user.id]
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found or you do not own this report' });
        }

        const accessList = await dbAll(
            `SELECT ra.*, u.name as shared_with_name
       FROM report_access ra
       LEFT JOIN users u ON ra.shared_with_user_id = u.id
       WHERE ra.report_id = ?
       ORDER BY ra.granted_at DESC`,
            [req.params.reportId]
        );

        res.json({ accessList });
    } catch (error) {
        console.error('Get access list error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Revoke access (owner only)
router.delete('/:accessId', authMiddleware, async (req, res) => {
    try {
        // Verify user owns the report
        const access = await dbGet(
            'SELECT * FROM report_access WHERE id = ? AND owner_id = ?',
            [req.params.accessId, req.user.id]
        );

        if (!access) {
            return res.status(404).json({ error: 'Access record not found or you do not have permission' });
        }

        await dbRun('DELETE FROM report_access WHERE id = ?', [req.params.accessId]);

        res.json({ message: 'Access revoked successfully' });
    } catch (error) {
        console.error('Revoke access error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
