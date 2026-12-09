# GroupFlix — MERN Mini Project

A full-stack friends movie booking demo covering the 10 Web Programming lab experiments.

## Requirements
- Node.js 20+
- MongoDB Community Server or MongoDB Atlas
- VS Code

## 1. Setup
Open this folder in VS Code. Create `backend/.env` from `backend/.env.example` and update `MONGO_URI` and `JWT_SECRET`.

### Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs at http://localhost:5000

### Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally http://localhost:5173).

## 2. First use
1. Register two or more accounts in separate browser sessions.
2. Log in.
3. Browse the sample movies (seeded automatically when the database is empty).
4. Create a group. Share its invite code with friends.
5. Join with the invite code.
6. Vote for a movie. Voting results update through Socket.IO.
7. Select seats and create a demo booking. The app calculates equal cost sharing.
8. Open My Bookings to see saved bookings.

## 3. Project structure
```text
groupflix/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── index.html
```

## 4. API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/movies`, `POST /api/movies` (admin role), `PUT /api/movies/:id`, `DELETE /api/movies/:id`
- `POST /api/groups`, `POST /api/groups/join`, `GET /api/groups`, `GET /api/groups/:id`
- `POST /api/groups/:id/vote`
- `POST /api/bookings`, `GET /api/bookings`

All protected routes require `Authorization: Bearer <token>`.

## 5. Syllabus experiment mapping
1. MERN setup — project structure and React/Express applications.
2. REST APIs — Express routes and Mongoose models.
3. React frontend — pages and reusable components.
4. JWT — register/login and protected endpoints.
5. Validation — browser form checks and backend validation/error middleware.
6. Frontend/backend integration — Axios API client.
7. WebSockets — Socket.IO group voting updates.
8. MongoDB data display — movies, groups and bookings loaded from MongoDB.
9. Advanced operations — search/filter, CRUD, group aggregation and booking queries.
10. Deployment — deploy backend to Render, frontend to Vercel, database to MongoDB Atlas.

## 6. Deployment outline
1. Create a MongoDB Atlas cluster and allow the deployment server IP (or use the provider's documented network access configuration).
2. Deploy `backend` as a Node web service. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
3. Deploy `frontend` as a static site. Set `VITE_API_URL` to the deployed backend URL plus `/api`, and `VITE_SOCKET_URL` to the backend origin.
4. Add the deployed frontend URL to backend `CLIENT_URL`.
5. Redeploy both services.

## Notes
- This is an educational demo. It does not connect to cinema inventory or a real payment gateway.
- Demo movie posters use remote image URLs; replace them with your own licensed assets if required.
- For production, add rate limiting, email verification, refresh-token strategy, payment provider integration, stronger seat reservation transactions, and admin user management.
