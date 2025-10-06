const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/notices
// @desc    Get all notices
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { priority, target_audience, department, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT n.*, u.name as created_by_name
      FROM notices n
      LEFT JOIN users u ON n.created_by = u.id
      WHERE n.is_active = TRUE
    `;
    
    const queryParams = [];

    if (priority && priority !== 'all') {
      query += ' AND n.priority = ?';
      queryParams.push(priority);
    }

    if (target_audience && target_audience !== 'all') {
      query += ' AND n.target_audience = ?';
      queryParams.push(target_audience);
    }

    if (department && department !== 'all') {
      query += ' AND (n.department = ? OR n.department IS NULL)';
      queryParams.push(department);
    }

    query += ' ORDER BY n.priority DESC, n.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [notices] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM notices n WHERE n.is_active = TRUE';
    const countParams = [];

    if (priority && priority !== 'all') {
      countQuery += ' AND n.priority = ?';
      countParams.push(priority);
    }

    if (target_audience && target_audience !== 'all') {
      countQuery += ' AND n.target_audience = ?';
      countParams.push(target_audience);
    }

    if (department && department !== 'all') {
      countQuery += ' AND (n.department = ? OR n.department IS NULL)';
      countParams.push(department);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      status: 'success',
      data: {
        notices,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get notices error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch notices'
    });
  }
});

// @route   GET /api/notices/:id
// @desc    Get single notice by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [notices] = await pool.execute(
      `SELECT n.*, u.name as created_by_name
       FROM notices n
       LEFT JOIN users u ON n.created_by = u.id
       WHERE n.id = ? AND n.is_active = TRUE`,
      [id]
    );

    if (notices.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found'
      });
    }

    res.json({
      status: 'success',
      data: { notice: notices[0] }
    });
  } catch (error) {
    console.error('Get notice error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch notice'
    });
  }
});

// @route   POST /api/notices
// @desc    Create new notice (Admin only)
// @access  Private (Admin)
router.post('/', [
  authenticateToken,
  requireAdmin,
  body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('priority').isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('target_audience').isIn(['all', 'students', 'admin']).withMessage('Invalid target audience'),
  body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department must be 2-100 characters')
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

    const { title, content, priority, target_audience, department } = req.body;

    // Create notice
    const [result] = await pool.execute(
      `INSERT INTO notices (title, content, priority, target_audience, department, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, content, priority, target_audience, department, req.user.id]
    );

    // Get the created notice
    const [newNotice] = await pool.execute(
      `SELECT n.*, u.name as created_by_name
       FROM notices n
       LEFT JOIN users u ON n.created_by = u.id
       WHERE n.id = ?`,
      [result.insertId]
    );

    // Send notifications to target audience
    let targetUsers = [];
    
    if (target_audience === 'all') {
      const [allUsers] = await pool.execute(
        'SELECT id FROM users WHERE is_active = TRUE'
      );
      targetUsers = allUsers;
    } else if (target_audience === 'students') {
      const [students] = await pool.execute(
        'SELECT id FROM users WHERE role = "student" AND is_active = TRUE'
      );
      targetUsers = students;
    } else if (target_audience === 'admin') {
      const [admins] = await pool.execute(
        'SELECT id FROM users WHERE role = "admin" AND is_active = TRUE'
      );
      targetUsers = admins;
    }

    // Filter by department if specified
    if (department) {
      const [deptUsers] = await pool.execute(
        'SELECT id FROM users WHERE department = ? AND is_active = TRUE',
        [department]
      );
      targetUsers = targetUsers.filter(user => 
        deptUsers.some(deptUser => deptUser.id === user.id)
      );
    }

    // Create notifications
    for (const user of targetUsers) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, ?)`,
        [user.id, `New Notice: ${title}`, content.substring(0, 100) + '...', priority]
      );
    }

    // Emit real-time notification
    if (req.io) {
      req.io.emit('new-notice', {
        notice: newNotice[0],
        message: `New notice: ${title}`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Notice created successfully',
      data: { notice: newNotice[0] }
    });
  } catch (error) {
    console.error('Create notice error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create notice'
    });
  }
});

// @route   PUT /api/notices/:id
// @desc    Update notice (Admin only)
// @access  Private (Admin)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('title').optional().trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('content').optional().trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('target_audience').optional().isIn(['all', 'students', 'admin']).withMessage('Invalid target audience'),
  body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department must be 2-100 characters'),
  body('is_active').optional().isBoolean().withMessage('is_active must be boolean')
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

    // Check if notice exists
    const [existingNotices] = await pool.execute(
      'SELECT * FROM notices WHERE id = ?',
      [id]
    );

    if (existingNotices.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found'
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
      `UPDATE notices SET ${updateFieldsList.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated notice
    const [updatedNotice] = await pool.execute(
      `SELECT n.*, u.name as created_by_name
       FROM notices n
       LEFT JOIN users u ON n.created_by = u.id
       WHERE n.id = ?`,
      [id]
    );

    res.json({
      status: 'success',
      message: 'Notice updated successfully',
      data: { notice: updatedNotice[0] }
    });
  } catch (error) {
    console.error('Update notice error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update notice'
    });
  }
});

// @route   DELETE /api/notices/:id
// @desc    Delete notice (Admin only)
// @access  Private (Admin)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if notice exists
    const [existingNotices] = await pool.execute(
      'SELECT * FROM notices WHERE id = ?',
      [id]
    );

    if (existingNotices.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Notice not found'
      });
    }

    // Soft delete (set is_active to false)
    await pool.execute(
      'UPDATE notices SET is_active = FALSE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    console.error('Delete notice error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete notice'
    });
  }
});

module.exports = router;
