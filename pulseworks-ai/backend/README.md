# PulseWorks Backend

Express + MongoDB API for the PulseWorks AI frontend.

## 1. Install and configure

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string. For local MongoDB:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/pulseworks
CLIENT_ORIGIN=http://localhost:5173
```

Start MongoDB, then run:

```bash
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

## 2. API endpoints

### Tasks — `/api/tasks`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List tasks (`page`, `limit`, optional `status`, `priority`, `owner`) |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create task |
| PUT/PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

Example task body:

```json
{
  "title": "Prepare sprint review",
  "description": "Collect progress updates and prepare the sprint review.",
  "status": "In Progress",
  "priority": "High"
}
```

### Users — `/api/users`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/users` | List up to 100 users |
| GET | `/api/users/:id` | Get one user |
| POST | `/api/users` | Create user |
| PUT/PATCH | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

Example user body:

```json
{
  "name": "Tharunika",
  "email": "tharunika@example.com",
  "role": "member",
  "isActive": true
}
```

## 3. Security included

- Helmet sets common HTTP security headers.
- CORS permits only the configured `CLIENT_ORIGIN` values (comma-separated if needed).
- JSON and URL-encoded request bodies are limited to 20 KB.
- Request body sanitization removes MongoDB operator/dotted keys and null bytes.
- Controllers use allow-lists so unknown fields are not written to MongoDB.
- Mongoose schemas validate types, lengths, enums, and required fields; strict mode rejects unknown schema paths.
- A rate limiter reduces abusive request volume.
- Central not-found and global error middleware return consistent JSON responses.

## 4. Important notes

- This starter implements CRUD, not authentication/authorization. Do not expose user-management endpoints publicly in production until authentication and role-based authorization are added.
- User records intentionally contain profile fields only; no plaintext password field is stored.
- The existing frontend currently keeps tasks/settings in localStorage. This backend is added as a separate service; connect the React context to these endpoints when you want persistent MongoDB-backed UI data.
