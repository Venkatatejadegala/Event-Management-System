# Setup Guide - College Event Management System

## 🚀 Quick Start (No Database Required)

The application is now running with a **mock database** that doesn't require MySQL setup!

### Current Status: ✅ RUNNING
- **URL**: http://localhost:3000
- **Database**: Mock (in-memory)
- **Status**: Ready to use

### Demo Credentials
- **Admin**: admin@college.edu / admin123
- **Student**: student@college.edu / student123

---

## 🗄️ Setting Up Real MySQL Database (Optional)

If you want to use a real MySQL database instead of the mock database:

### 1. Install MySQL
- Download and install MySQL from https://dev.mysql.com/downloads/
- Start MySQL service

### 2. Create Database
```sql
CREATE DATABASE capstone_db;
```

### 3. Run Database Setup
```bash
mysql -u root -p capstone_db < database_setup.sql
```

### 4. Update Database Credentials
Edit `models/db.js`:
```javascript
const db = mysql.createPool({
  host: 'localhost',
  user: 'your_username',        // Change this
  password: 'your_password',    // Change this
  database: 'capstone_db'
});
```

### 5. Switch to Real Database
- Stop the mock server: `Ctrl+C`
- Start with real database: `node app.js`

---

## 🎯 Features Available

### Admin Features (admin@college.edu)
- ✅ Admin Dashboard with statistics
- ✅ Create, edit, delete events
- ✅ Manage students
- ✅ View registrations
- ✅ System analytics

### Student Features (student@college.edu)
- ✅ Event registration
- ✅ Profile management
- ✅ View registered events
- ✅ Cancel registrations
- ✅ Real-time event details

---

## 🔧 Troubleshooting

### If you get database connection errors:
1. **Use Mock Database**: Run `node app-mock.js` (current setup)
2. **Check MySQL**: Ensure MySQL is running on port 3306
3. **Verify Credentials**: Check `models/db.js` for correct database credentials

### If you get "Cannot GET /" error:
- This is fixed! The root route now redirects properly.

### If you get module errors:
- Run `npm install` to ensure all dependencies are installed

---

## 📱 Testing the Application

1. **Open Browser**: Go to http://localhost:3000
2. **Test Admin**: Login with admin@college.edu / admin123
3. **Test Student**: Login with student@college.edu / student123
4. **Create Events**: Use admin panel to create new events
5. **Register for Events**: Use student account to register for events

---

## 🎉 You're All Set!

The application is now running successfully with all features working. The mock database provides a complete testing environment without requiring MySQL setup.
