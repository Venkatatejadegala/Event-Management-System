# Demo Credentials for College Event Management System

## Admin Account
- **Email**: admin@college.edu
- **Password**: admin123
- **Role**: Admin
- **Access**: Full admin panel, event management, student management

## Student Account
- **Email**: student@college.edu
- **Password**: student123
- **Role**: Student
- **Access**: Student dashboard, event registration, profile management

## How to Use

1. **For Admin Testing**:
   - Login with admin credentials
   - Access admin panel to create/manage events
   - View and manage student registrations
   - Monitor system statistics

2. **For Student Testing**:
   - Login with student credentials
   - View available events
   - Register for events
   - Manage profile information
   - Cancel registrations if needed

## Database Setup

Before using the system, make sure to:

1. Create MySQL database named `capstone_db`
2. Run the `database_setup.sql` script to create tables and insert demo data
3. Update database credentials in `models/db.js` if needed

## Features Available

### Admin Features:
- ✅ Create, edit, delete events
- ✅ View all student registrations
- ✅ Manage student accounts
- ✅ View system statistics
- ✅ Export registration data

### Student Features:
- ✅ Register for events
- ✅ Cancel registrations
- ✅ View registered events
- ✅ Update profile information
- ✅ View event details and availability

## Security Notes

- Passwords are hashed using bcrypt
- Session-based authentication
- Role-based access control
- SQL injection protection
- Input validation and sanitization
