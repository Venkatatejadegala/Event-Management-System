const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/dashboard
// @desc    Get analytics dashboard data (Admin only)
// @access  Private (Admin)
router.get('/dashboard', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    // Get user statistics
    const [userStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(CASE WHEN role = 'student' THEN 1 END) as total_students,
        COUNT(CASE WHEN role = 'admin' THEN 1 END) as total_admins,
        COUNT(CASE WHEN is_active = TRUE THEN 1 END) as active_users,
        COUNT(CASE WHEN is_active = FALSE THEN 1 END) as inactive_users
      FROM users
    `);

    // Get event statistics
    const [eventStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_events,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active_events,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_events,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_events,
        AVG(current_participants) as avg_participants
      FROM events
    `);

    // Get registration statistics
    const [registrationStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_registrations,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_registrations,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_registrations,
        COUNT(CASE WHEN status = 'declined' THEN 1 END) as declined_registrations,
        COUNT(CASE WHEN attendance_status = 'present' THEN 1 END) as attended_events
      FROM registrations
    `);

    // Get department-wise participation
    const [departmentStats] = await pool.execute(`
      SELECT 
        u.department,
        COUNT(DISTINCT u.id) as total_students,
        COUNT(DISTINCT r.user_id) as participating_students,
        COUNT(r.id) as total_registrations,
        COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attended_events
      FROM users u
      LEFT JOIN registrations r ON u.id = r.user_id
      WHERE u.role = 'student' AND u.department IS NOT NULL
      GROUP BY u.department
      ORDER BY participating_students DESC
    `);

    // Get most popular events
    const [popularEvents] = await pool.execute(`
      SELECT 
        e.id,
        e.title,
        e.event_type,
        e.department,
        e.date,
        COUNT(r.id) as registration_count,
        COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attendance_count
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'approved'
      GROUP BY e.id
      ORDER BY registration_count DESC
      LIMIT 10
    `);

    // Get recent activity
    const [recentActivity] = await pool.execute(`
      SELECT 
        'registration' as type,
        r.registration_date as date,
        u.name as user_name,
        e.title as event_title,
        r.status
      FROM registrations r
      JOIN users u ON r.user_id = u.id
      JOIN events e ON r.event_id = e.id
      ORDER BY r.registration_date DESC
      LIMIT 20
    `);

    // Get monthly event trends
    const [monthlyTrends] = await pool.execute(`
      SELECT 
        DATE_FORMAT(date, '%Y-%m') as month,
        COUNT(*) as events_created,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as events_completed
      FROM events
      WHERE date >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(date, '%Y-%m')
      ORDER BY month ASC
    `);

    // Get feedback statistics
    const [feedbackStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_feedback,
        AVG(rating) as average_rating,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
      FROM feedback
    `);

    // Get badge statistics
    const [badgeStats] = await pool.execute(`
      SELECT 
        COUNT(DISTINCT b.id) as total_badges,
        COUNT(ub.id) as badges_awarded,
        COUNT(DISTINCT ub.user_id) as users_with_badges
      FROM badges b
      LEFT JOIN user_badges ub ON b.id = ub.badge_id
    `);

    // Get top performing students
    const [topStudents] = await pool.execute(`
      SELECT 
        u.id,
        u.name,
        u.department,
        COUNT(r.id) as events_registered,
        COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as events_attended,
        COUNT(ub.id) as badges_earned,
        ROUND(COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) * 100.0 / NULLIF(COUNT(r.id), 0), 2) as attendance_rate
      FROM users u
      LEFT JOIN registrations r ON u.id = r.user_id AND r.status = 'approved'
      LEFT JOIN user_badges ub ON u.id = ub.user_id
      WHERE u.role = 'student'
      GROUP BY u.id
      HAVING events_registered > 0
      ORDER BY events_attended DESC, attendance_rate DESC
      LIMIT 10
    `);

    res.json({
      status: 'success',
      data: {
        userStatistics: userStats[0],
        eventStatistics: eventStats[0],
        registrationStatistics: registrationStats[0],
        departmentStatistics: departmentStats,
        popularEvents,
        recentActivity,
        monthlyTrends,
        feedbackStatistics: feedbackStats[0],
        badgeStatistics: badgeStats[0],
        topStudents
      }
    });
  } catch (error) {
    console.error('Get analytics dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch analytics data'
    });
  }
});

// @route   GET /api/analytics/events
// @desc    Get event analytics (Admin only)
// @access  Private (Admin)
router.get('/events', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { startDate, endDate, department, eventType } = req.query;

    let query = `
      SELECT 
        e.id,
        e.title,
        e.event_type,
        e.department,
        e.date,
        e.time,
        e.location,
        e.max_participants,
        e.current_participants,
        COUNT(r.id) as total_registrations,
        COUNT(CASE WHEN r.status = 'approved' THEN 1 END) as approved_registrations,
        COUNT(CASE WHEN r.status = 'pending' THEN 1 END) as pending_registrations,
        COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attendance_count,
        ROUND(AVG(f.rating), 2) as average_rating,
        COUNT(f.id) as feedback_count
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id
      LEFT JOIN feedback f ON e.id = f.event_id
      WHERE 1=1
    `;

    const queryParams = [];

    if (startDate) {
      query += ' AND e.date >= ?';
      queryParams.push(startDate);
    }

    if (endDate) {
      query += ' AND e.date <= ?';
      queryParams.push(endDate);
    }

    if (department && department !== 'all') {
      query += ' AND e.department = ?';
      queryParams.push(department);
    }

    if (eventType && eventType !== 'all') {
      query += ' AND e.event_type = ?';
      queryParams.push(eventType);
    }

    query += ' GROUP BY e.id ORDER BY e.date DESC';

    const [eventAnalytics] = await pool.execute(query, queryParams);

    res.json({
      status: 'success',
      data: { eventAnalytics }
    });
  } catch (error) {
    console.error('Get event analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch event analytics'
    });
  }
});

// @route   GET /api/analytics/users
// @desc    Get user analytics (Admin only)
// @access  Private (Admin)
router.get('/users', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { department, active } = req.query;

    let query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.department,
        u.student_id,
        u.created_at,
        COUNT(r.id) as total_registrations,
        COUNT(CASE WHEN r.status = 'approved' THEN 1 END) as approved_registrations,
        COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as events_attended,
        COUNT(ub.id) as badges_earned,
        ROUND(AVG(f.rating), 2) as average_feedback_rating,
        COUNT(f.id) as feedback_given
      FROM users u
      LEFT JOIN registrations r ON u.id = r.user_id
      LEFT JOIN user_badges ub ON u.id = ub.user_id
      LEFT JOIN feedback f ON u.id = f.user_id
      WHERE u.role = 'student'
    `;

    const queryParams = [];

    if (department && department !== 'all') {
      query += ' AND u.department = ?';
      queryParams.push(department);
    }

    if (active !== undefined) {
      query += ' AND u.is_active = ?';
      queryParams.push(active === 'true');
    }

    query += ' GROUP BY u.id ORDER BY events_attended DESC';

    const [userAnalytics] = await pool.execute(query, queryParams);

    res.json({
      status: 'success',
      data: { userAnalytics }
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch user analytics'
    });
  }
});

// @route   GET /api/analytics/export/:type
// @desc    Export analytics data (Admin only)
// @access  Private (Admin)
router.get('/export/:type', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { type } = req.params;
    const { startDate, endDate, department } = req.query;

    let data = [];
    let filename = '';

    switch (type) {
      case 'events':
        let eventQuery = `
          SELECT 
            e.title,
            e.event_type,
            e.department,
            e.date,
            e.location,
            COUNT(r.id) as registrations,
            COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attendance,
            ROUND(AVG(f.rating), 2) as avg_rating
          FROM events e
          LEFT JOIN registrations r ON e.id = r.event_id
          LEFT JOIN feedback f ON e.id = f.event_id
          WHERE 1=1
        `;
        
        const eventParams = [];
        if (startDate) {
          eventQuery += ' AND e.date >= ?';
          eventParams.push(startDate);
        }
        if (endDate) {
          eventQuery += ' AND e.date <= ?';
          eventParams.push(endDate);
        }
        if (department && department !== 'all') {
          eventQuery += ' AND e.department = ?';
          eventParams.push(department);
        }
        
        eventQuery += ' GROUP BY e.id ORDER BY e.date DESC';
        
        const [eventData] = await pool.execute(eventQuery, eventParams);
        data = eventData;
        filename = `events-analytics-${new Date().toISOString().split('T')[0]}.csv`;
        break;

      case 'users':
        let userQuery = `
          SELECT 
            u.name,
            u.email,
            u.department,
            u.student_id,
            COUNT(r.id) as registrations,
            COUNT(CASE WHEN r.attendance_status = 'present' THEN 1 END) as attendance,
            COUNT(ub.id) as badges,
            ROUND(AVG(f.rating), 2) as avg_feedback
          FROM users u
          LEFT JOIN registrations r ON u.id = r.user_id
          LEFT JOIN user_badges ub ON u.id = ub.user_id
          LEFT JOIN feedback f ON u.id = f.user_id
          WHERE u.role = 'student'
        `;
        
        const userParams = [];
        if (department && department !== 'all') {
          userQuery += ' AND u.department = ?';
          userParams.push(department);
        }
        
        userQuery += ' GROUP BY u.id ORDER BY attendance DESC';
        
        const [userData] = await pool.execute(userQuery, userParams);
        data = userData;
        filename = `users-analytics-${new Date().toISOString().split('T')[0]}.csv`;
        break;

      default:
        return res.status(400).json({
          status: 'error',
          message: 'Invalid export type'
        });
    }

    // Convert to CSV format
    if (data.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'No data found for export'
      });
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to export analytics data'
    });
  }
});

module.exports = router;
