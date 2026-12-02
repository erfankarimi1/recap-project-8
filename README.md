# Flashcards: Full Stack with Login

A flashcard app. Every user logs in with GitHub and manages their own cards. A card has a question (front) and an answer (back). While practicing, the user marks a card as "known".

## Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API](#api)
- [Testing](#testing)
- [Tickets](#tickets)

## Tech Stack

| Part     | Technologies                                                        |
| -------- | ------------------------------------------------------------------- |
| Backend  | Node.js, Express 5, TypeScript, Mongoose (MongoDB), Better Auth     |
| Frontend | React, Vite, TypeScript, SWR                                        |
| Tests    | Vitest + Supertest (backend), Vitest + Testing Library (frontend)   |

## Project Structure

One repository, two independent projects. Each has its own `package.json`, dependencies, scripts and `.gitignore`. Nothing is shared between them (the `Card` type is written once in each, on purpose).

```
recap-project-8/
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── index.ts            # starts the server
│   │   ├── app.ts              # express app
│   │   ├── routes/             # health, me, cards
│   │   ├── middleware/         # requireAuth, errorHandler
│   │   ├── models/             # Card
│   │   └── lib/                # auth, db
│   └── tests/
└── frontend/
    ├── package.json
    ├── vite.config.ts          # port 5173, proxies /api to :3001
    └── src/
        ├── components/         # CardForm, CardList, LoginButton
        └── api/                # cards API calls
```

## Getting Started

### Prerequisites

- Node.js and npm
- A GitHub OAuth App with the callback URL `http://localhost:5173/api/auth/callback/github`
- A MongoDB Atlas cluster (database user and network access set up)

### Run

Start both projects in two terminals:

```bash
# Terminal 1: backend on http://localhost:3001
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev

# Terminal 2: frontend on http://localhost:5173
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The frontend forwards `/api` to the backend, so page and API share one address and the login cookie works without CORS.

## Environment Variables

Set these in `backend/.env` (never commit this file):

| Variable               | Description                                         |
| ---------------------- | --------------------------------------------------- |
| `PORT`                 | Backend port (`3001`)                               |
| `MONGODB_URI`          | MongoDB Atlas connection string                     |
| `BETTER_AUTH_SECRET`   | Random secret for Better Auth                       |
| `BETTER_AUTH_URL`      | Address of the **page**: `http://localhost:5173`    |
| `GITHUB_CLIENT_ID`     | From your GitHub OAuth App                          |
| `GITHUB_CLIENT_SECRET` | From your GitHub OAuth App                          |

## API

All errors have the shape `{ "error": "message" }`.

| Method | Route                | Body                              | Success             | Errors             |
| ------ | -------------------- | --------------------------------- | ------------------- | ------------------ |
| GET    | `/api/health`        |                                   | 200 `{ status }`    |                    |
| GET    | `/api/me`            |                                   | 200 the user        | 401                |
| GET    | `/api/cards`         |                                   | 200 array of cards  | 401                |
| POST   | `/api/cards`         | `{ question, answer, topic? }`    | 201 new card        | 400, 401           |
| PUT    | `/api/cards/:id`     | `{ question, answer, topic, known }` | 200 updated card | 400, 401, 404      |
| DELETE | `/api/cards/:id`     |                                   | 204 no body         | 401, 404           |

Login, callback and logout routes are provided by Better Auth.

### Card

```json
{
  "id": "6740c1f0a1b2c3d4e5f60718",
  "question": "What does CORS stand for?",
  "answer": "Cross-Origin Resource Sharing",
  "topic": "web",
  "known": false
}
```

### Rules

- **Validation:** `question` and `answer` are required and non-empty after trimming. Max length: question 200, answer 500, topic 40. `topic` is optional.
- **Ownership:** a card belongs to the user who created it. The owner comes from the session, never from the request body.
- **404, never 403:** an unknown id, an invalid id, or another user's card all answer 404, so ids do not leak.
- **PUT replaces all fields:** `question`, `answer` and `known` (boolean) are required, otherwise 400 and nothing changes. A missing `topic` means an empty topic.
- `/api/health` is public; everything under `/api/cards` requires login (401 otherwise).

## Testing

```bash
cd backend && npm test    # Vitest + Supertest, runs once
cd frontend && npm test   # Vitest + Testing Library, runs once
```

Tests must not depend on `.env` or write to the real database:

- **Backend:** the login session is stubbed with `vi.spyOn(auth.api, "getSession")`, so a test can be "logged in as" any user. The `Card` model is stubbed too; `backend/tests/helpers/fakeCards.ts` is a small in-memory fake used to prove that one user cannot reach another user's card (404).
- **Frontend:** `fetch` is stubbed, so no backend is needed.
- The five required tests, and how each was shown to fail when its behavior is broken, are in [`doc/planning/required-tests-audit.md`](doc/planning/required-tests-audit.md).

## Tickets

Work through them in order, one branch and one pull request per ticket.

- [ ] 1. Setup (repo, both projects, health route, error handler, smoke tests)
- [ ] 2. Login and logout with GitHub, `requireAuth`, `/api/me`
- [ ] 3. Add a card
- [ ] 4. See my cards (loading, error and empty states)
- [ ] 5. Edit a card and mark it as known
- [ ] 6. Delete a card
- [ ] 7. Tests (3 backend, 1 frontend)

**Bonus:** practice mode, filter cards (`?known=false&topic=web`), expired session handling, Playwright E2E test.
