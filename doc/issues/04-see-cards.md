### Context
Users must see their own cards. Follows #3.

### Requirements
Load cards with `GET /api/cards` (SWR) and show them with loading, error and empty states.

### Acceptance criteria
- [ ] Page loads and shows only the user's cards
- [ ] Loading state is shown while fetching
- [ ] Error state is shown when the backend is down
- [ ] Empty state is shown when there are no cards
- [ ] A second user sees none of the first user's cards

### Technical notes
Files: `frontend/src/components/CardList.tsx`, `src/api/cards.ts`. Filter by owner in the query.

### Out of scope
Filtering by topic/known (bonus).

### Dependencies
Blocked by #3. Blocks #5.
