const express = require('express');
const path = require('path');
const session = require('express-session');
const app = express();

// Use mock database instead of real MySQL
const mockDb = require('./models/mock-db');

// Replace the database module with mock database
const originalDb = require('./models/db');
Object.keys(mockDb).forEach(key => {
  originalDb[key] = mockDb[key];
});

// Import routes AFTER setting up mock database
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Set view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Use sessions
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false
}));

// Root route - redirect based on authentication status
app.get('/', (req, res) => {
  if (req.session.userId) {
    res.redirect('/dashboard');
  } else {
    res.redirect('/login');
  }
});

// Attach routes
app.use('/', authRoutes); // ✅ This connects /login, /signup
app.use('/', adminRoutes); // ✅ Admin routes

// Start the server
app.listen(3000, () => {
    console.log('🚀 Server is running at http://localhost:3000');
    console.log('📊 Using MOCK DATABASE (no MySQL required)');
    console.log('👤 Demo Admin: admin@college.edu / admin123');
    console.log('👨‍🎓 Demo Student: student@college.edu / student123');
});
