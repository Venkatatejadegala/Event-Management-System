const express = require('express');
const QRCode = require('qrcode');
const { body, validationResult } = require('express-validator');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin, requireStudent } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/events
// @desc    Get all events with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { department, type, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT e.*, u.name as created_by_name,
             (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status = 'approved') as registered_count
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE 1=1
    `;
    
    const queryParams = [];

    if (department && department !== 'all') {
      query += ' AND e.department = ?';
      queryParams.push(department);
    }

    if (type && type !== 'all') {
      query += ' AND e.event_type = ?';
      queryParams.push(type);
    }

    if (status && status !== 'all') {
      query += ' AND e.status = ?';
      queryParams.push(status);
    }

    query += ' ORDER BY e.date DESC, e.time ASC LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), parseInt(offset));

    const [events] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM events e WHERE 1=1';
    const countParams = [];

    if (department && department !== 'all') {
      countQuery += ' AND e.department = ?';
      countParams.push(department);
    }

    if (type && type !== 'all') {
      countQuery += ' AND e.event_type = ?';
      countParams.push(type);
    }

    if (status && status !== 'all') {
      countQuery += ' AND e.status = ?';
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
    console.error('Get events error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch events'
    });
  }
});

// @route   GET /api/events/:id
// @desc    Get single event by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [events] = await pool.execute(
      `SELECT e.*, u.name as created_by_name,
              (SELECT COUNT(*) FROM registrations r WHERE r.event_id = e.id AND r.status = 'approved') as registered_count
       FROM events e
       LEFT JOIN users u ON e.created_by = u.id
       WHERE e.id = ?`,
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    const event = events[0];

    // Get registered users if user is authenticated
    if (req.user) {
      const [registrations] = await pool.execute(
        `SELECT r.*, u.name, u.email, u.student_id, u.department
         FROM registrations r
         JOIN users u ON r.user_id = u.id
         WHERE r.event_id = ? AND r.status = 'approved'
         ORDER BY r.registration_date DESC`,
        [id]
      );
      event.registrations = registrations;
    }

    res.json({
      status: 'success',
      data: { event }
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch event'
    });
  }
});

// @route   POST /api/events
// @desc    Create new event (Admin only)
// @access  Private (Admin)
router.post('/', [
  authenticateToken,
  requireAdmin,
  body('title').trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('event_type').isIn(['seminar', 'workshop', 'hackathon', 'fest', 'lecture', 'other']).withMessage('Invalid event type'),
  body('department').trim().isLength({ min: 2, max: 100 }).withMessage('Department is required'),
  body('date').isISO8601().withMessage('Valid date required'),
  body('time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time required'),
  body('location').trim().isLength({ min: 3, max: 255 }).withMessage('Location must be 3-255 characters'),
  body('max_participants').isInt({ min: 1, max: 10000 }).withMessage('Max participants must be 1-10000'),
  body('registration_deadline').optional().isISO8601().withMessage('Valid deadline required')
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

    const {
      title,
      description,
      event_type,
      department,
      date,
      time,
      location,
      max_participants,
      registration_deadline
    } = req.body;

    // Generate QR code for the event
    const qrData = JSON.stringify({
      eventId: null, // Will be updated after event creation
      title,
      date,
      time,
      location
    });

    const qrCode = await QRCode.toDataURL(qrData);

    // Create event
    const [result] = await pool.execute(
      `INSERT INTO events (title, description, event_type, department, date, time, location, 
                          max_participants, registration_deadline, qr_code, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, event_type, department, date, time, location, 
       max_participants, registration_deadline, qrCode, req.user.id]
    );

    // Update QR code with actual event ID
    const updatedQrData = JSON.stringify({
      eventId: result.insertId,
      title,
      date,
      time,
      location
    });

    const updatedQrCode = await QRCode.toDataURL(updatedQrData);

    await pool.execute(
      'UPDATE events SET qr_code = ? WHERE id = ?',
      [updatedQrCode, result.insertId]
    );

    // Get the created event
    const [newEvent] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [result.insertId]
    );

    // Send notification to all students about new event
    const [students] = await pool.execute(
      'SELECT id FROM users WHERE role = "student" AND is_active = TRUE'
    );

    for (const student of students) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, ?)`,
        [student.id, 'New Event Available', `New event "${title}" is now available for registration.`, 'info']
      );
    }

    // Emit real-time notification
    if (req.io) {
      req.io.emit('new-event', {
        event: newEvent[0],
        message: `New event "${title}" is now available for registration.`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Event created successfully',
      data: { event: newEvent[0] }
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to create event'
    });
  }
});

// @route   PUT /api/events/:id
// @desc    Update event (Admin only)
// @access  Private (Admin)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('title').optional().trim().isLength({ min: 3, max: 255 }).withMessage('Title must be 3-255 characters'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('event_type').optional().isIn(['seminar', 'workshop', 'hackathon', 'fest', 'lecture', 'other']).withMessage('Invalid event type'),
  body('department').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Department is required'),
  body('date').optional().isISO8601().withMessage('Valid date required'),
  body('time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid time required'),
  body('location').optional().trim().isLength({ min: 3, max: 255 }).withMessage('Location must be 3-255 characters'),
  body('max_participants').optional().isInt({ min: 1, max: 10000 }).withMessage('Max participants must be 1-10000'),
  body('registration_deadline').optional().isISO8601().withMessage('Valid deadline required'),
  body('status').optional().isIn(['active', 'cancelled', 'completed']).withMessage('Invalid status')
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

    // Check if event exists
    const [existingEvents] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );

    if (existingEvents.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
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
      `UPDATE events SET ${updateFieldsList.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated event
    const [updatedEvent] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );

    res.json({
      status: 'success',
      message: 'Event updated successfully',
      data: { event: updatedEvent[0] }
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update event'
    });
  }
});

// @route   DELETE /api/events/:id
// @desc    Delete event (Admin only)
// @access  Private (Admin)
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists
    const [existingEvents] = await pool.execute(
      'SELECT * FROM events WHERE id = ?',
      [id]
    );

    if (existingEvents.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    // Check if there are registrations
    const [registrations] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ?',
      [id]
    );

    if (registrations[0].count > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete event with existing registrations'
      });
    }

    // Delete event
    await pool.execute('DELETE FROM events WHERE id = ?', [id]);

    res.json({
      status: 'success',
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete event'
    });
  }
});

// @route   POST /api/events/:id/register
// @desc    Register for event (Student only)
// @access  Private (Student)
router.post('/:id/register', [authenticateToken, requireStudent], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if event exists and is active
    const [events] = await pool.execute(
      'SELECT * FROM events WHERE id = ? AND status = "active"',
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found or not active'
      });
    }

    const event = events[0];

    // Check registration deadline
    if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
      return res.status(400).json({
        status: 'error',
        message: 'Registration deadline has passed'
      });
    }

    // Check if already registered
    const [existingRegistrations] = await pool.execute(
      'SELECT * FROM registrations WHERE event_id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (existingRegistrations.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Already registered for this event'
      });
    }

    // Check if event is full
    const [registrationCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "approved"',
      [id]
    );

    if (registrationCount[0].count >= event.max_participants) {
      return res.status(400).json({
        status: 'error',
        message: 'Event is full'
      });
    }

    // Register for event
    const [result] = await pool.execute(
      'INSERT INTO registrations (event_id, user_id, status) VALUES (?, ?, ?)',
      [id, req.user.id, 'pending']
    );

    // Update current participants count
    await pool.execute(
      'UPDATE events SET current_participants = ? WHERE id = ?',
      [registrationCount[0].count + 1, id]
    );

    // Send notification to admin
    const [admins] = await pool.execute(
      'SELECT id FROM users WHERE role = "admin" AND is_active = TRUE'
    );

    for (const admin of admins) {
      await pool.execute(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, ?, ?, ?)`,
        [admin.id, 'New Event Registration', 
         `${req.user.name} registered for event "${event.title}".`, 'info']
      );
    }

    // Emit real-time notification
    if (req.io) {
      req.io.emit('new-registration', {
        eventId: id,
        userId: req.user.id,
        userName: req.user.name,
        message: `${req.user.name} registered for "${event.title}".`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Registration successful',
      data: { registrationId: result.insertId }
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Registration failed'
    });
  }
});

// @route   DELETE /api/events/:id/register
// @desc    Unregister from event (Student only)
// @access  Private (Student)
router.delete('/:id/register', [authenticateToken, requireStudent], async (req, res) => {
  try {
    const { id } = req.params;

    // Check if registration exists
    const [registrations] = await pool.execute(
      'SELECT * FROM registrations WHERE event_id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (registrations.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Registration not found'
      });
    }

    // Delete registration
    await pool.execute(
      'DELETE FROM registrations WHERE event_id = ? AND user_id = ?',
      [id, req.user.id]
    );

    // Update current participants count
    const [registrationCount] = await pool.execute(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "approved"',
      [id]
    );

    await pool.execute(
      'UPDATE events SET current_participants = ? WHERE id = ?',
      [registrationCount[0].count, id]
    );

    res.json({
      status: 'success',
      message: 'Registration cancelled successfully'
    });
  } catch (error) {
    console.error('Event unregistration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to cancel registration'
    });
  }
});

// @route   GET /api/events/:id/qr-code
// @desc    Get QR code for event
// @access  Public
router.get('/:id/qr-code', async (req, res) => {
  try {
    const { id } = req.params;

    const [events] = await pool.execute(
      'SELECT qr_code FROM events WHERE id = ?',
      [id]
    );

    if (events.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Event not found'
      });
    }

    res.json({
      status: 'success',
      data: { qrCode: events[0].qr_code }
    });
  } catch (error) {
    console.error('Get QR code error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get QR code'
    });
  }
});

module.exports = router;
