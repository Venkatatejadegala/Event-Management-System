# 🎓 College Management System

A comprehensive college management system with modern admin and student dashboards, built with React/Next.js, Node.js, Express.js, and MySQL.

## ✨ Features

### 👨‍💼 Admin Features
- **Secure Authentication** with JWT and password hashing
- **Event Management**: Create, edit, delete events (seminars, workshops, hackathons, fests)
- **Academic Resources**: Upload and manage timetables, syllabi, exam schedules, results
- **Notice Management**: Create and manage announcements with push notifications
- **Registration Approval**: Approve/reject student event registrations
- **Analytics Dashboard**: Charts showing registrations, department participation, popular events
- **Export Reports**: Export data to Excel/PDF
- **User Management**: Manage student accounts and permissions

### 👨‍🎓 Student Features
- **Registration/Login** with student ID and email
- **Event Browsing**: Browse upcoming and past events with filters
- **Event Registration**: Register/unregister for events
- **QR Code Pass**: Download event QR passes for attendance
- **Profile Management**: Update personal information and view statistics
- **Academic Resources**: Access timetables, exam schedules, results
- **Notifications**: Real-time notifications for new events and updates
- **Dark Mode**: Toggle between light and dark themes

### 🚀 Smart Features
- **Event Recommendation Engine**: Suggest events based on participation history
- **Gamification System**: Earn badges for attending events
- **Feedback System**: Rate and review events
- **QR Code Attendance**: Scan QR codes for event attendance
- **AI Chatbot**: FAQ system for common questions
- **Real-time Notifications**: Socket.io powered live updates
- **Responsive Design**: Mobile-first responsive design

## 🛠️ Tech Stack

### Frontend
- **React 18** with Next.js 14
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **React Query** for data fetching
- **Socket.io Client** for real-time updates
- **Recharts** for analytics charts
- **React Hook Form** for form handling
- **Framer Motion** for animations

### Backend
- **Node.js** with Express.js
- **MySQL** database with connection pooling
- **JWT** authentication
- **Socket.io** for real-time communication
- **Multer** for file uploads
- **QRCode** generation
- **Bcrypt** for password hashing
- **Express Rate Limit** for security

### Database
- **MySQL 8.0+** with comprehensive schema
- **Connection pooling** for performance
- **Foreign key constraints** for data integrity
- **Indexed queries** for optimization

## 📋 Prerequisites

- **Node.js** 18+ 
- **MySQL** 8.0+
- **npm** or **yarn**

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd college-management-system

# Run the setup script
chmod +x setup.sh
./setup.sh
```

### Option 2: Manual Setup

#### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

#### 2. Database Setup

```bash
# Create MySQL database
mysql -u root -p -e "CREATE DATABASE college_management;"

# Import schema
mysql -u root -p college_management < database/schema.sql
```

#### 3. Environment Configuration

Create `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=college_management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### 4. Start the Application

```bash
# Start backend server (Terminal 1)
cd backend
npm run dev

# Start frontend server (Terminal 2)
cd frontend
npm run dev
```

#### 5. Access the Application

Open your browser and go to: **http://localhost:3000**

## 👤 Demo Credentials

### Admin Account
- **Email**: admin@college.com
- **Password**: admin123
- **Access**: Full admin panel with all management features

### Student Account
- **Email**: student@college.com
- **Password**: student123
- **Access**: Student dashboard with event registration

## 📊 Database Schema

### Core Tables
- **users**: User authentication and profiles
- **events**: Event information and management
- **registrations**: Event registration tracking
- **notices**: Announcements and notices
- **academic_resources**: File uploads and resources
- **feedback**: Event ratings and reviews
- **badges**: Gamification system
- **user_badges**: User badge achievements
- **notifications**: Real-time notifications

### Key Features
- **Role-based access control** (Admin/Student)
- **Event management** with capacity limits
- **File upload system** for academic resources
- **QR code generation** for events
- **Real-time notifications** via Socket.io
- **Analytics and reporting** system

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event (Admin)
- `PUT /api/events/:id` - Update event (Admin)
- `DELETE /api/events/:id` - Delete event (Admin)
- `POST /api/events/:id/register` - Register for event

### Analytics
- `GET /api/analytics/dashboard` - Dashboard data
- `GET /api/analytics/events` - Event analytics
- `GET /api/analytics/users` - User analytics
- `GET /api/analytics/export/:type` - Export data

## 🔧 Configuration

### Backend Configuration
- Update database credentials in `.env`
- Configure JWT secret for security
- Set up email service for notifications
- Configure file upload limits

### Frontend Configuration
- Update API URL in `next.config.js`
- Configure Socket.io connection
- Customize theme and branding
- Set up environment variables

## 📱 Mobile Support

- **Responsive design** for all screen sizes
- **Touch-friendly** interface
- **Mobile navigation** with hamburger menu
- **Progressive Web App** capabilities
- **Offline support** for basic features

## 🔒 Security Features

- **JWT authentication** with secure tokens
- **Password hashing** with bcrypt
- **Rate limiting** to prevent abuse
- **Input validation** and sanitization
- **SQL injection protection** with parameterized queries
- **CORS configuration** for cross-origin requests
- **Helmet.js** for security headers

## 🚀 Deployment

### Backend Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Frontend Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables
Ensure all environment variables are set in production:
- Database connection details
- JWT secret key
- Email service credentials
- File upload configuration

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the demo credentials
- Create an issue in the repository
- Contact the development team

## 🎉 Acknowledgments

- Built with modern web technologies
- Inspired by educational management needs
- Designed for scalability and maintainability
- Focused on user experience and accessibility

---

**Built with ❤️ for educational institutions**
