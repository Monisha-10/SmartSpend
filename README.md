# SmartSpend - Personal Expense & Budget Tracker

A full-stack MERN application for tracking income, expenses, budgets, and financial goals with smart alerts and spending analysis.

## Features

- **Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Dashboard**: Overview of income, expenses, balance, budgets, and smart alerts
- **Income Management**: Add, view, edit, delete income transactions
- **Expense Management**: CRUD operations for expenses with 8+ categories
- **Monthly Budget**: Set total and category-wise budgets with progress tracking
- **Smart Alerts**: Automatic 75%, 90%, 100%+ budget usage warnings
- **Recurring Expenses**: Support for monthly recurring expenses (rent, subscriptions, etc.)
- **Transactions**: Unified transaction view with search, filter, and sort
- **Spending Analysis**: Monthly comparisons, category breakdown, and insights
- **Savings Goals**: Create and track progress toward financial goals
- **CSV Export**: Export filtered transactions to CSV
- **Dashboard Quick Actions**: Fast access to common operations
- **Responsive Design**: Mobile-friendly interface

## Tech Stack

- **Frontend**: React + Vite + React Router
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT + bcrypt
- **Charts**: Recharts
- **Currency**: INR (₹)
- **API**: REST

## Project Structure

```
smartspend/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   ├── pages/                  # Page components
│   │   ├── services/               # API services
│   │   ├── hooks/                  # Custom hooks
│   │   ├── utils/                  # Utility functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── server/                          # Node.js backend
│   ├── models/                     # Mongoose models
│   ├── routes/                     # API routes
│   ├── controllers/                # Route controllers
│   ├── middleware/                 # Custom middleware
│   ├── utils/                      # Utility functions
│   ├── server.js
│   └── package.json
├── .gitignore
├── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Environment Setup

1. **Copy environment file**:
   ```bash
   cp .env.example .env
   ```

2. **Update .env with your values**:
   - `MONGO_URI`: MongoDB connection string
   - `JWT_SECRET`: Any secure random string
   - `PORT`: Backend port (default: 5000)
   - `VITE_API_URL`: Frontend API URL (default: http://localhost:5000/api)

### MongoDB Setup

- **Local MongoDB**: Ensure MongoDB is running on `mongodb://localhost:27017`
- **Cloud (MongoDB Atlas)**: Use connection string like `mongodb+srv://user:password@cluster.mongodb.net/smartspend`

### Installation

1. **Install dependencies**:
   ```bash
   # Backend
   cd server
   npm install

   # Frontend
   cd ../client
   npm install
   ```

### Running the Application

**Terminal 1 - Start Backend**:
```bash
cd server
npm start
```
Backend runs on `http://localhost:5000`

**Terminal 2 - Start Frontend**:
```bash
cd client
npm run dev
```
Frontend runs on `http://localhost:5173`

## API Overview

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Income
- `GET /api/income` - Get all income
- `POST /api/income` - Add income
- `PUT /api/income/:id` - Update income
- `DELETE /api/income/:id` - Delete income

### Expenses
- `GET /api/expenses` - Get all expenses
- `POST /api/expenses` - Add expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### Budget
- `GET /api/budgets` - Get current budget
- `POST /api/budgets` - Create budget
- `PUT /api/budgets/:id` - Update budget

### Recurring Expenses
- `GET /api/recurring` - Get recurring expenses
- `POST /api/recurring` - Add recurring expense
- `PUT /api/recurring/:id` - Update recurring expense
- `DELETE /api/recurring/:id` - Delete recurring expense

### Savings Goals
- `GET /api/goals` - Get savings goals
- `POST /api/goals` - Create goal
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal

### Dashboard & Analysis
- `GET /api/dashboard` - Dashboard summary
- `GET /api/analysis` - Spending analysis

## Usage

1. **Register & Login**: Create account or login with credentials
2. **Set Budget**: Set monthly budget and optional category budgets
3. **Add Income**: Record income from various sources
4. **Add Expenses**: Log expenses by category
5. **View Dashboard**: See overview, alerts, and quick stats
6. **Analyze Spending**: Review monthly trends and category breakdown
7. **Manage Goals**: Create and track savings goals
8. **Export Data**: Download transactions as CSV

## Expense Categories

- Food
- Travel
- Shopping
- Bills
- Education
- Health
- Entertainment
- Other

## Security Features

- JWT-based authentication
- bcrypt password hashing
- Protected API routes with middleware
- User isolation (users can only access their own data)
- Input validation
- Error handling with no sensitive info leakage

## Data Models

### User
- name, email, password, timestamps

### Income
- userId, amount, source, date, description, timestamps

### Expense
- userId, amount, category, date, description, timestamps

### Budget
- userId, month, year, totalBudget, categoryBudgets, timestamps

### RecurringExpense
- userId, name, amount, category, nextDueDate, frequency, active, timestamps

### SavingsGoal
- userId, name, targetAmount, currentAmount, targetDate, timestamps

## Notes

- All transactions are associated with authenticated users
- Budget alerts calculated from actual transaction data
- Charts and analysis use real backend data
- Currency displayed in INR (₹)
- Dates in DD-MM-YYYY format
- Mobile responsive design
- No external AI APIs used

## License

MIT
