#!/bin/bash

# College Management System Setup Script
echo "🚀 Setting up College Management System..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

# Check if MySQL is installed
if ! command -v mysql &> /dev/null; then
    print_warning "MySQL is not installed. Please install MySQL 8.0+ from https://dev.mysql.com/downloads/"
    print_warning "You can also use XAMPP, WAMP, or MAMP for easier setup."
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) detected"

# Install backend dependencies
print_status "Installing backend dependencies..."
cd backend
npm install
if [ $? -eq 0 ]; then
    print_success "Backend dependencies installed successfully"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -eq 0 ]; then
    print_success "Frontend dependencies installed successfully"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

cd ..

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_status "Creating .env file..."
    cat > .env << EOF
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=gunmaxx
DB_NAME=college_management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_secure_$(openssl rand -hex 32)
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
EOF
    print_success ".env file created"
    print_warning "Please update the database credentials in .env file"
else
    print_status ".env file already exists"
fi

# Create uploads directory
print_status "Creating uploads directory..."
mkdir -p uploads/resources
print_success "Uploads directory created"

# Database setup instructions
print_status "Database Setup Instructions:"
echo ""
echo "1. Make sure MySQL is running"
echo "2. Create a database named 'college_management':"
echo "   mysql -u root -p -e 'CREATE DATABASE college_management;'"
echo ""
echo "3. Import the database schema:"
echo "   mysql -u root -p college_management < database/schema.sql"
echo ""
echo "4. Update database credentials in .env file"
echo ""

# Final instructions
print_success "Setup completed successfully!"
echo ""
echo "📋 Next Steps:"
echo "1. Configure your database (see instructions above)"
echo "2. Update .env file with your database credentials"
echo "3. Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "4. In a new terminal, start the frontend:"
echo "   cd frontend && npm run dev"
echo ""
echo "5. Open your browser and go to:"
echo "   http://localhost:3000"
echo ""
echo "👤 Demo Credentials:"
echo "   Admin: admin@college.com / admin123"
echo "   Student: student@college.com / student123"
echo ""
echo "🎉 Happy coding!"
