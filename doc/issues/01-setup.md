### Context
Foundation for the flashcards app (see README). Everything else builds on this.

### Requirements
Create both projects so they run and have one smoke test each. Backend has the JSON parser, health route, 404 for unknown routes and one central error handler answering `{ "error": ... }`. Frontend proxies `/api` to the backend.

### Acceptance criteria
- [ ] `backend/.env` is not in the repo; `.env.example` lists every variable with placeholders
- [ ] `npm run dev` in `backend/` starts the server on port 3001
- [ ] Backend: JSON parser, `GET /api/health` -> 200 `{ "status": "ok" }`, 404 for unknown routes, central error handler
- [ ] `npm test` in `backend/` is green with one Supertest smoke test of `/api/health` and runs once (no watch)
- [ ] `npm run dev` in `frontend/` opens the page on port 5173
- [ ] `vite.config.ts` proxies `/api` to `http://localhost:3001` and sets `strictPort`
- [ ] `npm test` in `frontend/` is green with one smoke test of `App`
- [ ] Root README has the commands that start both projects

### Technical notes
Files: `backend/src/app.ts`, `index.ts`, `routes/health.ts`, `middleware/errorHandler.ts`; `frontend/vite.config.ts`, `src/App.test.tsx`. Export the app from `app.ts` and call `listen` only in `index.ts` so Supertest works.

### Out of scope
Login, database, cards.

### Dependencies
None. Blocks #2.
