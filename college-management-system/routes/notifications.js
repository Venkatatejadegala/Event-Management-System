const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user's notifications
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, unread_only = false } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, title, message, type, is_read, created_at
      FROM notifications
      WHERE user_id = ?
    `;

    const queryParams = [req.user.id];

    if (unread_only === 'true') {
      query += ' AND is_read = FALSE';
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [notifications] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM notifications WHERE user_id = ?';
    const countParams = [req.user.id];

    if (unread_only === 'true') {
      countQuery += ' AND is_read = FALSE';
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    // Get unread count
    const [unreadResult] = await pool.execute(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [req.user.id]
    );

    res.json({
      status: 'success',
      data: {
        notifications,
        unreadCount: unreadResult[0].count,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch notifications'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if notification exists and belongs to user
    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (notifications.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    // Mark as read
    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to mark notification as read'
    });
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [req.user.id]
    );

    res.json({
      status: 'success',
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to mark all notifications as read'
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if notification exists and belongs to user
    const [notifications] = await pool.execute(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (notifications.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Notification not found'
      });
    }

    // Delete notification
    await pool.execute(
      'DELETE FROM notifications WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete notification'
    });
  }
});

// @route   DELETE /api/notifications/clear-all
// @desc    Clear all notifications
// @access  Private
router.delete('/clear-all', authenticateToken, async (req, res) => {
  try {
    await pool.execute(
      'DELETE FROM notifications WHERE user_id = ?',
      [req.user.id]
    );

    res.json({
      status: 'success',
      message: 'All notifications cleared'
    });
  } catch (error) {
    console.error('Clear all notifications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to clear all notifications'
    });
  }
});

// @route   POST /api/notifications/send
// @desc    Send notification to users (Admin only)
// @access  Private (Admin)
router.post('/send', [
  authenticateToken,
  requireAdmin,
  body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Message must be 10-1000 characters'),
  body('type').isIn(['info', 'success', 'warning', 'error']).withMessage('Invalid notification type'),
  body('target_users').isArray().withMessage('Target users must be an array'),
  body('target_users.*').isInt().withMessage('Each target user must be a valid user ID')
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

    const { title, message, type, target_users } = req.body;

    // Validate that all target users exist
    const placeholders = target_users.map(() => '?').join(',');
    const [users] = await pool.execute(
      `SELECT id FROM users WHERE id IN (${placeholders}) AND is_active = TRUE`,
      target_users
    );

    if (users.length !== target_users.length) {
      return res.status(400).json({
        status: 'error',
        message: 'Some target users not found or inactive'
      });
    }

    // Create notifications for all target users
    const notificationPromises = target_users.map(userId =>
      pool.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, title, message, type]
      )
    );

    await Promise.all(notificationPromises);

    // Emit real-time notifications
    if (req.io) {
      target_users.forEach(userId => {
        req.io.to(`user-${userId}`).emit('new-notification', {
          title,
          message,
          type
        });
      });
    }

    res.status(201).json({
      status: 'success',
      message: `Notification sent to ${target_users.length} users`,
      data: { sentTo: target_users.length }
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send notification'
    });
  }
});

// @route   GET /api/notifications/admin
// @desc    Get all notifications (Admin only)
// @access  Private (Admin)
router.get('/admin', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { page = 1, limit = 50, user_id, type } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT n.*, u.name as user_name, u.email as user_email
      FROM notifications n
      JOIN users u ON n.user_id = u.id
      WHERE 1=1
    `;

    const queryParams = [];

    if (user_id) {
      query += ' AND n.user_id = ?';
      queryParams.push(user_id);
    }

    if (type && type !== 'all') {
      query += ' AND n.type = ?';
      queryParams.push(type);
    }

    query += ' ORDER BY n.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [notifications] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM notifications n
      JOIN users u ON n.user_id = u.id
      WHERE 1=1
    `;
    const countParams = [];

    if (user_id) {
      countQuery += ' AND n.user_id = ?';
      countParams.push(user_id);
    }

    if (type && type !== 'all') {
      countQuery += ' AND n.type = ?';
      countParams.push(type);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    // Get notification statistics
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_notifications,
        COUNT(CASE WHEN is_read = FALSE THEN 1 END) as unread_notifications,
        COUNT(CASE WHEN type = 'info' THEN 1 END) as info_notifications,
        COUNT(CASE WHEN type = 'success' THEN 1 END) as success_notifications,
        COUNT(CASE WHEN type = 'warning' THEN 1 END) as warning_notifications,
        COUNT(CASE WHEN type = 'error' THEN 1 END) as error_notifications
      FROM notifications
    `);

    res.json({
      status: 'success',
      data: {
        notifications,
        statistics: stats[0],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get admin notifications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch notifications'
    });
  }
});

module.exports = router;
