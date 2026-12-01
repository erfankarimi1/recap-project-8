### Context
Bonus. Do after #1-#7.

### Requirements
When the session ends while the page is open, the next request answers 401. Catch it in the frontend and send the user to the login page with a short message.

### Acceptance criteria
- [ ] A 401 from any card request redirects to the login view
- [ ] A short message explains the session expired
- [ ] No broken list is shown

### Technical notes
Handle centrally in `src/api/cards.ts` / the SWR error handler.

### Out of scope
Token refresh.

### Dependencies
Blocked by #7.
