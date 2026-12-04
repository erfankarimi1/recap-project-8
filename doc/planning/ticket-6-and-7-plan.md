# Plan: Tickets #6 (delete a card) and #7 (required tests)

## Summary
Finish the two remaining required tickets. #6 adds `DELETE /api/cards/:id` and a delete button in the card list. #7 makes sure the required tests exist, are meaningful and can fail. Most of the #7 tests were written along the way, so #7 becomes mainly a stronger ownership test, a cleanup and a proof that each test can fail.

## What exists today (read from the code)
- Backend: 401 without login (`requireAuth.test.ts`, `cards.test.ts`), 400 for an invalid POST (`cards.test.ts`), and a PUT 404 test. One `it.todo` remains for "another user's card".
- Frontend: `CardForm.test.tsx` already checks that the form shows the API's 400 message.
- Weak spot: the existing 404 test only stubs `findOneAndUpdate` to return `null`. It proves the route maps `null` to 404, but not that user B really cannot reach user A's card.
- No `DELETE` route and no `deleteCard` helper yet.

## Assumptions & open questions
- PRs #18 to #21 are still open, and `CardItem` (where the delete button goes) lives on `feat/5-edit-and-known`. Assumption: branch `feat/6-delete-card` from `feat/17-progress` (stacked) and `test/7-required-tests` from it; if the earlier PRs merge first, rebase onto `main`.
- Assumption: deleting asks for a confirmation inside the card ("Delete" then "Yes, delete / Cancel"). Rejected: `window.confirm`, because it blocks, cannot be styled and is awkward to test. Rejected: no confirmation, because a delete cannot be undone.
- No open questions blocking.

## Scope
**In:** `DELETE /api/cards/:id`, `deleteCard` helper, delete with confirmation in `CardItem`, an ownership test that uses an in-memory fake model, removing the `it.todo`, a "can it fail" check for every required test, a short testing note in the README.
**Out:** undo, bulk delete, Playwright (#11), practice mode and filters (bonus), a real test database.

## Approach
**#6 backend**
- `DELETE /:id` in `routes/cards.ts`: invalid ObjectId returns 404 without a query; otherwise `CardModel.findOneAndDelete({ _id, userId })`; `null` returns 404 (unknown id and another user's card are the same answer, never 403); success returns 204 with no body. Same shape as the PUT route.

**#6 frontend**
- `deleteCard(id)` in `src/api/cards.ts`. A 204 has no JSON body, so it must not call `response.json()`. Errors reuse `failure()`.
- `CardItem` gets a "Delete" button next to Edit. Clicking it shows "Delete this card?" with "Yes, delete" and "Cancel". On success it calls `onChanged()`, so the list (and the sidebar counts and Progress page, which share the SWR key) update. A failure shows the API message in the card.

**#7 tests**
- Add a tiny in-memory fake of the model in `backend/tests/helpers/fakeCards.ts`: it holds cards with `_id` and `userId`, and implements only `findOneAndUpdate` and `findOneAndDelete` with the same `{ _id, userId }` matching rule. Tests install it with `vi.spyOn`, log in as user B, try to PUT and DELETE user A's card, and assert 404 and that the card in the fake store is unchanged. This tests the real behavior, not just the null-to-404 mapping. Rejected: `mongodb-memory-server`, which downloads a database binary and is heavy for this app.
- Replace the `it.todo` with these tests. Keep the existing 401 and 400 tests; give them clear names that match the issue text.
- Verify "each test can fail" with deliberate breaks (documented as a short checklist in `doc/planning/`).
- Confirm `npm test` does not depend on `.env` by running with the database variables unset.

## Tasks (ordered)

### 1. Backend: `DELETE /api/cards/:id` (S), ticket #6
- [ ] Deleting your own card answers 204 with an empty body
- [ ] Unknown id, invalid id, or another user's card answers 404
- [ ] Without a login it answers 401
- [ ] The query includes the owner (`{ _id, userId }`)
Dependencies: none.

### 2. Frontend: delete with confirmation (M), ticket #6
- [ ] "Delete" asks for confirmation; "Cancel" sends nothing
- [ ] Confirming sends `DELETE /api/cards/:id`, and the card is gone from the list, the counts and Progress
- [ ] It stays gone after a reload
- [ ] A failed delete shows the API's message
- [ ] Styled for light/dark and 375px
Dependencies: task 1.

### 3. Ownership tests with an in-memory fake model (S), ticket #7
- [ ] User B's PUT on user A's card answers 404 and the card is unchanged
- [ ] User B's DELETE on user A's card answers 404 and the card still exists
- [ ] User A can still edit and delete their own card (so the 404s are not a side effect)
- [ ] The `it.todo` is gone
Dependencies: task 1.

### 4. Required-tests audit (S), ticket #7
- [ ] The five required tests exist with names that match the issue (401, 400, other user 404, form shows the 400 message, both suites green)
- [ ] Each required test is shown to fail when its behavior is broken on purpose (remove `requireAuth`, remove validation, remove the owner from the query, hide the form error) and the code is restored afterwards
- [ ] `npm test` passes with `MONGODB_URI` and the auth variables unset
- [ ] README has a short "Testing" note on how the session and model are stubbed
Dependencies: tasks 1 to 3.

## Test strategy
- **Backend (Supertest):** DELETE 204/404/401; the ownership tests with the fake model.
- **Frontend (Testing Library, `fetch` stubbed):** confirm, cancel, success, failure; a list test that a deleted card disappears after the refetch.
- **Manual:** delete a card, reload, check it is gone; log in with a second account and confirm it cannot see or delete the first user's cards.

## Risks & mitigations
- **204 with no body:** calling `response.json()` on it throws; test the helper with a real `new Response(null, { status: 204 })`.
- **A fake model drifting from Mongoose:** keep it tiny and only for the owner-matching rule; the route tests with spies stay for shapes and statuses.
- **Stacked PRs:** `CardItem` is on an unmerged branch; if #18 changes in review, rebase the new branches.
- **Accidental delete:** the confirmation step.

## Rollout
No migration or schema change. Two branches and two PRs (`Refs #6`, `Refs #7`). After merging all PRs, the required tickets #1 to #7 are complete and only the bonus tickets remain.
