# FinTrack — Personal Finance Manager

A full-stack personal finance web application for tracking income, expenses, monthly budgets, and spending habits.

## Tech Stack

- **Frontend:** React 18 (Vite), Bootstrap 5, Chart.js (`react-chartjs-2`), Axios, React Router
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB (Mongoose) for live app persistence + MySQL reference schema (`database/schema.sql`)

## Key Features

- Secure user registration and login with bcrypt password hashing and JWT authentication
- Dashboard with live balance, monthly income/expense KPIs, savings rate, and spending charts
- Full CRUD for transactions with search, type/category/month filters, and CSV export
- Monthly budget planner with progress tracking and overspending alerts
- Custom income and expense category manager

## Running Locally in VS Code

### 1. Prerequisites
- Node.js (v18 or higher)
- MongoDB running locally or a free MongoDB Atlas cluster

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and update the values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fintrack
JWT_SECRET=your_super_secret_key_change_this
NODE_ENV=development
```

### 3. Install Dependencies
Open a terminal in the project root folder and run:

```bash
npm run install-all
```

### 4. (Optional) Seed Sample Data
Populate a demo account (`demo@fintrack.app` / `demo1234`) with sample transactions and budgets:

```bash
npm run seed
```

### 5. Start Development Servers
Open two terminals in VS Code:

**Terminal 1 (Backend):**
```bash
npm run dev:server
```

**Terminal 2 (Frontend):**
```bash
npm run dev:client
```

Open `http://localhost:5173` in your browser.

## Deploying as a Single App on Render

1. Push this project to a GitHub repository.
2. Create a free MongoDB Atlas cluster and copy your connection string.
3. On [Render](https://render.com), click **New + -> Web Service** and connect your GitHub repo.
4. Use these settings:
   - **Runtime:** Node
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
5. Add Environment Variables in Render:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random string
   - `NODE_ENV` = `production`
6. Click **Create Web Service**. Express automatically serves the built React app and handles `/api/*` routes from the same URL.
