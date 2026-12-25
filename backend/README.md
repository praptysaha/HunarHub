# HunarHub – Backend

## Overview

The HunarHub backend is developed using Node.js and Express.js. It provides RESTful APIs to support the customer, entrepreneur, and administrator modules of the HunarHub digital marketplace.

The backend manages user authentication, product operations, orders, service requests, reviews, complaints, entrepreneur availability, and administrative activities.

MongoDB is used as the database, with Mongoose for data modelling and database operations.

## Technologies Used

- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Multer
- CORS
- dotenv
- Nodemon

## Main Features

### Authentication
- User registration.
- User login.
- Password hashing using bcryptjs.
- Token-based authentication using JWT.
- Protected API routes.

### Product Management
- Create and manage products.
- Update and delete products.
- Retrieve product information.
- Manage product images and uploads.

### Order Management
- Create product orders.
- Retrieve customer orders.
- Manage entrepreneur orders.
- Update order status.
- Track completed and rejected orders.

### Service Request Management
- Submit service requests.
- Retrieve customer service requests.
- Manage incoming entrepreneur requests.
- Update service request status.

### Reviews and Ratings
- Submit reviews for completed orders.
- Store customer ratings and feedback.
- Calculate product or entrepreneur ratings.

### Admin Management
- Entrepreneur verification.
- Product and category management.
- Order monitoring.
- Service request monitoring.
- Complaint management.
- Platform analytics and reports.

### Additional Features
- Entrepreneur availability management.
- Complaint submission and tracking.
- MongoDB database integration.
- Image upload using Multer.
- API health check endpoint.

## Project Structure

```text
backend/
│
├── config/
│   ├── db.js
│   └── multerConfig.js
│
├── controllers/
│   ├── adminController.js
│   ├── authController.js
│   ├── availabilityController.js
│   ├── categoryController.js
│   ├── complaintController.js
│   ├── orderController.js
│   ├── productController.js
│   ├── reviewController.js
│   └── serviceRequestController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   ├── Category.js
│   ├── Complaint.js
│   ├── Order.js
│   ├── Product.js
│   ├── Review.js
│   ├── ServiceRequest.js
│   └── User.js
│
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── availabilityRoutes.js
│   ├── categoryRoutes.js
│   ├── complaintRoutes.js
│   ├── orderRoutes.js
│   ├── productRoutes.js
│   ├── reviewRoutes.js
│   └── serviceRequestRoutes.js
│
├── uploads/
├── createAdmin.js
├── seedCategories.js
├── server.js
└── package.json
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB database

### 1. Install Dependencies

Open a terminal inside the backend directory:

```bash
cd backend
npm install
```

### 2. Environment Configuration

Create a `.env` file inside the backend directory.

Configure the required environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Keep all credentials and secret keys private. Never upload the `.env` file to a public GitHub repository.

### 3. Start the Backend Server

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The backend server runs at:

`http://localhost:5000`

## API Endpoints

| API Prefix | Description |
|---|---|
| `/api/auth` | User authentication |
| `/api/products` | Product management |
| `/api/orders` | Order management |
| `/api/service-requests` | Service request management |
| `/api/reviews` | Reviews and ratings |
| `/api/admin` | Administrative operations |
| `/api/categories` | Category management |
| `/api/availability` | Entrepreneur availability |
| `/api/complaints` | Complaint management |

### Health Check

Endpoint:

`GET /api/health`

This endpoint checks whether the backend API is running.

Example response:

```json
{
  "success": true,
  "message": "HunarHub API is working!"
}
```

## Database Models

The application uses the following MongoDB models:

- User
- Product
- Category
- Order
- ServiceRequest
- Review
- Complaint

Mongoose is used to define schemas and interact with the MongoDB database.

## Authentication and Security

- Passwords are hashed using bcryptjs.
- JSON Web Tokens are used for authentication.
- Protected routes use authentication middleware.
- Environment variables are used for sensitive configuration.
- CORS is enabled for frontend-backend communication.

## Testing and Validation

The backend has undergone the following validation:

- Server startup testing.
- MongoDB connection testing.
- API health check testing.
- Authentication testing.
- Product management testing.
- Order management testing.
- Service request testing.
- Review and rating testing.
- Complaint management testing.
- Admin analytics testing.
- JavaScript syntax validation.

## Project Information

**Project Name:** HunarHub

**Project Type:** Full Stack Web Application

**Backend Framework:** Express.js

**Database:** MongoDB

**Internship Organization:** UnifiedMentor

**Domain:** Full Stack Web Development