-- College Management System Database Schema
-- Create database
CREATE DATABASE IF NOT EXISTS college_management;
USE college_management;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
    department VARCHAR(100),
    student_id VARCHAR(50) UNIQUE,
    phone VARCHAR(20),
    avatar VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Events table
CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type ENUM('seminar', 'workshop', 'hackathon', 'fest', 'lecture', 'other') NOT NULL,
    department VARCHAR(100),
    date DATE NOT NULL,
    time TIME NOT NULL,
    location VARCHAR(255),
    max_participants INT DEFAULT 100,
    current_participants INT DEFAULT 0,
    registration_deadline DATETIME,
    qr_code VARCHAR(500),
    status ENUM('active', 'cancelled', 'completed') DEFAULT 'active',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Event registrations table
CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    status ENUM('pending', 'approved', 'declined') DEFAULT 'pending',
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    attendance_status ENUM('present', 'absent', 'pending') DEFAULT 'pending',
    attendance_time TIMESTAMP NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (event_id, user_id)
);

-- Notices table
CREATE TABLE IF NOT EXISTS notices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    target_audience ENUM('all', 'students', 'admin') DEFAULT 'all',
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Academic resources table
CREATE TABLE IF NOT EXISTS academic_resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    resource_type ENUM('timetable', 'syllabus', 'exam_schedule', 'result', 'other') NOT NULL,
    department VARCHAR(100),
    file_path VARCHAR(500),
    file_name VARCHAR(255),
    file_size INT,
    semester VARCHAR(20),
    academic_year VARCHAR(20),
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_feedback (event_id, user_id)
);

-- Badges table
CREATE TABLE IF NOT EXISTS badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(255),
    points_required INT DEFAULT 0,
    criteria TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User badges table
CREATE TABLE IF NOT EXISTS user_badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    badge_id INT NOT NULL,
    earned_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_badge (user_id, badge_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'error') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    dark_mode BOOLEAN DEFAULT FALSE,
    email_notifications BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_preferences (user_id)
);

-- Insert demo admin user (password: admin123)
INSERT INTO users (name, email, password, role, department) VALUES 
('Admin User', 'admin@college.com', '$2b$10$tzKKcl8xs.I9EDuQhpb/n.R2Z4v8drrxEo8pn9Ks0W3DSExEQLvQm', 'admin', 'Administration');

-- Insert demo student user (password: student123)
INSERT INTO users (name, email, password, role, department, student_id, phone) VALUES 
('John Doe', 'student@college.com', '$2b$10$3NrMfys7QO8kzSMs/3fs4egkFqjjyGlWL9qc645AhbPyt3Cn2VtmW', 'student', 'Computer Science', 'CS2023001', '9876543210'),
('Jane Smith', 'jane@college.com', '$2b$10$3NrMfys7QO8kzSMs/3fs4egkFqjjyGlWL9qc645AhbPyt3Cn2VtmW', 'student', 'Electronics', 'ECE2023001', '9876543211'),
('Mike Johnson', 'mike@college.com', '$2b$10$3NrMfys7QO8kzSMs/3fs4egkFqjjyGlWL9qc645AhbPyt3Cn2VtmW', 'student', 'Mechanical', 'ME2023001', '9876543212');

-- Insert sample events
INSERT INTO events (title, description, event_type, department, date, time, location, max_participants, registration_deadline, created_by) VALUES 
('Hackathon 2025 - AI/ML Innovation', 'Annual hackathon focusing on AI and Machine Learning innovations. Build amazing projects and win exciting prizes!', 'hackathon', 'Computer Science', '2025-02-15', '09:00:00', 'Main Auditorium', 200, '2025-02-10 23:59:59', 1),
('Cultural Fest 2025', 'Annual cultural festival featuring music, dance, drama, and art exhibitions from all departments.', 'fest', 'All Departments', '2025-03-20', '18:00:00', 'Open Air Theater', 500, '2025-03-15 23:59:59', 1),
('Guest Lecture on AI Ethics', 'Renowned professor discussing the ethical implications of artificial intelligence in modern society.', 'lecture', 'Computer Science', '2025-01-25', '14:00:00', 'Lecture Hall 1', 100, '2025-01-20 23:59:59', 1),
('Web Development Workshop', 'Hands-on workshop covering modern web development technologies including React, Node.js, and databases.', 'workshop', 'Computer Science', '2025-02-05', '10:00:00', 'Computer Lab 2', 50, '2025-02-01 23:59:59', 1),
('Robotics Seminar', 'Latest trends in robotics and automation with live demonstrations.', 'seminar', 'Mechanical', '2025-02-28', '11:00:00', 'Engineering Block', 80, '2025-02-25 23:59:59', 1);

-- Insert sample notices
INSERT INTO notices (title, content, priority, target_audience, department, created_by) VALUES 
('Mid-term Examinations Schedule', 'Mid-term examinations will commence from October 15th. Please check the detailed schedule in the academic resources section.', 'high', 'students', 'All Departments', 1),
('Annual Fest Registration Deadline', 'Registration for Annual Cultural Fest closes on October 10th. Don\'t miss out on this amazing opportunity!', 'medium', 'students', 'All Departments', 1),
('Library Extended Hours', 'The library will remain open until 10 PM during examination period starting next week.', 'low', 'students', 'All Departments', 1),
('New Course Registration', 'Registration for new elective courses is now open. Please contact your academic advisor for guidance.', 'medium', 'students', 'All Departments', 1);

-- Insert sample badges
INSERT INTO badges (name, description, icon, points_required, criteria) VALUES 
('Tech Enthusiast', 'Attended 5+ tech events', '💻', 5, 'Attend 5 technology-related events'),
('Cultural Star', 'Active participant in cultural events', '🎭', 3, 'Participate in 3 cultural events'),
('Academic Achiever', 'Excellent academic performance', '🏆', 10, 'Maintain high grades and attendance'),
('Event Organizer', 'Helped organize college events', '🎪', 8, 'Volunteer in event organization'),
('Social Butterfly', 'Active in social activities', '🦋', 6, 'Participate in various social events'),
('Innovation Leader', 'Contributed to innovative projects', '💡', 12, 'Lead or contribute to innovative projects');

-- Insert user preferences for demo users
INSERT INTO user_preferences (user_id, dark_mode, email_notifications, push_notifications) VALUES 
(1, FALSE, TRUE, TRUE),
(2, TRUE, TRUE, TRUE),
(3, FALSE, TRUE, FALSE),
(4, TRUE, FALSE, TRUE);

-- Insert sample feedback
INSERT INTO feedback (event_id, user_id, rating, comments) VALUES 
(1, 2, 5, 'Amazing hackathon! Learned a lot about AI and ML.'),
(2, 2, 4, 'Great cultural fest with diverse performances.'),
(1, 3, 4, 'Well organized event with good mentors.'),
(3, 2, 5, 'Excellent lecture on AI ethics. Very informative.'),
(4, 3, 4, 'Good workshop covering modern web technologies.');
