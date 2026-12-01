### Context
Users need to create flashcards. Follows #2.

### Requirements
A form (question, answer, topic) that creates a card via `POST /api/cards`, validated by the API, owned by the logged-in user.

### Acceptance criteria
- [ ] Form with question, answer and topic; a new card appears in the list
- [ ] `POST /api/cards` returns 201 with the new card, `known` is `false`
- [ ] question and answer required and non-empty after trimming; max lengths 200 / 500 / 40; topic optional
- [ ] Invalid input answers 400 `{ "error": "..." }` and the form shows the message
- [ ] Owner comes from the session, never from the request body

### Technical notes
Files: `backend/src/models/Card.ts`, `routes/cards.ts`, `frontend/src/components/CardForm.tsx`, `src/api/cards.ts`. Responses omit `_id`, `__v` and owner; use `id`.

### Out of scope
Listing, editing, deleting.

### Dependencies
Blocked by #2. Blocks #4.
