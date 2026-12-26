# HunarHub – Digital Marketplace for Local Micro-Entrepreneurs

## Project Overview

HunarHub is a web-based digital marketplace designed to connect local micro-entrepreneurs, artisans, and small business owners with customers through an online platform.

The platform enables entrepreneurs to showcase their products and services, manage orders, receive service requests, and monitor their earnings. Customers can explore products, place orders, request services, submit reviews, and raise complaints.

An administrative panel provides tools for entrepreneur verification, product and category management, order monitoring, complaint management, and platform analytics.

## Objectives

- Promote local micro-entrepreneurs and small businesses.
- Provide an online marketplace for handmade products and services.
- Connect customers with local artisans and entrepreneurs.
- Simplify product ordering and service requests.
- Support transparent order and complaint management.
- Provide administrative monitoring and platform analytics.

## Key Features

### Customer Module
- Customer registration and login.
- Browse products and view product details.
- Search and filter products.
- View entrepreneur business profiles.
- Place product orders.
- Submit and track service requests.
- View order and service request history.
- Submit ratings and reviews.
- Submit and track complaints.
- Manage personal profile.

### Entrepreneur Module
- Entrepreneur registration and login.
- Manage personal and business profiles.
- Add, edit, and delete products.
- Manage product availability and stock.
- Manage incoming orders.
- Accept, reject, and complete orders.
- Manage service requests.
- Update availability for new requests.
- View earnings and dashboard statistics.

### Admin Module
- Verify and manage entrepreneurs.
- Approve or reject entrepreneur applications.
- Manage products and categories.
- Monitor customer orders.
- Monitor service requests.
- Manage customer complaints.
- View platform analytics and reports.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19 |
| Build Tool | Vite 8 |
| Backend | Node.js |
| Backend Framework | Express.js 5 |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Encryption | bcryptjs |
| Image Upload | Multer |
| API Communication | REST API |
| Code Quality | ESLint |

## Project Structure

```text
hunarhub/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── createAdmin.js
│   ├── seedCategories.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB database
- Code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/praptysaha/HunarHub.git
cd hunarhub
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add any other environment variables required by the application.

Start the backend:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## API Endpoints

| API Prefix | Description |
|---|---|
| `/api/auth` | Authentication |
| `/api/products` | Product Management |
| `/api/orders` | Order Management |
| `/api/service-requests` | Service Requests |
| `/api/reviews` | Ratings and Reviews |
| `/api/admin` | Administration and Analytics |
| `/api/categories` | Category Management |
| `/api/availability` | Entrepreneur Availability |
| `/api/complaints` | Complaint Management |
| `/api/health` | API Health Check |

## Database

HunarHub uses MongoDB with Mongoose for database management.

The main database models include:

- User
- Product
- Category
- Order
- ServiceRequest
- Review
- Complaint

## Testing and Validation

The project has undergone functional testing of the Customer, Entrepreneur, and Admin modules.

Additional validation includes:

- Frontend ESLint checks.
- Backend JavaScript syntax checks.
- Backend API health check.
- Authentication and dashboard testing.
- Product, order, and service request testing.
- Complaint and analytics testing.
- Mobile responsiveness testing.

## Future Enhancements

- Online payment gateway integration.
- Real-time notifications.
- Advanced location-based discovery.
- Customer wishlist and saved products.
- Enhanced reporting and data visualization.

## Project Purpose

HunarHub aims to support local entrepreneurship by providing small business owners and artisans with a digital platform to showcase their skills, reach customers, and grow their businesses.

---

**Project Name:** HunarHub  
**Project Type:** Full Stack Web Development  
**Internship:** UnifiedMentor  
**Domain:** Full Stack Web Development
Production deployment configuration updated.
