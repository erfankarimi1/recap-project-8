### Context
Bonus. Do after #1-#7.

### Requirements
Filter cards by topic or by not-known, in the API (`GET /api/cards?known=false&topic=web`).

### Acceptance criteria
- [ ] API supports `known` and `topic` query parameters
- [ ] Page lets the user choose a topic / only unknown cards
- [ ] New query parameters are documented in the README API contract

### Technical notes
Filtering happens in the Mongo query, not in the frontend.

### Out of scope
Search, sorting.

### Dependencies
Blocked by #7.
