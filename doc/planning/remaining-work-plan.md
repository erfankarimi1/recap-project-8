# Plan: Finish the Flashcards app (tickets 2 to 7)

## Summary
Ticket 1 (setup) is done. Finish the required tickets: complete login (#2), then the card API and UI (#3 to #6), then the required tests (#7). Bonus tickets (#8 to #11) are planned later.

## Assumptions & open questions
- No feature was named, so this plans all remaining required work (issues #2 to #7).
- `/api/users` in `app.ts` is not in the API contract and leaks other users' names. Assumed it should be deleted.
- One branch and one PR per ticket, as the README requires. Current uncommitted work belongs to #1 and #2.
- Open: should #1 and #2 be one PR (the work is mixed in the working tree) or split with `git add -p`? Assumed: two PRs.

## Scope
**In:** `requireAuth`, `/api/cards` CRUD with validation and ownership, card form/list/edit/delete UI with loading, error and empty states, the 3 backend + 1 frontend required tests.
**Out:** bonus tickets, a second login method, CORS, shared code between projects, new dependencies.

## Approach
- **Auth:** `requireAuth` calls `auth.api.getSession({ headers: fromNodeHeaders(req.headers) })`, answers 401 `{ error }` if none, otherwise sets `res.locals.userId`. It is mounted only on `/api/cards`, so `/api/health` stays public. Rejected alternative: checking the session inside every handler (repeated code, easy to forget).
- **Data:** `CardModel` already has question, answer, topic, known, userId. All queries use `{ _id, userId }`, so another user's card gives 404. A `toCard()` helper returns `{ id, question, answer, topic, known }` without `_id`, `__v` or the owner.
- **Validation:** one small `validateCard(body)` function in the cards route file. Trim question and answer, check required, max 200 / 500 / 40, `known` must be a boolean on PUT. Rejected alternative: a validation library (over-engineering for four fields). Mongoose validators stay as a second line of defense.
- **Invalid ids:** `mongoose.isValidObjectId` first, answer 404.
- **Frontend:** `src/api/cards.ts` holds fetch helpers that throw an `Error` with the server's message. SWR (`/api/cards`) loads the list; `mutate()` after each change. Components: `CardForm`, `CardList` (with edit, known checkbox, delete).
- **Testing seam:** tests stub the session with `vi.spyOn(auth.api, "getSession")` and stub the Card model, so no real database is touched.

## Tasks (ordered)

### 1. Finish #2: requireAuth and cleanup (S)
Write the middleware, mount it on `/api/cards`, delete `/api/users`, log in once in the browser.
- [ ] `GET /api/cards` without a session returns 401 `{ error }`
- [ ] `GET /api/health` still returns 200 without a session
- [ ] `/api/users` no longer exists (404)
- [ ] Login and logout work in the browser (manual check)
- [ ] `npm test` green in both projects
Dependencies: none.

### 2. #3 Add a card (M)
`POST /api/cards` plus `CardForm`.
- [ ] Valid body returns 201 with the card, `known` is false, owner is the session user
- [ ] Empty/whitespace question or answer returns 400 with a message
- [ ] Too-long question/answer/topic returns 400
- [ ] Owner in the body is ignored
- [ ] The form shows the API's error message and the new card appears in the list
Dependencies: task 1.

### 3. #4 See my cards (M)
`GET /api/cards` filtered by owner, `CardList` with states.
- [ ] Returns only the user's cards, in the contract shape
- [ ] Loading, error (backend stopped) and empty states are shown
- [ ] A second account sees none of the first user's cards
Dependencies: task 2.

### 4. #5 Edit and mark known (M)
`PUT /api/cards/:id` and edit UI with a known checkbox.
- [ ] Valid PUT returns 200 and the updated card; persists after reload
- [ ] Missing/empty question or answer, or non-boolean `known` returns 400 and changes nothing
- [ ] Missing topic becomes an empty topic
- [ ] Unknown, invalid or foreign id returns 404
Dependencies: task 3.

### 5. #6 Delete a card (S)
`DELETE /api/cards/:id` and a delete button.
- [ ] Returns 204 with no body; card is gone after reload
- [ ] Unknown, invalid or foreign id returns 404
Dependencies: task 4.

### 6. #7 Required tests (M)
- [ ] Backend: no login returns 401
- [ ] Backend: invalid POST returns 400
- [ ] Backend: another user's card returns 404
- [ ] Frontend: form shows the message when the API answers 400
- [ ] Each test turns red when the code is broken on purpose
Dependencies: task 5.

## Test strategy
- **Unit:** `validateCard` (boundaries: 200/201 chars, whitespace only, wrong `known` type).
- **Integration (Supertest):** auth, validation and ownership against the app with stubbed session and model.
- **Frontend (Testing Library):** form error display with stubbed `fetch`.
- **Manual:** GitHub login/logout in the browser, second account sees no cards, stopped backend shows the error state, reload keeps data.

## Risks & mitigations
- **Login never verified in a browser** (callback URL, cookie): do the manual check in task 1 before building on it.
- **Ownership leaks:** always query by `{ _id, userId }`; covered by the 404 test.
- **Tests touching the real DB:** stub the model; the `MongoClient` in `lib/auth.ts` connects lazily, so imports are safe.
- **Mixed uncommitted work:** split commits per ticket now, before more changes pile up.

## Rollout
No migrations or flags. The `Card` collection is new. Keep `.env` out of git; `.env.example` already lists all variables.
