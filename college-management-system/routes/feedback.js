const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireStudent } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/feedback/event/:eventId
// @desc    Get feedback for a specific event
// @access  Public
router.get('/event/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Get feedback for the event
    const [feedback] = await pool.execute(
      `SELECT f.*, u.name as user_name, u.department
       FROM feedback f
       JOIN users u ON f.user_id = u.id
       WHERE f.event_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [eventId, parseInt(limit), parseInt(offset)]
    );

    // Get total count for pagination
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM feedback WHERE event_id = ?',
      [eventId]
    );
    const total = countResult[0].total;

    // Get average rating
    const [avgResult] = await pool.execute(
      'SELECT AVG(rating) as avg_rating FROM feedback WHERE event_id = ?',
      [eventId]
    );
    const averageRating = avgResult[0].avg_rating || 0;

    // Get rating distribution
    const [ratingDist] = await pool.execute(
      `SELECT rating, COUNT(*) as count
       FROM feedback
       WHERE event_id = ?
       GROUP BY rating
       ORDER BY rating DESC`,
      [eventId]
    );

    res.json({
      status: 'success',
      data: {
        feedback,
        averageRating: Math.round(averageRating * 10) / 10,
        ratingDistribution: ratingDist,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch feedback'
    });
  }
});

// @route   POST /api/feedback
// @desc    Submit feedback for an event (Student only)
// @access  Private (Student)
router.post('/', [
  authenticateToken,
  requireStudent,
  body('event_id').isInt().withMessage('Valid event ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comments').optional().trim().isLength({ max: 1000 }).withMessage('Comments too long')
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

    const { event_id, rating, comments } = req.body;

    // Check if event exists
    const [events] = await pool.execute(
      'SELECT id, title FROM events WHERE id = ?',
      [event_id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    // Check if user is registered for the event
    const [registrations] = await pool.execute(
      'SELECT * FROM registrations WHERE event_id = ? AND user_id = ? AND status = "approved"',
      [event_id, req.user.id]
    );

    if (registrations.length === 0) {
      return res.status(403).json({
        status: 'error',
        message: 'You must be registered for this event to provide feedback'
      });
    }

    // Check if feedback already exists
    const [existingFeedback] = await pool.execute(
      'SELECT id FROM feedback WHERE event_id = ? AND user_id = ?',
      [event_id, req.user.id]
    );

    if (existingFeedback.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'You have already provided feedback for this event'
      });
    }

    // Create feedback
    const [result] = await pool.execute(
      'INSERT INTO feedback (event_id, user_id, rating, comments) VALUES (?, ?, ?, ?)',
      [event_id, req.user.id, rating, comments]
    );

    // Get the created feedback
    const [newFeedback] = await pool.execute(
      `SELECT f.*, u.name as user_name, u.department
       FROM feedback f
       JOIN users u ON f.user_id = u.id
       WHERE f.id = ?`,
      [result.insertId]
    );

    // Send notification to admins
    const [admins] = await pool.execute(
      'SELECT id FROM users WHERE role = "admin" AND is_active = TRUE'
    );

    for (const admin of admins) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, ?)`,
        [admin.id, 'New Event Feedback', 
         `${req.user.name} provided feedback for event "${events[0].title}".`, 'info']
      );
    }

    // Emit real-time notification
    if (req.io) {
      req.io.emit('new-feedback', {
        feedback: newFeedback[0],
        eventTitle: events[0].title,
        message: `${req.user.name} provided feedback for "${events[0].title}".`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Feedback submitted successfully',
      data: { feedback: newFeedback[0] }
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit feedback'
    });
  }
});

// @route   PUT /api/feedback/:id
// @desc    Update feedback (Student only)
// @access  Private (Student)
router.put('/:id', [
  authenticateToken,
  requireStudent,
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comments').optional().trim().isLength({ max: 1000 }).withMessage('Comments too long')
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
    const { rating, comments } = req.body;

    // Check if feedback exists and belongs to user
    const [existingFeedback] = await pool.execute(
      'SELECT * FROM feedback WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existingFeedback.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Feedback not found or access denied'
      });
    }

    // Update feedback
    await pool.execute(
      'UPDATE feedback SET rating = ?, comments = ?, created_at = CURRENT_TIMESTAMP WHERE id = ?',
      [rating, comments, id]
    );

    // Get updated feedback
    const [updatedFeedback] = await pool.execute(
      `SELECT f.*, u.name as user_name, u.department
       FROM feedback f
       JOIN users u ON f.user_id = u.id
       WHERE f.id = ?`,
      [id]
    );

    res.json({
      status: 'success',
      message: 'Feedback updated successfully',
      data: { feedback: updatedFeedback[0] }
    });
  } catch (error) {
    console.error('Update feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update feedback'
    });
  }
});

// @route   DELETE /api/feedback/:id
// @desc    Delete feedback (Student only)
// @access  Private (Student)
router.delete('/:id', [authenticateToken, requireStudent], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if feedback exists and belongs to user
    const [existingFeedback] = await pool.execute(
      'SELECT * FROM feedback WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existingFeedback.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Feedback not found or access denied'
      });
    }

    // Delete feedback
    await pool.execute('DELETE FROM feedback WHERE id = ?', [id]);

    res.json({
      status: 'success',
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    console.error('Delete feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete feedback'
    });
  }
});

// @route   GET /api/feedback/user/:userId
// @desc    Get feedback by a specific user
// @access  Private
router.get('/user/:userId', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user can access this data
    if (req.user.role !== 'admin' && req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const [feedback] = await pool.execute(
      `SELECT f.*, e.title as event_title, e.date as event_date
       FROM feedback f
       JOIN events e ON f.event_id = e.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), parseInt(offset)]
    );

    // Get total count for pagination
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM feedback WHERE user_id = ?',
      [userId]
    );
    const total = countResult[0].total;

    // Get user's average rating
    const [avgResult] = await pool.execute(
      'SELECT AVG(rating) as avg_rating FROM feedback WHERE user_id = ?',
      [userId]
    );
    const averageRating = avgResult[0].avg_rating || 0;

    res.json({
      status: 'success',
      data: {
        feedback,
        averageRating: Math.round(averageRating * 10) / 10,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user feedback error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user feedback'
    });
  }
});

module.exports = router;
