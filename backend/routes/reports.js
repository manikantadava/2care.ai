const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { dbRun, dbGet, dbAll } = require('../config/database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and image files are allowed'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload health report
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { title, reportType, reportDate, vitals, notes } = req.body;

        if (!title || !reportType || !reportDate) {
            // Delete uploaded file if validation fails
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ error: 'Please provide all required fields' });
        }

        const result = await dbRun(
            `INSERT INTO health_reports (user_id, title, report_type, report_date, file_path, file_name, file_type, vitals, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                title,
                reportType,
                reportDate,
                req.file.path,
                req.file.originalname,
                req.file.mimetype,
                vitals || null,
                notes || null
            ]
        );

        res.status(201).json({
            message: 'Report uploaded successfully',
            report: {
                id: result.lastID,
                title,
                reportType,
                reportDate,
                fileName: req.file.originalname
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        if (req.file) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: 'Server error during upload' });
    }
});

// Get all reports for user with filters
router.get('/', authMiddleware, async (req, res) => {
    try {
        const { startDate, endDate, reportType, vitalType } = req.query;

        let query = `
      SELECT hr.*, 
             CASE WHEN hr.user_id = ? THEN 'owner' ELSE 'viewer' END as access_role
      FROM health_reports hr
      LEFT JOIN report_access ra ON hr.id = ra.report_id
      WHERE (hr.user_id = ? OR ra.shared_with_user_id = ?)
    `;

        const params = [req.user.id, req.user.id, req.user.id];

        if (startDate) {
            query += ' AND hr.report_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND hr.report_date <= ?';
            params.push(endDate);
        }

        if (reportType) {
            query += ' AND hr.report_type = ?';
            params.push(reportType);
        }

        if (vitalType) {
            query += ' AND hr.vitals LIKE ?';
            params.push(`%${vitalType}%`);
        }

        query += ' ORDER BY hr.report_date DESC';

        const reports = await dbAll(query, params);

        res.json({ reports });
    } catch (error) {
        console.error('Get reports error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Get single report
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const report = await dbGet(
            `SELECT hr.*, 
              CASE WHEN hr.user_id = ? THEN 'owner' ELSE 'viewer' END as access_role
       FROM health_reports hr
       LEFT JOIN report_access ra ON hr.id = ra.report_id
       WHERE hr.id = ? AND (hr.user_id = ? OR ra.shared_with_user_id = ?)`,
            [req.user.id, req.params.id, req.user.id, req.user.id]
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found or access denied' });
        }

        res.json({ report });
    } catch (error) {
        console.error('Get report error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Download report file
router.get('/:id/download', authMiddleware, async (req, res) => {
    try {
        const report = await dbGet(
            `SELECT hr.* FROM health_reports hr
       LEFT JOIN report_access ra ON hr.id = ra.report_id
       WHERE hr.id = ? AND (hr.user_id = ? OR ra.shared_with_user_id = ?)`,
            [req.params.id, req.user.id, req.user.id]
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found or access denied' });
        }

        if (!fs.existsSync(report.file_path)) {
            return res.status(404).json({ error: 'File not found on server' });
        }

        res.download(report.file_path, report.file_name);
    } catch (error) {
        console.error('Download error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Delete report (owner only)
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const report = await dbGet(
            'SELECT * FROM health_reports WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (!report) {
            return res.status(404).json({ error: 'Report not found or you do not have permission' });
        }

        // Delete file from filesystem
        if (fs.existsSync(report.file_path)) {
            fs.unlinkSync(report.file_path);
        }

        // Delete from database (cascade will handle report_access)
        await dbRun('DELETE FROM health_reports WHERE id = ?', [req.params.id]);

        res.json({ message: 'Report deleted successfully' });
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
