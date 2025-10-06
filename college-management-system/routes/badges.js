const express = require('express');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/badges
// @desc    Get all available badges
// @access  Public
router.get('/', async (req, res) => {
  try {
    const [badges] = await pool.execute(
      'SELECT * FROM badges ORDER BY points_required ASC'
    );

    res.json({
      status: 'success',
      data: { badges }
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch badges'
    });
  }
});

// @route   GET /api/badges/:id
// @desc    Get single badge by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [badges] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [id]
    );

    if (badges.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Badge not found'
      });
    }

    res.json({
      status: 'success',
      data: { badge: badges[0] }
    });
  } catch (error) {
    console.error('Get badge error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch badge'
    });
  }
});

// @route   POST /api/badges
// @desc    Create new badge (Admin only)
// @access  Private (Admin)
router.post('/', [
  authenticateToken,
  requireAdmin,
  body('name').trim().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
  body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Description must be 10-500 characters'),
  body('icon').optional().trim().isLength({ max: 255 }).withMessage('Icon too long'),
  body('points_required').isInt({ min: 0 }).withMessage('Points required must be non-negative'),
  body('criteria').trim().isLength({ min: 10, max: 1000 }).withMessage('Criteria must be 10-1000 characters')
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

    const { name, description, icon, points_required, criteria } = req.body;

    // Check if badge name already exists
    const [existingBadges] = await pool.execute(
      'SELECT id FROM badges WHERE name = ?',
      [name]
    );

    if (existingBadges.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Badge with this name already exists'
      });
    }

    // Create badge
    const [result] = await pool.execute(
      'INSERT INTO badges (name, description, icon, points_required, criteria) VALUES (?, ?, ?, ?, ?)',
      [name, description, icon, points_required, criteria]
    );

    // Get the created badge
    const [newBadge] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      status: 'success',
      message: 'Badge created successfully',
      data: { badge: newBadge[0] }
    });
  } catch (error) {
    console.error('Create badge error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create badge'
    });
  }
});

// @route   PUT /api/badges/:id
// @desc    Update badge (Admin only)
// @access  Private (Admin)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('name').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Name must be 3-100 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 500 }).withMessage('Description must be 10-500 characters'),
  body('icon').optional().trim().isLength({ max: 255 }).withMessage('Icon too long'),
  body('points_required').optional().isInt({ min: 0 }).withMessage('Points required must be non-negative'),
  body('criteria').optional().trim().isLength({ min: 10, max: 1000 }).withMessage('Criteria must be 10-1000 characters')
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

    // Check if badge exists
    const [existingBadges] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [id]
    );

    if (existingBadges.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Badge not found'
      });
    }

    // Check if badge name already exists (excluding current badge)
    if (updateFields.name) {
      const [duplicateBadges] = await pool.execute(
        'SELECT id FROM badges WHERE name = ? AND id != ?',
        [updateFields.name, id]
      );

      if (duplicateBadges.length > 0) {
        return res.status(400).json({
          status: 'error',
          message: 'Badge with this name already exists'
        });
      }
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

    updateValues.push(id);

    await pool.execute(
      `UPDATE badges SET ${updateFieldsList.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated badge
    const [updatedBadge] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Badge updated successfully',
      data: { badge: updatedBadge[0] }
    });
  } catch (error) {
    console.error('Update badge error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update badge'
    });
  }
});

// @route   DELETE /api/badges/:id
// @desc    Delete badge (Admin only)
// @access  Private (Admin)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if badge exists
    const [existingBadges] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [id]
    );

    if (existingBadges.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Badge not found'
      });
    }

    // Check if badge is awarded to users
    const [userBadges] = await pool.execute(
      'SELECT COUNT(*) as count FROM user_badges WHERE badge_id = ?',
      [id]
    );

    if (userBadges[0].count > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete badge that has been awarded to users'
      });
    }

    // Delete badge
    await pool.execute('DELETE FROM badges WHERE id = ?', [id]);

    res.json({
      status: 'success',
      message: 'Badge deleted successfully'
    });
  } catch (error) {
    console.error('Delete badge error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete badge'
    });
  }
});

// @route   GET /api/badges/user/:userId
// @desc    Get badges earned by a specific user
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

    const [userBadges] = await pool.execute(
      `SELECT b.*, ub.earned_date
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = ?
       ORDER BY ub.earned_date DESC`,
      [userId]
    );

    // Get user's total points from event participation
    const [userStats] = await pool.execute(
      `SELECT 
         COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as events_attended,
         COUNT(CASE WHEN e.event_type = 'hackathon' AND r.attendance_status = 'present' THEN 1 END) as hackathons_attended,
         COUNT(CASE WHEN e.event_type = 'fest' AND r.attendance_status = 'present' THEN 1 END) as fests_attended,
         COUNT(CASE WHEN e.event_type = 'seminar' AND r.attendance_status = 'present' THEN 1 END) as seminars_attended,
         COUNT(CASE WHEN e.event_type = 'workshop' AND r.attendance_status = 'present' THEN 1 END) as workshops_attended
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = ? AND r.status = 'approved'`,
      [userId]
    );

    const stats = userStats[0] || {
      events_attended: 0,
      hackathons_attended: 0,
      fests_attended: 0,
      seminars_attended: 0,
      workshops_attended: 0
    };

    res.json({
      status: 'success',
      data: {
        badges: userBadges,
        statistics: stats
      }
    });
  } catch (error) {
    console.error('Get user badges error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user badges'
    });
  }
});

// @route   POST /api/badges/award/:badgeId/:userId
// @desc    Award badge to user (Admin only)
// @access  Private (Admin)
router.post('/award/:badgeId/:userId', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { badgeId, userId } = req.params;

    // Check if badge exists
    const [badges] = await pool.execute(
      'SELECT * FROM badges WHERE id = ?',
      [badgeId]
    );

    if (badges.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Badge not found'
      });
    }

    // Check if user exists
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE id = ? AND role = "student"',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Student not found'
      });
    }

    // Check if user already has this badge
    const [existingUserBadges] = await pool.execute(
      'SELECT id FROM user_badges WHERE badge_id = ? AND user_id = ?',
      [badgeId, userId]
    );

    if (existingUserBadges.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'User already has this badge'
      });
    }

    // Award badge
    const [result] = await pool.execute(
      'INSERT INTO user_badges (user_id, badge_id) VALUES (?, ?)',
      [userId, badgeId]
    );

    // Send notification to user
    await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES (?, ?, ?, ?)`,
      [userId, 'New Badge Earned!', `Congratulations! You have earned the "${badges[0].name}" badge.`, 'success']
    );

    // Emit real-time notification
    if (req.io) {
      req.io.to(`user-${userId}`).emit('badge-earned', {
        badge: badges[0],
        message: `Congratulations! You have earned the "${badges[0].name}" badge.`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Badge awarded successfully',
      data: { badgeId: result.insertId }
    });
  } catch (error) {
    console.error('Award badge error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to award badge'
    });
  }
});

module.exports = router;
