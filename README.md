# Sweety – The Glucose Tracker

A full-stack blood glucose tracking application that allows users to securely manage daily glucose readings and view daily, month-to-date, and previous-month reports.

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected routes
- Users can access only their own glucose readings

### Glucose Reading Management
- Add, view, edit, and delete glucose readings
- Four daily time slots:
  - Morning (Fasting)
  - After breakfast
  - After lunch
  - After dinner
- Glucose values must be whole numbers between 40 and 600 mg/dL
- Only one reading per time slot per day
- Maximum four readings per day
- Future dates are not allowed

### Reports
- Daily glucose report
- Month-to-date report
- Previous-month report
- Highest glucose value
- Lowest glucose value
- Average glucose value
- Total number of readings
- Friendly empty states when no readings are available

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| API communication | Axios |
| Version control | Git, GitHub |

## Project Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/TejasDaphal/sweety-the-glucose-tracker.git
cd sweety-the-glucose-tracker
```

### 2. Configure PostgreSQL

Create a PostgreSQL database named:

```sql
CREATE DATABASE sweety_db;
```

### 3. Configure the backend

Open a terminal in the backend directory:

```bash
cd backend
npm ci
```

Create a `.env` file by copying `.env.example`.

Configure the following variables:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET="your_long_random_secret"
JWT_EXPIRES_IN="1d"
PORT=5000
```

Replace the database username, password, and JWT secret with your own local values.

### 4. Apply database migrations

From the backend directory:

```bash
npx prisma migrate deploy
npx prisma generate
```

### 5. Seed demo data

```bash
npm run seed
```

This creates a demo account and sample glucose readings.

**Demo login:**

- Email: `demo@example.com`
- Password: `Password123!`

### 6. Start the backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 7. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm ci
```

Create a `.env` file in the frontend directory using `.env.example`.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 8. Start the frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser.

## API Endpoints

All protected endpoints require a JWT access token in the Authorization header:

```text
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get authenticated user profile |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Add a glucose reading |
| GET | `/api/readings` | Get the user's readings |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date report |
| GET | `/api/reports/monthly?month=YYYY-MM` | Previous-month report |

The monthly endpoint accepts a reference month and returns the entire preceding calendar month. For example, `month=2026-11` returns October 2026.

## Validation Rules

- Glucose value is required.
- Glucose value must be a whole number between 40 and 600 mg/dL.
- Only one reading is allowed per time slot per day.
- A maximum of four readings is allowed per day.
- Future reading dates are not permitted.
- Each user can access only their own readings.

## Testing

The application has been manually tested for:

- User registration and login
- Authentication and protected routes
- Adding glucose readings
- Editing and deleting readings
- Reading validation and duplicate-slot restrictions
- Daily, month-to-date, and previous-month reports
- Empty report states
- Frontend production build and lint checks

To run the frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

Backend API behavior has been manually tested. An automated backend test suite is not yet included.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private API endpoints.
- Database queries are scoped to the authenticated user.
- Environment files containing secrets are excluded from Git.

## Notes and Future Improvements

- Add automated backend and frontend tests.
- Add pagination for glucose reading history.
- Add graphical glucose trends and charts.
- Improve report export functionality.
- Add Docker-based deployment.
- Add reminder notifications for glucose readings.

## Author

**Tejas Daphal**

GitHub: [TejasDaphal](https://github.com/TejasDaphal)