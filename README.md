# Sweety – The Glucose Tracker

A full-stack blood glucose tracking application that allows users to securely manage daily glucose readings, monitor glucose trends, and view daily, month-to-date, and previous-month reports.

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes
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
- Future reading dates are not allowed

### Reports and Visualizations
- Daily glucose report
- Month-to-date report
- Previous-month report
- Highest glucose value
- Lowest glucose value
- Average glucose value, rounded to one decimal place
- Total number of readings
- Friendly empty states when no readings are available
- Daily and month-wise glucose trend charts

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| API communication | Axios |
| Charts | Recharts |
| Testing | Jest, Supertest |
| Version Control | Git, GitHub |

## Project Structure

```text
sweety-glucose-tracker/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── seed.js
│   ├── scripts/
│   │   └── test-db-deploy.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── load-test-env.js
│   │   ├── reading.test.js
│   │   └── report.test.js
│   ├── jest.config.js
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

Make sure PostgreSQL is running.

### 3. Configure the backend

Open a terminal in the backend directory:

```bash
cd backend
npm ci
```

Create a `.env` file using `.env.example`.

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

Run:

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

Open a second terminal from the project root:

```bash
cd frontend
npm ci
```

Create a `.env` file in the frontend directory using `.env.example`.

Configure:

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

Protected endpoints require a JWT access token in the Authorization header:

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
| GET | `/api/readings` | Get the authenticated user's readings |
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

The backend automated test suite uses Jest and Supertest.

It contains **30 automated tests across three test suites**:

- Authentication tests
- Glucose reading API tests
- Glucose report API tests

### Configure the test database

Create a separate PostgreSQL database named:

```sql
CREATE DATABASE sweety_test_db;
```

Create `backend/.env.test` using your backend `.env` as a template. Configure its `DATABASE_URL` to point to `sweety_test_db`, not `sweety_db`.

Use a separate test JWT secret. Do not commit `.env.test` to Git.

From the backend directory, deploy migrations to the test database:

```bash
npm run test:db:deploy
```

Run the backend automated tests:

```bash
npm test
```

The test setup checks that the configured database is `sweety_test_db` before running the suite.

### Frontend checks

From the frontend directory:

```bash
npm run lint
npm run build
```

The backend test suite, frontend lint, and production build have been successfully verified during development.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private API endpoints.
- Database queries are scoped to the authenticated user.
- Environment files containing secrets are excluded from Git.
- Automated tests use a separate test database to avoid affecting development data.

## Screenshots

### Screenshot 1
![Screenshot 1](screenshots/1.png)

### Screenshot 2
![Screenshot 2](screenshots/2.png)

### Screenshot 3
![Screenshot 3](screenshots/3.png)

### Screenshot 4
![Screenshot 4](screenshots/4.png)

### Screenshot 5
![Screenshot 5](screenshots/5.png)

### Screenshot 6
![Screenshot 6](screenshots/6.png)

### Screenshot 7
![Screenshot 7](screenshots/7.png)
## Notes

### Assumptions

- All glucose readings are recorded in mg/dL.
- The application supports four fixed daily reading slots: Morning (Fasting), After breakfast, After lunch, and After dinner.
- Only one reading is allowed per slot per date, with a maximum of four readings per day.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Month-to-date reports cover the first day of the selected month through the selected date.
- Monthly reports display the previous complete calendar month.
- Seeded demo readings are sample data for demonstration and testing purposes only.

### Future Improvements

- Add pagination for glucose reading history.
- Improve report export functionality.
- Add Docker-based deployment.
- Add reminder notifications for glucose readings.
- Add additional automated frontend tests.
## Author

**Tejas Daphal**

GitHub: https://github.com/TejasDaphal

Repository: https://github.com/TejasDaphal/sweety-the-glucose-tracker
