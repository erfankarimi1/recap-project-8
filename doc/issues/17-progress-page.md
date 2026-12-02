### Context
Users want to see how much of their deck they know. Part of the sidebar plan (`doc/planning/ticket-5-and-sidebar-plan.md`).

### Requirements
A Progress page shows the total number of cards, how many are learning and mastered, and a percentage bar, computed from the cards already loaded. No new API route.

### Acceptance criteria
- [ ] Shows total, learning and mastered counts and a percentage bar
- [ ] Shows 0% without errors when there are no cards
- [ ] Updates after a card is added or its known value is toggled
- [ ] Loading and error states are handled
- [ ] Tests added/updated (including the 0-card case)

### Technical notes
A small pure function `computeProgress(cards)` that is unit tested; the page reads the same SWR key as the list.

### Out of scope
History over time, charts per topic, streaks.

### Dependencies
Blocked by #15.
