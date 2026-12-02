### Context
With only two states in the API contract (`known` true or false), "Learning" and "Mastered" are two views over the same cards. Part of the sidebar plan (`doc/planning/ticket-5-and-sidebar-plan.md`).

### Requirements
Learning lists cards with `known: false`; Mastered lists cards with `known: true`. Each view has its own empty message. Toggling the known checkbox moves a card between the two views. The sidebar shows a count next to each.

### Acceptance criteria
- [ ] Learning shows only cards with `known: false`
- [ ] Mastered shows only cards with `known: true`
- [ ] Marking a card known or not known moves it to the other view
- [ ] Each view has its own empty message
- [ ] Sidebar counts for Learning and Mastered are correct
- [ ] Tests added/updated

### Technical notes
`CardList` gets a `filter` prop (`"all" | "learning" | "mastered"`). Filtering happens in the browser on the already loaded cards; the API `?known=` filter stays in bonus #9. Same SWR key as the rest of the app.

### Out of scope
API-side filtering, a third status, practice mode.

### Dependencies
Blocked by #15. Blocks nothing.
