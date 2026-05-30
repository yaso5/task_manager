# MERN Task Manager

A full stack task manager using React, Express, MongoDB, and JWT authentication.

## Features

- JWT register/login/logout-ready auth flow
- Protected Express API with MongoDB persistence
- Task CRUD with status, priority, category, tags, due dates, reminders, subtasks, comments, attachments, recurrence, time estimates, actual time, progress, favorite, archive, pin, private/shared fields, and dependency notes
- Category CRUD with name, color, icon, description, sort order, and active flag
- Search, filters, sorting, task statistics, quick actions, and responsive React UI

## Setup

1. Install dependencies:

   ```bash
   npm run install:all
   ```

2. Create `server/.env`:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/mern_task_manager
   JWT_SECRET=replace_this_with_a_long_random_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ```

3. Run both apps:

   ```bash
   npm run dev
   ```

   If your terminal cannot run both processes together, open two terminals:

   ```bash
   npm run dev --prefix server
   ```

   ```bash
   npm run dev --prefix client
   ```

4. Open `http://localhost:5173`.

## Hosting

See [DEPLOYMENT.md](DEPLOYMENT.md) for MongoDB Atlas, Render/Railway, and Vercel/Netlify deployment steps.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/tasks`
- `POST /api/tasks`
- `GET /api/tasks/stats`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `POST /api/tasks/:id/comments`
- `POST /api/tasks/:id/subtasks`
- `PATCH /api/tasks/:id/subtasks/:subtaskId`
- `GET /api/categories`
- `POST /api/categories`
- `PATCH /api/categories/:id`
- `DELETE /api/categories/:id`
