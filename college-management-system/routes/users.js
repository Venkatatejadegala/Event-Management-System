const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { role, department, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, name, email, role, department, student_id, phone, avatar, is_active, created_at
      FROM users
      WHERE 1=1
    `;
    
    const queryParams = [];

    if (role && role !== 'all') {
      query += ' AND role = ?';
      queryParams.push(role);
    }

    if (department && department !== 'all') {
      query += ' AND department = ?';
      queryParams.push(department);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [users] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    const countParams = [];

    if (role && role !== 'all') {
      countQuery += ' AND role = ?';
      countParams.push(role);
    }

    if (department && department !== 'all') {
      countQuery += ' AND department = ?';
      countParams.push(department);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      status: 'success',
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch users'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user can access this profile
    if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const [users] = await pool.execute(
      `SELECT id, name, email, role, department, student_id, phone, avatar, is_active, created_at
       FROM users WHERE id = ?`,
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const user = users[0];

    // Get user statistics
    const [eventStats] = await pool.execute(
      `SELECT 
         COUNT(*) as total_events,
         COUNT(CASE WHEN r.status = 'approved' THEN 1 END) as approved_events,
         COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attended_events
       FROM registrations r
       WHERE r.user_id = ?`,
      [id]
    );

    // Get user badges
    const [badges] = await pool.execute(
      `SELECT b.name, b.description, b.icon, ub.earned_date 
       FROM user_badges ub 
       JOIN badges b ON ub.badge_id = b.id 
       WHERE ub.user_id = ? 
       ORDER BY ub.earned_date DESC`,
      [id]
    );

    // Get recent registrations
    const [registrations] = await pool.execute(
      `SELECT e.title, e.date, r.status, r.attendance_status
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = ?
       ORDER BY r.registration_date DESC
       LIMIT 5`,
      [id]
    );

    user.statistics = eventStats[0];
    user.badges = badges;
    user.recent_registrations = registrations;

    res.json({
      status: 'success',
      data: { user }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user'
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user profile
// @access  Private
router.put('/:id', [
  authenticateToken,
  body('name').optional().trim().isLength({ min: 2, max: 255 }).withMessage('Name must be 2-255 characters'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department is required')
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

    // Check if user can update this profile
    if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const updateFields = req.body;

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
      `UPDATE users SET ${updateFieldsList.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated user
    const [updatedUser] = await pool.execute(
      `SELECT id, name, email, role, department, student_id, phone, avatar, is_active, created_at
       FROM users WHERE id = ?`,
      [id]
    );

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user: updatedUser[0] }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update profile'
    });
  }
});

// @route   PUT /api/users/:id/status
// @desc    Toggle user active status (Admin only)
// @access  Private (Admin)
router.put('/:id/status', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        status: 'error',
        message: 'is_active must be a boolean value'
      });
    }

    // Prevent admin from deactivating themselves
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot deactivate your own account'
      });
    }

    await pool.execute(
      'UPDATE users SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [is_active, id]
    );

    res.json({
      status: 'success',
      message: `User ${is_active ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update user status'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Delete user (Admin only)
// @access  Private (Admin)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (req.user.id === parseInt(id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete your own account'
      });
    }

    // Check if user exists
    const [users] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Check if user has registrations
    const [registrations] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE user_id = ?',
      [id]
    );

    if (registrations[0].count > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete user with existing registrations'
      });
    }

    // Delete user
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      status: 'success',
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete user'
    });
  }
});

// @route   GET /api/users/:id/events
// @desc    Get user's event registrations
// @access  Private
router.get('/:id/events', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user can access this data
    if (req.user.role !== 'admin' && req.user.id !== parseInt(id)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT e.*, r.status as registration_status, r.attendance_status, r.registration_date
      FROM events e
      JOIN registrations r ON e.id = r.event_id
      WHERE r.user_id = ?
    `;

    const queryParams = [id];

    if (status && status !== 'all') {
      query += ' AND r.status = ?';
      queryParams.push(status);
    }

    query += ' ORDER BY e.date DESC, e.time ASC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [events] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM events e
      JOIN registrations r ON e.id = r.event_id
      WHERE r.user_id = ?
    `;
    const countParams = [id];

    if (status && status !== 'all') {
      countQuery += ' AND r.status = ?';
      countParams.push(status);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      status: 'success',
      data: {
        events,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user events error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user events'
    });
  }
});

module.exports = router;
