# Task Manager (Node.js + MongoDB)

A small Task Manager app with a REST API and a simple frontend. Built to meet the exercise requirements while staying intentionally small.

## Requirements
- Node.js 18+ recommended
- MongoDB (local or Atlas)

## Setup
1. Install dependencies

```bash
npm install
```

2. Create a `.env` file in the project root and add your Mongo connection string:

```
MONGO_URI=mongodb://127.0.0.1:27017/task_manager
PORT=3000
```

3. Run the server

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## API Endpoints
Base URL: `http://localhost:3000`

- `GET /tasks` - List tasks
- `POST /tasks` - Create task
- `PATCH /tasks/:id` - Update task status and/or title
- `DELETE /tasks/:id` - Delete task

Optional filter:
- `GET /tasks?status=completed|active`

## Notes / Trade-offs
- The frontend is served from Express to keep setup minimal.
- MongoDB is used for persistence; no extra caching layer.
- Validation is intentionally lightweight (title required, max length 120).

## Assumptions
- Single-user demo app (no authentication/authorization).
- Core workflow is create, list, mark complete/incomplete, and delete.

## Bonus Included
- Filter tasks by status (`all`, `active`, `completed`).
- Edit an existing task title.
- Persistence after refresh through MongoDB.

## Scripts
- `npm start` - Run server
- `npm run dev` - Run with nodemon
