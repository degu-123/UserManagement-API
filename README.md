# 1. User Management API 

A production-ready backend REST API for managing users, authentication, and roles.  
Built as part of my backend engineering journey and designed with **real-world practices**, scalability, and clean architecture in mind.

This project demonstrates my skills in:
- Backend API design
- Authentication & authorization
- Clean folder structure
- Git & GitHub workflow
- Real project documentation

## 2. 🛠 Tech Stack
- Node.js
- Express.js
- MongoDB
- JWT (Access Token & Refresh Token)
- bcrypt
- multer
- dotenv
- Helmet
- CORS
- Rate Limiting

## 3. How to Run the Project

### 3.1 Prerequisites
- Node.js (v16+ recommended)
- MongoDB (local or cloud)
- npm

### 3.2 Installation
bash
git clone https://github.com/degu-123/UserManagement-API.git
cd UserManagement-API
npm install

### 3.3 Environment Setup
Create a .env file in the project root:
**
PORT=5000
MONGO_URI=your_database_url
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
SUPER_ADMIN_EMAIL=your_email_ to create first admin
USER_EMAIL=your_email_to send verfication to email of users.
EMAIL_PASS=your_app password your email used for verify users.
**
### 3.4 run npm start

## 4 📂 Project Structure
config/        # Environment and               database configuration
controllers/    # Request handling                  logic
routes/         # API route                         definitions
models/         # Database schemas
middlewares/    # Authentication,                validation, security                 middlewares
services/       # Business logic                (tokens, email, etc.)
utils/          # Helper utilities
uploads/        # User uploaded                     files
app.js          # Express app                       configuration
server.js       # Application entry                    point

## 5. Core Features

### 5.1 Authentication

User registration and login
Email verification
Forgot password and reset password
Secure logout
JWT access token and refresh token rotation

###  5.2 User Management

View logged-in user profile
Update user profile
Change password with token issue-time validation
Upload avatar image

###  5.3 Authorization

Protected routes using JWT middleware
Role-based access control (user, admin)
Admin-only operations (ban user, delete user, assign admin role)

## 6. API Endpoints

### Authentication Routes (/api/auth)

POST /api/auth/register
. Description: Register a new user
  Notes: Validates input, hashes password, sends verification email
GET /api/auth/verify-email
      . Description: Verify a user's email using a token
POST /api/auth/login
    . Description: Login user
      Notes: Rate-limited, returns access & refresh token
POST /api/auth/refresh-token
    . Description: Refresh access token using refresh token
POST /api/auth/forgot-password
     . Description: Request password reset link via email
POST /api/auth/reset-password
    . Description: Reset password using token
POST /api/auth/logout
    . Description: Logout user, invalidates refresh token
    
### User Routes (/api/users) (Protected)

GET /api/users/me
   . Access: User
   . Description: View logged-in user profile
PUT /api/users/update-profile
    . Access: User
    . Description: Update logged-in user profile
PUT /api/users/update-password
     . Access: User
     . Description: Change password (checks token issue time)
POST /api/users/upload-avatar
     . Access: User
     . Description: Upload profile avatar image
DELETE /api/users/:id
    . Access: Admin
    . Description: Delete a user
PATCH /api/users/ban/:id
    . Access: Admin
    . Description: Ban a user
PATCH /api/users/make-admin/:id
    . Access: Admin
    . Description: Assign admin role
GET /api/users/views
    . Access: Admin
    . Description: View all users
    
##7 Security Considerations

- Helmet for secure HTTP headers
- Global and route-level rate limiting
- Token rotation to prevent replay attacks
- Token issue-time validation for password changes
- Centralized error handling
- Input validation middleware
- CORS policy configuration

## 8. Notes

This project is built for learning and portfolio purposes
Emphasizes clean architecture and security
Designed to be extendable for larger systems

##9. Author

Degu Kebede
Backend Developer