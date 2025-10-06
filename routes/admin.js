const express = require('express');
const router = express.Router();
const db = require('../models/db');

// Middleware to check if user is admin
function isAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  
  // Check if user is admin
  db.query('SELECT role FROM users WHERE id = ?', [req.session.userId])
    .then(([rows]) => {
      if (rows.length === 0 || rows[0].role !== 'admin') {
        return res.status(403).send('Access denied. Admin privileges required.');
      }
      next();
    })
    .catch(err => {
      console.error(err);
      res.status(500).send('Error checking admin status');
    });
}

// Admin Dashboard
router.get('/admin', isAdmin, async (req, res) => {
  try {
    // Get statistics
    const [userStats] = await db.query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN role = 'student' THEN 1 END) as total_students,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins
      FROM users
    `);
    

    const [eventStats] = await db.query(`
      SELECT 
        COUNT(*) as total_events,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_events,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_events
      FROM events
    `);

    const [registrationStats] = await db.query(`
      SELECT COUNT(*) as total_registrations
      FROM registrations
    `);

    // Get recent events
    const [recentEvents] = await db.query(`
      SELECT e.*, u.email as created_by_email
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      ORDER BY e.created_at DESC
      LIMIT 5
    `);

    // Get recent registrations
    const [recentRegistrations] = await db.query(`
      SELECT r.*, u.email, e.name as event_name
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      JOIN events e ON r.event_id = e.id
      ORDER BY r.registration_date DESC
      LIMIT 10
    `);

    res.render('admin/dashboard', {
      userStats: userStats[0],
      eventStats: eventStats[0],
      registrationStats: registrationStats[0],
      recentEvents,
      recentRegistrations
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading admin dashboard');
  }
});

// Events Management
router.get('/admin/events', isAdmin, async (req, res) => {
  try {
    const [events] = await db.query(`
      SELECT e.*, u.email as created_by_email,
             COUNT(r.id) as registration_count
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'registered'
      GROUP BY e.id
      ORDER BY e.event_date DESC
    `);
    
    res.render('admin/events', { events });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading events');
  }
});

// Create Event Form
router.get('/admin/events/create', isAdmin, (req, res) => {
  res.render('admin/create-event', { error: null });
});

// Create Event
router.post('/admin/events/create', isAdmin, async (req, res) => {
  const { name, description, event_date, event_time, location, max_participants, registration_deadline } = req.body;
  
  try {
    await db.query(`
      INSERT INTO events (name, description, event_date, event_time, location, max_participants, registration_deadline, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, event_date, event_time, location, max_participants, registration_deadline, req.session.userId]);
    
    res.redirect('/admin/events');
  } catch (err) {
    console.error(err);
    res.render('admin/create-event', { error: 'Failed to create event' });
  }
});

// Edit Event Form
router.get('/admin/events/:id/edit', isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).send('Event not found');
    }
    
    res.render('admin/edit-event', { event: rows[0], error: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading event');
  }
});

// Update Event
router.post('/admin/events/:id/edit', isAdmin, async (req, res) => {
  const { name, description, event_date, event_time, location, max_participants, registration_deadline, status } = req.body;
  
  try {
    await db.query(`
      UPDATE events 
      SET name = ?, description = ?, event_date = ?, event_time = ?, location = ?, 
          max_participants = ?, registration_deadline = ?, status = ?
      WHERE id = ?
    `, [name, description, event_date, event_time, location, max_participants, registration_deadline, status, req.params.id]);
    
    res.redirect('/admin/events');
  } catch (err) {
    console.error(err);
    res.render('admin/edit-event', { event: req.body, error: 'Failed to update event' });
  }
});

// Delete Event
router.post('/admin/events/:id/delete', isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.redirect('/admin/events');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting event');
  }
});

// Students Management
router.get('/admin/students', isAdmin, async (req, res) => {
  try {
    const [students] = await db.query(`
      SELECT u.id, u.email, u.created_at, sd.*,
             COUNT(r.id) as event_count
      FROM users u
      LEFT JOIN student_details sd ON u.id = sd.user_id
      LEFT JOIN registrations r ON u.id = r.user_id AND r.status = 'registered'
      WHERE u.role = 'student'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    
    res.render('admin/students', { students });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading students');
  }
});

// View Student Details
router.get('/admin/students/:id', isAdmin, async (req, res) => {
  try {
    const [userRows] = await db.query('SELECT * FROM users WHERE id = ? AND role = "student"', [req.params.id]);
    if (userRows.length === 0) {
      return res.status(404).send('Student not found');
    }
    
    const [detailRows] = await db.query('SELECT * FROM student_details WHERE user_id = ?', [req.params.id]);
    const [registrations] = await db.query(`
      SELECT e.name, e.event_date, r.registration_date, r.status
      FROM registrations r
      JOIN events e ON r.event_id = e.id
      WHERE r.user_id = ?
      ORDER BY r.registration_date DESC
    `, [req.params.id]);
    
    res.render('admin/student-detail', {
      user: userRows[0],
      details: detailRows[0] || null,
      registrations
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading student details');
  }
});

// Delete Student
router.post('/admin/students/:id/delete', isAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ? AND role = "student"', [req.params.id]);
    res.redirect('/admin/students');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error deleting student');
  }
});

// Event Registrations Management
router.get('/admin/events/:id/registrations', isAdmin, async (req, res) => {
  try {
    const [eventRows] = await db.query('SELECT * FROM events WHERE id = ?', [req.params.id]);
    if (eventRows.length === 0) {
      return res.status(404).send('Event not found');
    }
    
    const [registrations] = await db.query(`
      SELECT r.*, u.email, sd.name, sd.college, sd.branch
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN student_details sd ON u.id = sd.user_id
      WHERE r.event_id = ?
      ORDER BY r.registration_date DESC
    `, [req.params.id]);
    
    res.render('admin/event-registrations', {
      event: eventRows[0],
      registrations
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading registrations');
  }
});

module.exports = router;
