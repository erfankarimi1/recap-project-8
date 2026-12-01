### Context
Every user logs in with GitHub and only sees their own cards. Follows #1.

### Requirements
Log in and out with GitHub (Better Auth), expose the current user, and protect all card routes.

### Acceptance criteria
- [ ] Page shows a "Log in with GitHub" button when logged out
- [ ] After login the page shows the user's name and a working logout button
- [ ] `GET /api/me` returns the user when logged in, 401 otherwise
- [ ] `requireAuth` middleware protects all `/api/cards` routes (401 without login); `/api/health` stays public
- [ ] OAuth secrets live only in `backend/.env`; `BETTER_AUTH_URL` is `http://localhost:5173`
- [ ] If the backend cannot be reached, the page says so instead of showing the login button
- [ ] No second login method (no passwords, no registration)
- [ ] `npm test` in `backend/` stays green and does not depend on `.env`

### Technical notes
Callback URL: `http://localhost:5173/api/auth/callback/github`. Files: `backend/src/lib/auth.ts`, `lib/db.ts`, `routes/me.ts`, `middleware/requireAuth.ts`, `frontend/src/components/LoginButton.tsx`.

### Out of scope
Card routes, expired-session redirect (bonus).

### Dependencies
Blocked by #1. Blocks #3.
