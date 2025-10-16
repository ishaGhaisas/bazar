# Bazar - A Better Marketplace Experience

## Motivation

I'm an avid user of Facebook Marketplace - I love the concept of promoting reusability and finding quality electronics in great condition. However, I've encountered several pain points:

- **Platform Dependency**: Being tied to Facebook accounts limits accessibility
- **Trust Issues**: Too many scams and unreliable sellers
- **Limited Verification**: No proper user verification system

**Bazar** is my solution - a dedicated marketplace platform that prioritizes user safety, verification, and a better overall experience. While still a work in progress, it aims to create a more trustworthy and user-friendly marketplace.

## Features

### Authentication & Security
- **User Registration & Login** with JWT authentication
- **Two-Factor Authentication (2FA)** via email OTP verification
- **Account Verification** required before buying/selling
- **Secure Password** hashing with bcrypt

### Marketplace Core
- **Browse Listings** - Discover products across categories
- **Create Listings** - Post items for sale with images and descriptions
- **Order Management** - Track purchases and sales
- **User Dashboard** - Manage your listings and orders
- **Profile Management** - Customize your seller profile

### User Experience
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Modern UI** - Built with Tailwind CSS and shadcn/ui components
- **Real-time Updates** - Dynamic content updates
- **Category-based Organization** - Electronics, furniture, clothing, and more

## 🛠 Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - Latest React features
- **Redux Toolkit** - State management with persistence
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Modern component library
- **TypeScript** - Type-safe development

### Backend
- **Express.js** - Node.js web framework
- **Prisma** - Database ORM and migrations
- **PostgreSQL** - Reliable database
- **JWT** - Secure authentication tokens
- **Nodemailer** - Email service for OTP verification
- **bcrypt** - Password hashing

### Development Tools
- **TypeScript** - Type safety across the stack
- **ESLint** - Code linting and formatting
- **Docker** - Containerization support
- **Prisma Studio** - Database management

## Project Structure

```
bazar/
├── apps/
│   ├── frontend/          # Next.js frontend application
│   │   ├── src/
│   │   │   ├── app/       # App Router pages
│   │   │   ├── components/ # Reusable UI components
│   │   │   ├── lib/       # Utilities and API functions
│   │   │   └── store/     # Redux store and slices
│   │   └── package.json
│   └── backend/           # Express.js backend API
│       ├── src/
│       │   ├── routes/    # API route handlers
│       │   ├── middleware/ # Custom middleware
│       │   └── lib/       # Database and utilities
│       └── package.json
├── prisma/               # Database schema and migrations
│   ├── schema.prisma     # Database schema
│   └── migrations/       # Database migration files
├── docker-compose.yml    # Docker services configuration
└── package.json          # Root package configuration
```

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL database
- Gmail account (for OTP emails)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bazar
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create `.env` files in both frontend and backend directories:

   **Backend (.env):**
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/bazar"
   JWT_SECRET="your-super-secret-jwt-key"
   EMAIL_USER="your-email@gmail.com"
   EMAIL_PASS="your-gmail-app-password"
   PORT=5000
   ```

   **Frontend (.env.local):**
   ```env
   NEXT_PUBLIC_API_URL="http://localhost:5000"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate
   
   # Run database migrations
   npx prisma migrate dev
   
   # (Optional) Seed the database
   npm run db:seed
   ```

5. **Start the development servers**
   ```bash
   # Start backend (Terminal 1)
   npm run dev:backend
   
   # Start frontend (Terminal 2)
   npm run dev:frontend
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Prisma Studio: `npx prisma studio`

### Gmail Setup for OTP

To enable email verification:

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Create a new app password for "Bazar"
3. Use this app password in your backend `.env` file

## Authentication Flow

1. **Registration**: User creates account → OTP sent to email
2. **Verification**: User enters OTP → Account verified
3. **Login**: User logs in → Can browse and buy/sell
4. **Protected Routes**: Verified users only can access marketplace features

## Key Features Walkthrough

### For Buyers
- Browse products by category
- View detailed product information
- Create orders for items
- Track order status

### For Sellers
- Create and manage product listings
- Upload product images
- Track sales and orders
- Manage inventory

### Security Features
- Email verification required
- JWT-based authentication
- Protected API routes
- Secure password storage

##  Current Status

This project is actively under development. Current focus areas:

- ✅ User authentication and verification
- ✅ Basic marketplace functionality
- ✅ Product listings and browsing
- ✅ Order management system
- 🔄 Payment integration (Stripe)
- 🔄 Advanced search and filtering
- 🔄 Real-time messaging
- 🔄 Mobile app development

## Contributing

This is a personal project, but suggestions and feedback are welcome!



This project is for educational and portfolio purposes.

