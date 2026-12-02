# Required tests (ticket #7): audit

Each required test was shown to fail when the behavior it protects is broken on purpose. The code was restored afterwards (`git diff` was empty after the checks).

| Required test | Where | How it was broken | Result |
|---|---|---|---|
| Request without login answers 401 | `backend/tests/requireAuth.test.ts`, `cards.test.ts` (GET, POST, PUT, DELETE) | Removed `requireAuth` from `app.use("/api/cards", ...)` | 13 tests red, including every 401 test |
| POST with an invalid card answers 400 | `backend/tests/cards.test.ts` | Skipped the `validateCard` result check in `POST /` | The 400 test red |
| A user cannot reach the card of another user (404) | `backend/tests/ownership.test.ts` | Removed `userId` from the PUT query, then from the DELETE query | PUT test red; DELETE test and the "same answer as an unknown id" test red |
| The form shows the error message when the API answers 400 | `frontend/src/components/CardForm.test.tsx` | Hid the error paragraph in `CardForm` | The 400 test red |
| `npm test` green in both projects | - | - | Backend 42 passed, frontend 49 passed |

## How the tests avoid the real database and `.env`
- **Session:** `auth.api.getSession` is stubbed with `vi.spyOn`, so a test is "logged in as" any user id.
- **Model:** `CardModel` methods are stubbed with `vi.spyOn`. For ownership, `tests/helpers/fakeCards.ts` is a small in-memory fake that matches a card on exactly the keys in the filter, like MongoDB does, so a route that forgets the owner would match any owner and the test fails.
- **No `.env`:** only `src/index.ts` loads `.env`, and no test imports it. `npm test` passes with `MONGODB_URI`, the Better Auth variables and the GitHub variables unset. `lib/auth.ts` creates its `MongoClient` lazily, so importing it never connects.
- **Frontend:** `fetch` is stubbed with `vi.stubGlobal`; each SWR test uses a fresh cache.
