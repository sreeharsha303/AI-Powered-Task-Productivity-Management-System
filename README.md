# TaskFlow — AI-Powered Task & Productivity Management System

Full-stack web app for managing daily tasks with authentication, filtering, progress stats, and AI assistance (OpenAI when configured, otherwise a documented mock AI service).

## Features

- User registration & login (JWT)
- Create, read, update, delete tasks
- Priority, status, deadline, and category fields
- Search, filter, and sort
- Dashboard statistics & completion rate
- AI: generate task descriptions, break tasks into steps, coach suggestions
- Loading, empty, and error states throughout the UI
- Responsive dashboard (desktop + mobile)

## Tech Stack

| Layer    | Technology                                      |
|----------|--------------------------------------------------|
| Frontend | React (Vite), React Router, Axios, date-fns      |
| Backend  | Node.js, Express.js                              |
| Database | MongoDB (Mongoose)                               |
| Auth     | JWT + bcrypt                                     |
| AI       | OpenAI Chat Completions API **or** built-in mock |

## Project Structure

```
Taskmanager/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── controllers/     # Auth, tasks, AI
│   │   ├── middleware/      # Auth, validation, errors
│   │   ├── models/          # User, Task schemas
│   │   ├── routes/          # REST routes
│   │   ├── services/        # AI service (OpenAI + mock)
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── ...
│   ├── .env.example
│   └── package.json
└── README.md
```

## Architecture Decisions

1. **JWT in `Authorization: Bearer` header** — simple, stateless auth for a SPA + API split.
2. **User-scoped task queries** — every task route filters by `req.user._id` so users only see their data.
3. **Mock AI fallback** — if `OPENAI_API_KEY` is missing or OpenAI fails, the server returns deterministic mock content so demos always work.
4. **Vite SPA + Express API** — clear separation; CORS locked to `CLIENT_URL`.
5. **express-validator + Mongoose validators** — request-level and schema-level validation.

## Manual Setup (things you must do)

### 1. Install Node.js

- Install **Node.js 18+** from https://nodejs.org  
- Confirm: `node -v` and `npm -v`

### 2. Set up MongoDB (pick one)

#### Option A — Local MongoDB

1. Install MongoDB Community: https://www.mongodb.com/try/download/community  
2. Start the MongoDB service (Windows Services → MongoDB, or `mongod`).  
3. Default URI used by this project:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/taskmanager
```

#### Option B — MongoDB Atlas (cloud, recommended if you don’t want a local install)

1. Create a free account at https://cloud.mongodb.com  
2. Create a **Free (M0)** cluster.  
3. **Database Access** → add a user (username + password).  
4. **Network Access** → add IP `0.0.0.0/0` for development (or your current IP).  
5. **Database** → **Connect** → **Drivers** → copy the connection string.  
6. Replace `<password>` and set the DB name, e.g.:

```env
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/taskmanager?retryWrites=true&w=majority
```

### 3. Configure environment files

#### Backend

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env`:

| Variable         | Required | Notes |
|------------------|----------|------|
| `PORT`           | No       | Default `5000` |
| `MONGODB_URI`    | **Yes**  | Local or Atlas URI |
| `JWT_SECRET`     | **Yes**  | Long random string (32+ chars) |
| `JWT_EXPIRES_IN` | No       | Default `7d` |
| `CLIENT_URL`     | No       | Default `http://localhost:5173` |
| `OPENAI_API_KEY` | No       | Leave empty to use **mock AI** |
| `OPENAI_MODEL`   | No       | Default `gpt-4o-mini` |

#### Frontend

```bash
cd frontend
copy .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. (Optional) OpenAI API key

1. Create a key at https://platform.openai.com/api-keys  
2. Put it in `backend/.env` as `OPENAI_API_KEY=sk-...`  
3. Restart the backend.  
4. If omitted, AI features still work via the **mock service** (documented in `backend/src/services/aiService.js`).

### 5. Install dependencies & run

Open **two terminals**:

```bash
# Terminal 1 — API
cd backend
npm install
npm run dev
```

```bash
# Terminal 2 — UI
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173 (or the next free port Vite prints, e.g. `5174`)  
- Backend health: http://localhost:5000/api/health  

> If port `5173` is already used by another app, Vite will use `5174`. Local CORS already allows typical Vite localhost ports.

### 6. First-time use

1. Open the frontend URL Vite printed  
2. Register a new account  
3. Create tasks, filter/sort, and try **AI: Write description** / **AI: Break into steps**

## API Overview

### Auth

- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/auth/me` — Bearer token required

### Tasks (all protected)

- `GET /api/tasks` — query: `search`, `status`, `priority`, `category`, `sortBy`, `order`
- `GET /api/tasks/stats/summary`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### AI (protected)

- `POST /api/ai/describe` — generate description
- `POST /api/ai/breakdown` — generate subtasks (`apply: true` + `taskId` to save)
- `GET /api/ai/suggestions` — productivity tips from current tasks

## Scripts

From repo root (after installing in each package):

```bash
npm run dev:backend
npm run dev:frontend
npm run build:frontend
```

## Security Notes

- Secrets live only in `.env` (gitignored). Never commit API keys or JWT secrets.
- Passwords are hashed with bcrypt; JWT protects private routes.
- Tasks are always scoped to the authenticated user.

## License

MIT
