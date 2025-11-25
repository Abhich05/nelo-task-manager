# Task Manager

A production-ready full-stack Task Manager application built with React, Tailwind CSS, Node.js, and Express.

## Features

- User authentication (register/login) with JWT
- Full CRUD operations for tasks
- Task filtering by status, priority, and search (with debouncing)
- Task sorting by various fields
- Toggle task status (pending -> in progress -> completed)
- Cron job for task reminders (every 20 minutes)
- Manual cron trigger endpoint for demo purposes
- WCAG AA accessible UI with keyboard navigation
- Responsive design for mobile and desktop

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router v6
- Axios

### Backend
- Node.js
- Express
- SQLite (better-sqlite3)
- JWT Authentication
- node-cron for scheduled jobs

### Testing
- Vitest + React Testing Library (unit tests)
- Jest + Supertest (API tests)
- Playwright (E2E tests)

## Project Structure

```
nelo/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context providers
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   └── test/           # Unit tests
│   ├── e2e/                # E2E tests
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/    # Route handlers
│   │   ├── cron/           # Cron job configuration
│   │   ├── database/       # Database initialization
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   └── __tests__/      # API tests
│   └── package.json
├── .github/
│   └── workflows/          # GitHub Actions CI/CD
└── package.json            # Root package.json (workspaces)
```

## Setup

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/nelo-task-manager.git
cd nelo-task-manager
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file for server:
```bash
cp server/.env.example server/.env
```

4. Configure environment variables in `server/.env`:
```env
PORT=3001
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
DATABASE_PATH=./data/tasks.db
NODE_ENV=development
CRON_INTERVAL_MINUTES=20
DEMO_MODE=true
CORS_ORIGIN=http://localhost:5173
```

### Running the Application

**Development mode (both client and server):**
```bash
npm run dev
```

**Run only the server:**
```bash
npm run dev:server
```

**Run only the client:**
```bash
npm run dev:client
```

**Production build:**
```bash
npm run build
npm start
```

The client will be available at `http://localhost:5173` and the API at `http://localhost:3001`.

## API Contract

### Authentication

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "user": { "id": "uuid", "email": "user@example.com", "name": "John Doe" },
  "token": "jwt-token"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "message": "Login successful",
  "user": { "id": "uuid", "email": "user@example.com", "name": "John Doe" },
  "token": "jwt-token"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>

Response: 200 OK
{
  "user": { "id": "uuid", "email": "user@example.com", "name": "John Doe" }
}
```

### Tasks

All task endpoints require authentication via Bearer token.

#### Get All Tasks
```http
GET /api/tasks?status=pending&priority=high&search=keyword&sortBy=created_at&sortOrder=desc
Authorization: Bearer <token>

Response: 200 OK
{
  "tasks": [...],
  "count": 10
}
```

#### Get Single Task
```http
GET /api/tasks/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "task": { ... }
}
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Task title",
  "description": "Task description",
  "status": "pending",
  "priority": "medium",
  "due_date": "2025-12-31T00:00:00Z"
}

Response: 201 Created
{
  "message": "Task created successfully",
  "task": { ... }
}
```

#### Update Task
```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated title",
  "status": "in_progress"
}

Response: 200 OK
{
  "message": "Task updated successfully",
  "task": { ... }
}
```

#### Toggle Task Status
```http
PATCH /api/tasks/:id/toggle
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Task status toggled successfully",
  "task": { ... }
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Task deleted successfully"
}
```

### Cron

#### Get Cron Status
```http
GET /api/cron/status
Authorization: Bearer <token>

Response: 200 OK
{
  "status": "active",
  "intervalMinutes": 20,
  "demoMode": true,
  "nextRunDescription": "Every 20 minutes",
  "manualTriggerEndpoint": "/api/cron/run"
}
```

#### Run Cron Manually
```http
POST /api/cron/run
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Cron job executed successfully",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "results": {
    "usersNotified": 1,
    "totalTasksInReminders": 3,
    "emailsSent": [{ "to": "user@example.com", "taskCount": 3 }]
  }
}
```

## Testing

### Run All Tests
```bash
npm test
```

### Server Tests Only
```bash
npm run test:server
```

### Client Tests Only
```bash
npm run test:client
```

### E2E Tests
```bash
npm run test:e2e
```

### Watch Mode
```bash
npm run test:watch --workspace=client
npm run test:watch --workspace=server
```

## Linting

```bash
npm run lint
npm run lint:fix
```

## Accessibility

This application follows WCAG AA guidelines:

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus management
- Skip link for main content
- Color contrast compliance
- Screen reader compatible

### Keyboard Shortcuts

- `Tab` - Navigate between interactive elements
- `Enter` - Activate buttons, submit forms
- `Escape` - Close modals
- `Space` - Toggle checkboxes, activate buttons

## Demo Recording Instructions

To record a demo video showcasing all features:

1. Start the application:
```bash
npm run dev
```

2. Use a screen recording tool (OBS, Loom, or built-in OS recorder)

3. Record the following flow (1-2 minutes):
   - Navigate to the login page
   - Register a new account
   - Create a new task with title, description, priority, and due date
   - Use the search bar to search for the task (show debouncing)
   - Edit the task (change title or priority)
   - Toggle the task status (pending -> in progress -> completed)
   - Open the Cron panel and trigger the cron job manually
   - Show the mock email output in the server console
   - Delete the task
   - Log out and log back in

4. Save the recording and upload to a video hosting service

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3001 |
| JWT_SECRET | Secret key for JWT | (required) |
| JWT_EXPIRES_IN | Token expiration | 7d |
| DATABASE_PATH | SQLite database path | ./data/tasks.db |
| NODE_ENV | Environment | development |
| CRON_INTERVAL_MINUTES | Cron job interval | 20 |
| DEMO_MODE | Enable demo features | true |
| CORS_ORIGIN | Allowed CORS origin | http://localhost:5173 |

## License

MIT
