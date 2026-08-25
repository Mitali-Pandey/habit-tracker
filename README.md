# Habit Tracker with Streaks

A full-stack habit tracker where users define habits, check in once a day, and see accurate current/longest streaks — calculated strictly in the user's **local day**, not raw elapsed hours.

## Tech Stack

* **Frontend:** React (Vite), React Router, Axios, Tailwind CSS
* **Backend:** Node.js, Express
* **Database:** PostgreSQL, Prisma ORM
* **Auth:** JWT, bcrypt
* **Date/Timezone handling:** Luxon

## Features

* Signup/login with an IANA timezone (auto-detected from the browser)
* Create habits, check in for today with one click
* Backfill check-ins for past dates
* Server-calculated `currentStreak` and `longestStreak` for every habit
* Full check-in history view per habit
* Validation: rejects duplicate check-ins for the same local day, future dates, and dates before the habit existed
* Clear error messages surfaced in the UI

## Project Structure

```text
habit-tracker/
├── server/                         # Express backend
│   ├── prisma/
│   │   └── schema.prisma           # User, Habit, CheckIn models
│   └── src/
│       ├── controllers/             # auth, habit, check-in logic
│       ├── middleware/              # JWT auth middleware
│       ├── routes/                  # route definitions
│       └── utils/
│           ├── localDay.js          # UTC -> local calendar date
│           └── streaks.js           # streak calculation
│
├── client/                         # React frontend
│   └── src/
│       ├── pages/                  # Login, Signup, Dashboard
│       └── api.js                  # axios instance with auth interceptor
│
└── docs/
    └── WALKTHROUGH.md              # How local-day and streak logic works
```

For a detailed explanation of how the local-day logic and streak calculation work, see [docs/WALKTHROUGH.md](./docs/WALKTHROUGH.md).

## Setup & Running Locally

### Prerequisites

* Node.js
* PostgreSQL installed and running locally

### 1. Clone and install

```bash
git clone https://github.com/Mitali-Pandey/habit-tracker.git

cd habit-tracker

cd server

npm install

cd ../client

npm install
```

### 2. Create the database

```bash
psql -U postgres

CREATE DATABASE habit_tracker;

\q
```

### 3. Environment variables

Create a `.env` file inside `server/`:

```env
PORT=5001

DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/habit_tracker"

JWT_SECRET=mySecret123
```

### 4. Run migrations

```bash
cd server

npx prisma migrate dev
```

### 5. Start the backend

```bash
cd server

node server.js
```

Runs at `http://localhost:5001`

### 6. Start the frontend

```bash
cd client

npm run dev
```

Runs at `http://localhost:5173`
