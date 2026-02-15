# Learning Management System (LMS) Project

This repository contains the source code and implementation of a Learning Management System (LMS) developed using the MERN stack (MongoDB, Express.js, React, Node.js) along with Tailwind CSS and DaisyUI for styling, Cloudinary for managing media, and Razorpay for subscription management.

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
  - [Authentication & Authorization](#authentication--authorization)
  - [Role-Based Dashboards](#role-based-dashboards)
  - [Course Management](#course-management)
  - [Quiz System](#quiz-system)
  - [Knowledge Base](#knowledge-base)
  - [Certificate Management](#certificate-management)
  - [Payment & Subscriptions](#payment--subscriptions)
  - [User Management](#user-management)
  - [Reports & Analytics](#reports--analytics)
  - [Notifications](#notifications)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [Project Structure](#project-structure)
- [License](#license)

## Overview

The Learning Management System (LMS) is a comprehensive web-based application that facilitates the management and delivery of educational content and training materials. It allows administrators to create courses, manage users, and track progress. Users can access courses, view content, and complete assessments. Additionally, it offers subscription management through Razorpay, allowing users to purchase and cancel subscriptions.

## Tech Stack

### Frontend
- **React** - UI framework
- **Tailwind CSS** - Styling
- **DaisyUI** - Component library
- **Redux Toolkit** - State management
- **React Router** - Navigation
- **React Chart.js** - Charts and visualizations
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt.js** - Password hashing
- **Cloudinary** - Media management

### Integrations
- **Razorpay** - Payment processing
- **Nodemailer** - Email services

## Features

### Authentication & Authorization
- User registration and login with JWT tokens
- Password reset and change functionality
- Role-based access control (RBAC) with permission system
- Secure password validation (uppercase, lowercase, digit, special character)
- Session management with last login tracking

### Role-Based Dashboards
- **Super Admin Dashboard** - Full system control, analytics, user management
- **Admin/HR Dashboard** - User management, course management, reports
- **Trainer Dashboard** - Course creation, lecture management, learner progress
- **Learner Dashboard** - Course enrollment, progress tracking, certificates

### Course Management
- Create, edit, and delete courses
- Course categorization and organization
- Lecture/lesson management with video content
- Course enrollment and progress tracking
- Course publishing and unpublishing

### Quiz System
- Create quizzes with multiple question types
- Support for True/False and Multiple Choice questions
- Quiz attempts and scoring
- Quiz history tracking
- Auto-certificate generation on quiz completion

### Knowledge Base
- Article creation and management system
- Version history with restore functionality
- Categories and tags organization
- Status management (published, draft, archived)
- Search and filtering capabilities
- View count tracking

### Certificate Management
- Auto-generated certificates on course completion
- Customizable certificate templates
- Download certificates in PDF/JPG formats
- Email certificates to users
- Certificate verification by ID

### Payment & Subscriptions
- Razorpay integration for payments
- Subscription plan management
- Payment history tracking
- Subscription status management

### User Management
- User CRUD operations
- Role assignment (SUPER_ADMIN, ADMIN, HR, TRAINER, LEARNER, USER)
- Organization and department management
- Job title tracking
- User activity status (active/inactive)
- Bulk user operations

### Reports & Analytics
- User statistics (registered, subscribed, active, inactive)
- Sales analytics with monthly charts
- Course progress reports
- User enrollment reports
- Export capabilities

### Notifications
- In-app notification system
- Email notifications for certificates
- Subscription-related notifications

## Prerequisites

Before running this project locally, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14.x or higher)
- [npm](https://www.npmjs.com/) (v6.x or higher)
- [MongoDB](https://www.mongodb.com/) (v4.x or higher)
- [Cloudinary](https://cloudinary.com/) account and API credentials
- [Razorpay](https://razorpay.com/) account and API credentials

## Installation

1. Clone the repository to your local machine:

   ```bash
   git clone 
   cd learning-management-system
   ```

2. Install server dependencies:

   ```bash
   cd server
   npm install
   ```

3. Install client dependencies:

   ```bash
   cd client
   npm install
   ```

## Environment Variables

Create a `.env` file in the `server` directory and add the following:

```plaintext
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=<your_mongoDB_URI>

# Frontend
FRONTEND_URL=http://localhost:5173

# JWT Authentication
JWT_SECRET=<set_JWT_secret>
JWT_EXPIRE=<set_JWT_EXP>

# Cloudinary (Media Management)
CLOUD_NAME=<your_cloudinary_name>
API_KEY=<your_cloudinary_api_key>
API_SECRET=<your_cloudinary_api_secret>

# Email (Gmail SMTP)
GMAIL_ID=<mail_id_for_sending_mail>
APP_PASSWORD=<set_app_password_in_gmail>

# Razorpay (Payment Processing)
RAZORPAY_API_KEY=<your_razorpay_api_key>
RAZORPAY_PLAN_ID=<your_subscription_plan_id>
RAZORPAY_KEY_SECRET=<your_razorpay_key_secret>
```

## Usage

1. Start the server:

   ```bash
   cd server
   npm run dev
   ```

2. Start the client:

   ```bash
   cd client
   npm run dev
   ```

3. Access the application at [http://localhost:5173](http://localhost:5173)

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `POST /api/users/reset-password` - Reset password
- `POST /api/users/change-password` - Change password

### Courses
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create course
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course
- `POST /api/courses/:id/enroll` - Enroll in course

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `POST /api/quizzes` - Create quiz
- `POST /api/quizzes/:id/attempt` - Submit quiz attempt
- `GET /api/quizzes/history` - Get quiz history

### Knowledge Base
- `GET /api/knowledge-base/articles` - Get articles
- `POST /api/knowledge-base/articles` - Create article
- `PUT /api/knowledge-base/articles/:id` - Update article
- `GET /api/knowledge-base/articles/:id/versions` - Get version history

### Certificates
- `GET /api/certificate` - Get user certificates
- `POST /api/certificate/:id/email` - Send certificate via email
- `GET /api/certificate/:id/download` - Download certificate

### Payments
- `POST /api/payment/create-order` - Create payment order
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/history` - Get payment history

### Users
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/role` - Update user role

## Project Structure

```
learning-management-system/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── Pages/            # Page components
│   │   │   ├── auth/         # Authentication pages
│   │   │   ├── course/       # Course pages
│   │   │   ├── dashboard/    # Dashboard pages
│   │   │   ├── quizzes/      # Quiz pages
│   │   │   └── ...
│   │   ├── Redux/            # Redux state management
│   │   └── ...
│   └── package.json
│
├── server/                   # Backend Node.js application
│   ├── config/               # Configuration files
│   ├── controller/           # Route controllers
│   ├── database/             # Database connection
│   ├── middleware/           # Express middleware
│   ├── models/               # Mongoose models
│   ├── routes/               # API routes
│   ├── utils/                # Utility functions
│   └── package.json
│
└── README.md
```

## License

This project is licensed under the MIT License.
