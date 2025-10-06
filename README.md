# 🎓 College Event Management System

A comprehensive event registration and management system for colleges built with Node.js, Express, MySQL, and EJS. This system allows students to register for events and administrators to manage events and student data efficiently.

## ✨ Features

### 🎯 **Student Features**
- **User Authentication**: Secure login/signup with password hashing
- **Profile Management**: Update personal information with validation
- **Event Registration**: Browse and register for available events
- **Event Management**: View registered events and cancel registrations
- **Responsive Dashboard**: Modern UI with sidebar navigation

### 👨‍💼 **Admin Features**
- **Admin Dashboard**: Comprehensive statistics and overview
- **Event Management**: Create, edit, delete, and manage events
- **Student Management**: View and manage student accounts
- **Registration Tracking**: Monitor event registrations
- **Analytics**: View event statistics and participation data

### 🎨 **UI/UX Features**
- **Modern Design**: Beautiful glassmorphism UI with Tailwind CSS
- **Responsive Layout**: Works perfectly on all device sizes
- **Interactive Elements**: Smooth animations and transitions
- **Error Handling**: Comprehensive error messages and validation
- **Loading States**: User-friendly loading indicators

## 🚀 **Quick Start**

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MySQL (optional - mock database included)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Venkatatejadegala/Capstone-Project.git
   cd Capstone-Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the application**
   ```bash
   # Using mock database (no MySQL required)
   node app-mock.js
   
   # Or using real MySQL database
   node app.js
   ```

4. **Access the application**
   - Open your browser and go to `http://localhost:3000`
   - Login with demo credentials (see below)

## 🔐 **Demo Credentials**

### Admin Account
- **Email**: `admin@college.edu`
- **Password**: `admin123`

### Student Account
- **Email**: `student@college.edu`
- **Password**: `student123`

## 📊 **Available Events (25 Total)**

The system includes a diverse range of events:

### 🎓 **Academic & Professional**
- Career Fair 2025
- Science Exhibition
- Literary Festival
- AI & Machine Learning Seminar
- Investment & Finance Workshop

### 🎨 **Creative & Cultural**
- Cultural Fest
- Art Exhibition
- Photography Workshop
- Dance Workshop
- Book Reading Club

### 💻 **Technology & Innovation**
- Hackathon 2025
- Robotics Workshop
- Gaming Tournament

### 🎵 **Entertainment**
- Music Concert
- Stand-up Comedy Night
- Movie Screening & Discussion

### 🌱 **Wellness & Community**
- Yoga & Meditation Retreat
- Environmental Awareness Campaign
- Volunteer Community Service

### 🍳 **Life Skills**
- Cooking Masterclass
- Entrepreneurship Summit

## 🛠️ **Technology Stack**

- **Backend**: Node.js, Express.js
- **Database**: MySQL (with mock database option)
- **Frontend**: EJS templating, Tailwind CSS
- **Authentication**: bcrypt for password hashing
- **Session Management**: express-session
- **Icons**: Font Awesome

## 📁 **Project Structure**

```
Capstone-Project/
├── models/
│   ├── db.js              # MySQL database connection
│   └── mock-db.js         # Mock database for testing
├── routes/
│   ├── auth.js            # Authentication routes
│   └── admin.js           # Admin management routes
├── views/
│   ├── admin/             # Admin panel views
│   ├── dashboard.ejs      # Student dashboard
│   ├── login.ejs          # Login page
│   └── error.ejs          # Error page
├── public/
│   └── styles.css         # Custom styles
├── app.js                 # Main application (MySQL)
├── app-mock.js           # Mock database application
└── README.md             # Project documentation
```

## 🔧 **Configuration**

### Environment Variables
Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=college_events
SESSION_SECRET=your_secret_key
PORT=3000
```

### Database Setup
If using MySQL, run the SQL script in `database_setup.sql` to create the required tables.

## 🎯 **Key Features Implemented**

### ✅ **Authentication & Security**
- Password hashing with bcrypt
- Session management
- Input validation and sanitization
- SQL injection prevention

### ✅ **Event Management**
- CRUD operations for events
- Registration tracking
- Capacity management
- Deadline validation

### ✅ **User Experience**
- Responsive design
- Real-time feedback
- Error handling
- Loading states

### ✅ **Admin Panel**
- Event statistics
- Student management
- Registration monitoring
- Bulk operations

## 🚀 **Recent Improvements**

- **Enhanced UI**: Modern glassmorphism design with Tailwind CSS
- **Sidebar Navigation**: Improved user experience with persistent navigation
- **Form Validation**: Comprehensive client and server-side validation
- **Error Handling**: Beautiful error pages and user feedback
- **Mock Database**: Complete mock database for testing without MySQL
- **Performance**: Optimized queries and page loading
- **Responsive Design**: Mobile-first approach with perfect mobile experience

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 **Author**

**Venkata Teja Degala**
- GitHub: [@Venkatatejadegala](https://github.com/Venkatatejadegala)

## 🙏 **Acknowledgments**

- Tailwind CSS for the beautiful UI framework
- Font Awesome for the comprehensive icon library
- Express.js community for the excellent documentation
- All contributors who helped improve this project

---

**🎉 Ready to manage college events efficiently!**