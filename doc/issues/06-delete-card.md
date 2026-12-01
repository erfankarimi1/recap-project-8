### Context
Users remove cards they no longer need. Follows #5.

### Requirements
Delete a card from the page with `DELETE /api/cards/:id`.

### Acceptance criteria
- [ ] Delete button removes the card; it stays gone after reload
- [ ] API answers 204 without a body
- [ ] Unknown id, invalid id, or another user's card -> 404

### Technical notes
Revalidate the SWR list after deleting.

### Out of scope
Bulk delete, undo.

### Dependencies
Blocked by #5. Blocks #7.
