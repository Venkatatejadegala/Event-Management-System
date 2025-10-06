const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../models/db');

// SIGNUP
router.get('/signup', (req, res) => {
  res.render('signup', { error: null });
});

router.post('/signup', async (req, res) => {
  const { email, password } = req.body;
  
  // Input validation
  if (!email || !password) {
    return res.render('signup', { error: 'Email and password are required!' });
  }
  
  if (password.length < 6) {
    return res.render('signup', { error: 'Password must be at least 6 characters long!' });
  }
  
  if (!email.includes('@') || !email.includes('.')) {
    return res.render('signup', { error: 'Please enter a valid email address!' });
  }
  
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length > 0) {
      return res.render('signup', { error: 'Email already exists!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);

    res.redirect('/login?success=registered');
  } catch (err) {
    console.error('Signup error:', err);
    res.render('signup', { error: 'Signup failed. Please try again.' });
  }
});

// LOGIN
router.get('/login', (req, res) => {
  res.render('login', { error: null, query: req.query });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Input validation
  if (!email || !password) {
    return res.render('login', { error: 'Email and password are required!' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.render('login', { error: 'Email not found' });

    const isMatch = await bcrypt.compare(password, rows[0].password);
    if (!isMatch) return res.render('login', { error: 'Incorrect password' });

    req.session.userId = rows[0].id;
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    res.render('login', { error: 'Login failed. Please try again.' });
  }
});

// DASHBOARD
router.get('/dashboard', async (req, res) => {
  if (!req.session.userId) return res.redirect('/login');

  try {
    const [userRows] = await db.query('SELECT * FROM users WHERE id = ?', [req.session.userId]);
    if (!userRows || userRows.length === 0) {
      req.session.destroy();
      return res.redirect('/login?error=session_expired');
    }
    const user = userRows[0];

    const [detailsRows] = await db.query('SELECT * FROM student_details WHERE user_id = ?', [req.session.userId]);
    user.student_details = detailsRows[0] || null;

    const [registeredEvents] = await db.query(`
      SELECT e.id, e.name, e.description, e.event_date, e.event_time, e.location
      FROM events e 
      JOIN registrations r ON e.id = r.event_id 
      WHERE r.user_id = ? AND r.status = 'registered'`, [req.session.userId]);

    const [availableEvents] = await db.query(`
      SELECT e.*, 
             (SELECT COUNT(*) FROM registrations WHERE event_id = e.id AND status = 'registered') as current_participants
      FROM events e 
      WHERE e.id NOT IN (
        SELECT event_id FROM registrations WHERE user_id = ? AND status = 'registered'
      ) AND e.status = 'active'`, [req.session.userId]);

    res.render('dashboard', { user, registeredEvents, availableEvents, query: req.query });

  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).render('error', { 
      message: 'Something went wrong while loading dashboard.',
      error: process.env.NODE_ENV === 'development' ? err : {}
    });
  }
});

// PROFILE UPDATE
router.post('/profile', async (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  const { name, age, dob, year_of_study, college, branch, year } = req.body;

  // Input validation
  if (!name || !age || !dob || !year_of_study || !college || !branch || !year) {
    return res.redirect('/dashboard?error=missing_fields');
  }

  if (isNaN(age) || age < 16 || age > 100) {
    return res.redirect('/dashboard?error=invalid_age');
  }

  if (new Date(dob) > new Date()) {
    return res.redirect('/dashboard?error=invalid_dob');
  }

  try {
    const [rows] = await db.query('SELECT * FROM student_details WHERE user_id = ?', [req.session.userId]);

    if (rows.length > 0) {
      // Update existing
      await db.query(`
        UPDATE student_details 
        SET name = ?, age = ?, dob = ?, year_of_study = ?, college = ?, branch = ?, year = ? 
        WHERE user_id = ?
      `, [name, age, dob, year_of_study, college, branch, year, req.session.userId]);
    } else {
      // Insert new
      await db.query(`
        INSERT INTO student_details (user_id, name, age, dob, year_of_study, college, branch, year) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [req.session.userId, name, age, dob, year_of_study, college, branch, year]);
    }

    res.redirect('/dashboard?success=profile_updated');
  } catch (err) {
    console.error('Profile update error:', err);
    res.redirect('/dashboard?error=profile_update_failed');
  }
});


// EVENT REGISTRATION
router.post('/register/:eventId', async (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  try {
    // Check if user is already registered
    const [existingReg] = await db.query(
      'SELECT * FROM registrations WHERE user_id = ? AND event_id = ?',
      [req.session.userId, req.params.eventId]
    );

    if (existingReg.length > 0) {
      return res.redirect('/dashboard?error=already_registered');
    }

    // Check if event exists and is active
    const [eventRows] = await db.query(
      'SELECT * FROM events WHERE id = ? AND status = "active"',
      [req.params.eventId]
    );

    if (eventRows.length === 0) {
      return res.redirect('/dashboard?error=event_not_found');
    }

    const event = eventRows[0];

    // Check if registration deadline has passed
    if (event.registration_deadline && new Date() > new Date(event.registration_deadline)) {
      return res.redirect('/dashboard?error=registration_deadline_passed');
    }

    // Check if event is full
    const [regCount] = await db.query(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "registered"',
      [req.params.eventId]
    );

    if (regCount[0].count >= event.max_participants) {
      return res.redirect('/dashboard?error=event_full');
    }

    // Register user for event
    await db.query(
      'INSERT INTO registrations (user_id, event_id) VALUES (?, ?)',
      [req.session.userId, req.params.eventId]
    );

    // Update current participants count
    await db.query(
      'UPDATE events SET current_participants = ? WHERE id = ?',
      [regCount[0].count + 1, req.params.eventId]
    );

    res.redirect('/dashboard?success=registered');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard?error=registration_failed');
  }
});

// CANCEL REGISTRATION
router.post('/cancel-registration/:eventId', async (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  try {
    // Check if registration exists
    const [existingReg] = await db.query(
      'SELECT * FROM registrations WHERE user_id = ? AND event_id = ? AND status = "registered"',
      [req.session.userId, req.params.eventId]
    );

    if (existingReg.length === 0) {
      return res.redirect('/dashboard?error=registration_not_found');
    }

    // Cancel registration
    await db.query(
      'UPDATE registrations SET status = "cancelled" WHERE user_id = ? AND event_id = ?',
      [req.session.userId, req.params.eventId]
    );

    // Update current participants count
    const [regCount] = await db.query(
      'SELECT COUNT(*) as count FROM registrations WHERE event_id = ? AND status = "registered"',
      [req.params.eventId]
    );

    await db.query(
      'UPDATE events SET current_participants = ? WHERE id = ?',
      [regCount[0].count, req.params.eventId]
    );

    res.redirect('/dashboard?success=registration_cancelled');
  } catch (err) {
    console.error(err);
    res.redirect('/dashboard?error=cancellation_failed');
  }
});

// LOGOUT (POST)
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error(err);
      return res.redirect('/dashboard');
    }
    res.redirect('/login');
  });
});

module.exports = router;
