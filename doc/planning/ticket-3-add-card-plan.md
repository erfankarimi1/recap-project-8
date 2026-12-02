# Plan: Ticket #3, Add a card

## Summary
Let a logged-in user create a flashcard: a form (question, answer, topic) calls `POST /api/cards`, the API validates and saves the card for the session user, and the new card shows in the list. Validation errors answer 400 and the form shows the message.

## Assumptions & open questions
- Branch `feat/3-add-card` is checked out. The user is writing the code themselves; `backend/src/lib/validateCard.ts` and the `ValidCard`/`Result` types in `types.ts` are already started.
- Issue #3 says the new card "appears in the list", but the list is ticket #4. Assumption: #3 adds a minimal `GET /api/cards` and a plain list (no loading/empty/error states) so the card is visible; #4 adds the states and the cross-user check. Alternative rejected: showing only an optimistic local card, because it would vanish on reload and be thrown away in #4.
- Open: none blocking.

## Scope
**In:** `validateCard`, `toCard`, `POST /api/cards`, minimal `GET /api/cards` (owner-filtered), `createCard` API helper, `CardForm`, a plain list, styling, tests for the 400 path.
**Out:** loading/error/empty states (#4), edit and known (#5), delete (#6), the full required test set (#7), a validation library, shared types between projects.

## Approach
- **Validation** lives in `backend/src/lib/validateCard.ts` as a pure function returning `{ ok: true, card } | { ok: false, error }`. It checks type, trimmed non-empty, and max lengths 200 / 500 / 40, with `topic` optional (`""` by default). Rejected: relying on Mongoose validators alone, because they throw `ValidationError` (a 500 through the error handler) with unfriendly messages. The schema limits stay as a second line of defense.
- **Mapping:** a `toCard(doc)` helper returns `{ id, question, answer, topic, known }` with no `_id`, `__v` or `userId`. #4 to #6 reuse it.
- **Route:** `POST /` validates, then `CardModel.create({ ...card, userId: response.locals.userId })` and answers 201. The owner never comes from the body (any `userId`/`known` in the body is ignored).
- **GET (minimal):** `CardModel.find({ userId })` mapped with `toCard`, newest first.
- **Frontend:** `src/api/cards.ts` has `createCard()` that throws `Error(serverMessage)` on non-2xx. SWR loads `/api/cards` in `App.tsx`; after a successful create, call `mutate()`. `CardForm` keeps `error` and `submitting` state, clears on success, disables the button while sending.
- **Styling** in the same change, reusing the login page tokens (`--border`, `--accent`, `--shadow`), mobile friendly.

## Tasks (ordered)

### 1. `validateCard` and `toCard` (S)
Pure helpers, no Express or Mongo.
- [ ] Missing or non-object body returns an error
- [ ] Non-string, empty or whitespace-only question/answer returns an error
- [ ] 201-char question, 501-char answer, 41-char topic return an error; exact limits (200/500/40) pass
- [ ] Missing topic becomes `""`; returned strings are trimmed
- [ ] `toCard` output has exactly `id, question, answer, topic, known`
Dependencies: none.

### 2. `POST /api/cards` and minimal `GET /api/cards` (M)
- [ ] Valid body returns 201 with the card; `known` is `false`
- [ ] Invalid body returns 400 `{ error }` and nothing is saved
- [ ] `userId` in the body is ignored; the saved owner is the session user
- [ ] Without a login it still returns 401
- [ ] `GET` returns only the session user's cards
Dependencies: task 1.

### 3. Frontend: `createCard`, `CardForm`, plain list (M)
- [ ] The form has question, answer, topic inputs and a submit button
- [ ] A 400 message from the API is shown in the form
- [ ] The button is disabled while sending; the form clears after success
- [ ] The new card appears in the list without reloading, and still after a reload
- [ ] Layout is styled and has no horizontal scroll at 375px
Dependencies: task 2.

### 4. Tests for the 400 path (S)
- [ ] Backend: POST with an invalid card answers 400 (session stubbed with `vi.spyOn`, `CardModel.create` stubbed)
- [ ] Frontend: the form shows the message when `fetch` answers 400
- [ ] Both tests turn red when the code is broken on purpose
Dependencies: tasks 2 and 3. These double as two of the required tests in #7.

## Test strategy
- **Unit:** `validateCard` boundaries (0, 200, 201 chars, whitespace, wrong types), `toCard` shape.
- **Integration (Supertest):** 400 and 201 paths with a stubbed session and model, no real DB.
- **Frontend (Testing Library):** form error display with stubbed `fetch`.
- **Manual:** Bruno with the session cookie (happy path, empty question, long answer, no cookie); in the browser add a card, reload, check it persists.

## Risks & mitigations
- **Scope creep into #4:** keep the list minimal and unstyled-by-state; the three states belong to #4.
- **Owner leak/spoofing:** a test posts `userId: "someone-else"` and asserts the stored owner is the session user.
- **Express 5 async errors:** thrown errors reach the central handler, so no try/catch needed; still confirm a DB failure returns `{ error }`.
- **`.js` import extensions** (NodeNext) are easy to forget; `tsc --noEmit` catches it.

## Rollout
No migration. The `cards` collection is created on first insert. No flags or monitoring.
