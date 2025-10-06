-- College Event Management System Database Setup
-- Run this SQL script to set up the database

CREATE DATABASE IF NOT EXISTS capstone_db;
USE capstone_db;

-- Users table with role support
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') DEFAULT 'student',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Student details table
CREATE TABLE IF NOT EXISTS student_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INT,
    dob DATE,
    year_of_study VARCHAR(50),
    college VARCHAR(255),
    branch VARCHAR(255),
    year VARCHAR(10),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Events table with enhanced fields
CREATE TABLE IF NOT EXISTS events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATE NOT NULL,
    event_time TIME,
    location VARCHAR(255),
    max_participants INT DEFAULT 100,
    current_participants INT DEFAULT 0,
    registration_deadline DATE,
    status ENUM('active', 'cancelled', 'completed') DEFAULT 'active',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Event registrations table
CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('registered', 'cancelled') DEFAULT 'registered',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (user_id, event_id)
);

-- Insert demo admin user (password: admin123)
INSERT INTO users (email, password, role) VALUES 
('admin@college.edu', '$2b$10$tzKKcl8xs.I9EDuQhpb/n.R2Z4v8drrxEo8pn9Ks0W3DSExEQLvQm', 'admin');

-- Insert demo student user (password: student123)
INSERT INTO users (email, password, role) VALUES 
('student@college.edu', '$2b$10$3NrMfys7QO8kzSMs/3fs4egkFqjjyGlWL9qc645AhbPyt3Cn2VtmW', 'student');

-- Insert demo student details
INSERT INTO student_details (user_id, name, age, dob, year_of_study, college, branch, year, phone) VALUES 
(2, 'John Doe', 20, '2004-01-15', '2nd Year', 'ABC College', 'Computer Science', '2023', '9876543210');

-- Insert demo events
INSERT INTO events (name, description, event_date, event_time, location, max_participants, created_by) VALUES 
('Tech Symposium 2024', 'Annual technology symposium featuring latest innovations in AI, ML, and Web Development', '2024-03-15', '09:00:00', 'Main Auditorium', 200, 1),
('Cultural Fest', 'Annual cultural festival with music, dance, and drama performances', '2024-03-20', '18:00:00', 'Open Air Theater', 500, 1),
('Sports Day', 'Inter-college sports competition including cricket, football, and athletics', '2024-03-25', '08:00:00', 'Sports Complex', 300, 1),
('Hackathon 2024', '48-hour coding competition with exciting prizes and mentorship', '2024-04-01', '10:00:00', 'Computer Lab', 100, 1);

-- Insert demo registration
INSERT INTO registrations (user_id, event_id) VALUES 
(2, 1),
(2, 3);
