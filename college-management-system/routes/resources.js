const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/resources';
    fs.mkdir(uploadPath, { recursive: true }).then(() => {
      cb(null, uploadPath);
    }).catch(err => {
      cb(err, null);
    });
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common document types
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, TXT, and image files are allowed.'), false);
    }
  }
});

// @route   GET /api/resources
// @desc    Get all academic resources
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { type, department, semester, academic_year, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT r.*, u.name as uploaded_by_name
      FROM academic_resources r
      LEFT JOIN users u ON r.uploaded_by = u.id
      WHERE 1=1
    `;
    
    const queryParams = [];

    if (type && type !== 'all') {
      query += ' AND r.resource_type = ?';
      queryParams.push(type);
    }

    if (department && department !== 'all') {
      query += ' AND r.department = ?';
      queryParams.push(department);
    }

    if (semester && semester !== 'all') {
      query += ' AND r.semester = ?';
      queryParams.push(semester);
    }

    if (academic_year && academic_year !== 'all') {
      query += ' AND r.academic_year = ?';
      queryParams.push(academic_year);
    }

    query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [resources] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM academic_resources r WHERE 1=1';
    const countParams = [];

    if (type && type !== 'all') {
      countQuery += ' AND r.resource_type = ?';
      countParams.push(type);
    }

    if (department && department !== 'all') {
      countQuery += ' AND r.department = ?';
      countParams.push(department);
    }

    if (semester && semester !== 'all') {
      countQuery += ' AND r.semester = ?';
      countParams.push(semester);
    }

    if (academic_year && academic_year !== 'all') {
      countQuery += ' AND r.academic_year = ?';
      countParams.push(academic_year);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      status: 'success',
      data: {
        resources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get resources error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch resources'
    });
  }
});

// @route   GET /api/resources/:id
// @desc    Get single resource by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [resources] = await pool.execute(
      `SELECT r.*, u.name as uploaded_by_name
       FROM academic_resources r
       LEFT JOIN users u ON r.uploaded_by = u.id
       WHERE r.id = ?`,
      [id]
    );

    if (resources.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    res.json({
      status: 'success',
      data: { resource: resources[0] }
    });
  } catch (error) {
    console.error('Get resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch resource'
    });
  }
});

// @route   POST /api/resources
// @desc    Upload new academic resource (Admin only)
// @access  Private (Admin)
router.post('/', [
  authenticateToken,
  requireAdmin,
  upload.single('file'),
  body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description too long'),
  body('resource_type').isIn(['timetable', 'syllabus', 'exam_schedule', 'result', 'other']).withMessage('Invalid resource type'),
  body('department').trim().isLength({ min: 2, max: 100 }).withMessage('Department is required'),
  body('semester').optional().trim().isLength({ max: 20 }).withMessage('Semester too long'),
  body('academic_year').optional().trim().isLength({ max: 20 }).withMessage('Academic year too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'File is required'
      });
    }

    const {
      title,
      description,
      resource_type,
      department,
      semester,
      academic_year
    } = req.body;

    const file_path = req.file.path;
    const file_name = req.file.originalname;
    const file_size = req.file.size;

    // Create resource record
    const [result] = await pool.execute(
      `INSERT INTO academic_resources (title, description, resource_type, department, 
                                      file_path, file_name, file_size, semester, academic_year, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, resource_type, department, file_path, file_name, file_size, semester, academic_year, req.user.id]
    );

    // Get the created resource
    const [newResource] = await pool.execute(
      `SELECT r.*, u.name as uploaded_by_name
       FROM academic_resources r
       LEFT JOIN users u ON r.uploaded_by = u.id
       WHERE r.id = ?`,
      [result.insertId]
    );

    // Send notification to students
    const [students] = await pool.execute(
      'SELECT id FROM users WHERE role = "student" AND is_active = TRUE'
    );

    for (const student of students) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, ?)`,
        [student.id, 'New Academic Resource', `New ${resource_type} "${title}" has been uploaded.`, 'info']
      );
    }

    // Emit real-time notification
    if (req.io) {
      req.io.emit('new-resource', {
        resource: newResource[0],
        message: `New ${resource_type} "${title}" has been uploaded.`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Resource uploaded successfully',
      data: { resource: newResource[0] }
    });
  } catch (error) {
    console.error('Upload resource error:', error);
    
    // Clean up uploaded file if database operation failed
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up uploaded file:', unlinkError);
      }
    }

    res.status(500).json({
      status: 'error',
      message: 'Failed to upload resource'
    });
  }
});

// @route   GET /api/resources/:id/download
// @desc    Download resource file
// @access  Public
router.get('/:id/download', async (req, res) => {
  try {
    const { id } = req.params;

    const [resources] = await pool.execute(
      'SELECT file_path, file_name FROM academic_resources WHERE id = ?',
      [id]
    );

    if (resources.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    const resource = resources[0];

    // Check if file exists
    try {
      await fs.access(resource.file_path);
    } catch (error) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found on server'
      });
    }

    res.download(resource.file_path, resource.file_name);
  } catch (error) {
    console.error('Download resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to download resource'
    });
  }
});

// @route   PUT /api/resources/:id
// @desc    Update resource (Admin only)
// @access  Private (Admin)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('title').optional().trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description too long'),
  body('resource_type').optional().isIn(['timetable', 'syllabus', 'exam_schedule', 'result', 'other']).withMessage('Invalid resource type'),
  body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department is required'),
  body('semester').optional().trim().isLength({ max: 20 }).withMessage('Semester too long'),
  body('academic_year').optional().trim().isLength({ max: 20 }).withMessage('Academic year too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateFields = req.body;

    // Check if resource exists
    const [existingResources] = await pool.execute(
      'SELECT * FROM academic_resources WHERE id = ?',
      [id]
    );

    if (existingResources.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    // Build dynamic update query
    const updateFieldsList = [];
    const updateValues = [];

    Object.keys(updateFields).forEach(key => {
      if (updateFields[key] !== undefined) {
        updateFieldsList.push(`${key} = ?`);
        updateValues.push(updateFields[key]);
      }
    });

    if (updateFieldsList.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'No fields to update'
      });
    }

    updateFieldsList.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(id);

    await pool.execute(
      `UPDATE academic_resources SET ${updateFieldsList.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated resource
    const [updatedResource] = await pool.execute(
      `SELECT r.*, u.name as uploaded_by_name
       FROM academic_resources r
       LEFT JOIN users u ON r.uploaded_by = u.id
       WHERE r.id = ?`,
      [id]
    );

    res.json({
      status: 'success',
      message: 'Resource updated successfully',
      data: { resource: updatedResource[0] }
    });
  } catch (error) {
    console.error('Update resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update resource'
    });
  }
});

// @route   DELETE /api/resources/:id
// @desc    Delete resource (Admin only)
// @access  Private (Admin)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if resource exists
    const [existingResources] = await pool.execute(
      'SELECT * FROM academic_resources WHERE id = ?',
      [id]
    );

    if (existingResources.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    const resource = existingResources[0];

    // Delete file from filesystem
    try {
      await fs.unlink(resource.file_path);
    } catch (error) {
      console.error('Failed to delete file:', error);
      // Continue with database deletion even if file deletion fails
    }

    // Delete from database
    await pool.execute('DELETE FROM academic_resources WHERE id = ?', [id]);

    res.json({
      status: 'success',
      message: 'Resource deleted successfully'
    });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete resource'
    });
  }
});

module.exports = router;
