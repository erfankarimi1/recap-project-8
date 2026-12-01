### Context
Users fix cards and mark them as known while practicing. Follows #4.

### Requirements
Edit question, answer and topic and toggle `known` with `PUT /api/cards/:id`.

### Acceptance criteria
- [ ] Edit question, answer and topic in the page
- [ ] Mark a card known / not known; the checkbox sends current text with the new `known`
- [ ] List shows new values after the request and after a reload
- [ ] PUT replaces all four fields; missing or wrong-typed `question`, `answer`, `known` -> 400 and nothing changes; missing `topic` means empty
- [ ] Empty/missing question -> 400, card unchanged
- [ ] Unknown id, invalid id, or another user's card -> 404 (never 403)

### Technical notes
Validate `known` is a boolean. Check ownership in the query.

### Out of scope
Delete, practice mode.

### Dependencies
Blocked by #4. Blocks #6.
