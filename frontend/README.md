# HunarHub – Frontend

## Overview

The HunarHub frontend is developed using React and Vite. It provides an interactive and responsive user interface for customers, local entrepreneurs, and administrators.

The frontend communicates with the HunarHub backend through REST APIs to manage authentication, products, orders, service requests, reviews, complaints, and platform administration.

## Technologies Used

- React 19
- Vite 8
- JavaScript (ES6+)
- HTML5
- CSS3
- ESLint

## Main Features

### Customer Interface
- User registration and login.
- Browse and search products.
- View product details and entrepreneur profiles.
- Place and track orders.
- Submit service requests.
- View reviews and ratings.
- Submit and track complaints.
- Manage personal profile.

### Entrepreneur Interface
- Entrepreneur dashboard.
- Product management.
- Order management.
- Incoming service request management.
- Business profile management.
- Availability management.
- Earnings overview.
- Complaint management.

### Admin Interface
- Entrepreneur verification.
- Product management.
- Category management.
- Order monitoring.
- Service request monitoring.
- Complaint management.
- Platform analytics and reports.

## Project Structure

```text
frontend/
│
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── AdminAnalytics.jsx
│   │   ├── AdminComplaints.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminOrders.jsx
│   │   ├── AdminProducts.jsx
│   │   ├── AdminServiceRequests.jsx
│   │   ├── Auth.jsx
│   │   ├── Availability.jsx
│   │   ├── BrowseProducts.jsx
│   │   ├── BusinessProfile.jsx
│   │   ├── Complaints.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Earnings.jsx
│   │   ├── EntrepreneurOrders.jsx
│   │   ├── EntrepreneurServiceRequests.jsx
│   │   ├── MyOrders.jsx
│   │   ├── Products.jsx
│   │   ├── Profile.jsx
│   │   └── ServiceRequests.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
└── package.json
```

## Installation

Make sure Node.js and npm are installed.

Open a terminal inside the frontend directory:

```bash
cd frontend
npm install
```

## Run the Development Server

```bash
npm run dev
```

The frontend development server runs at:

`http://localhost:5173`

Make sure the HunarHub backend is also running on port 5000.

## Build for Production

To create a production build:

```bash
npm run build
```

## Run ESLint

To check code quality and identify potential issues:

```bash
npm run lint
```

## Backend Integration

The frontend communicates with the Express.js backend using REST API endpoints.

Backend URL during local development:

`http://localhost:5000`

The backend provides authentication, product, order, service request, review, category, availability, complaint, and admin APIs.

## Project Information

**Project Name:** HunarHub

**Project Type:** Full Stack Web Application

**Frontend Framework:** React

**Build Tool:** Vite

**Internship Organization:** UnifiedMentor

**Domain:** Full Stack Web Development