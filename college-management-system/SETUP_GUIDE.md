# 🚀 College Management System - Setup Guide

## Quick Start Instructions

### 1. Prerequisites
- Node.js 18+ installed
- MySQL 8.0+ installed and running
- Git (optional, for cloning)

### 2. Installation

```bash
# Navigate to the project directory
cd college-management-system

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Database Setup

```bash
# Create MySQL database
mysql -u root -p -e "CREATE DATABASE college_management;"

# Import the database schema
mysql -u root -p college_management < database/schema.sql
```

### 4. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=gunmaxx
DB_NAME=college_management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### 5. Start the Application

**Terminal 1 - Backend:**
```bash
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access the Application

Open your browser and go to: **http://localhost:3000**

## Demo Credentials

### Admin Account
- **Email**: admin@college.com
- **Password**: admin123

### Student Account
- **Email**: student@college.com
- **Password**: student123

## Features Overview

### Admin Dashboard
- ✅ Event Management (Create, Edit, Delete)
- ✅ Student Management
- ✅ Notice Management
- ✅ Resource Upload
- ✅ Analytics Dashboard
- ✅ Registration Approval
- ✅ Export Reports

### Student Dashboard
- ✅ Event Registration
- ✅ Profile Management
- ✅ QR Code Downloads
- ✅ Academic Resources
- ✅ Notifications
- ✅ Badge System
- ✅ Dark Mode

### Technical Features
- ✅ JWT Authentication
- ✅ Real-time Notifications (Socket.io)
- ✅ QR Code Generation
- ✅ File Upload System
- ✅ Responsive Design
- ✅ API Documentation
- ✅ Error Handling
- ✅ Input Validation

## Project Structure

```
college-management-system/
├── server.js                 # Main server file
├── package.json             # Backend dependencies
├── .env                     # Environment variables
├── database/
│   └── schema.sql          # Database schema
├── config/
│   └── database.js         # Database configuration
├── middleware/
│   └── auth.js             # Authentication middleware
├── routes/                 # API routes
│   ├── auth.js
│   ├── events.js
│   ├── users.js
│   ├── notices.js
│   ├── resources.js
│   ├── feedback.js
│   ├── badges.js
│   ├── analytics.js
│   └── notifications.js
├── uploads/                # File uploads directory
└── frontend/               # React/Next.js frontend
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    └── src/
        ├── app/           # Next.js app directory
        ├── components/    # React components
        ├── contexts/      # React contexts
        └── lib/          # Utilities and API
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in .env
   - Verify database exists

2. **Port Already in Use**
   - Change PORT in .env file
   - Kill existing processes using the port

3. **Frontend Build Errors**
   - Clear node_modules and reinstall
   - Check Node.js version (18+)

4. **Authentication Issues**
   - Check JWT_SECRET in .env
   - Verify token expiration settings

### Support

- Check the main README.md for detailed documentation
- Review the API endpoints in the routes directory
- Check browser console for frontend errors
- Check server logs for backend errors

## Next Steps

1. **Customization**: Modify the UI/UX to match your college branding
2. **Features**: Add more features like email notifications, SMS alerts
3. **Deployment**: Deploy to cloud platforms like AWS, Heroku, or DigitalOcean
4. **Integration**: Integrate with existing college systems
5. **Mobile App**: Create a mobile app using React Native

---

**Happy Coding! 🎉**
