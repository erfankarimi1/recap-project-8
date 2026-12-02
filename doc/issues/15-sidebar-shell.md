### Context
Logged-in pages need navigation. The approved plan (`doc/planning/ticket-5-and-sidebar-plan.md`) adds a sidebar with Profile, Progress, New cards, Learning, Mastered and Log out. This is the shell and routing; the Learning, Mastered and Progress content come in the next two issues. Follows #5.

### Requirements
Add `react-router` with a route per page, and a sidebar on every logged-in page. Log out moves from the old header into the sidebar. Profile shows the user's details. "New cards" is today's home page (add form plus all cards).

### Acceptance criteria
- [ ] `react-router` is installed; `/new`, `/learning`, `/mastered`, `/progress`, `/profile` render; `/` and unknown paths redirect to `/new`
- [ ] The sidebar shows on every logged-in page, and the current page link is highlighted
- [ ] Log out works from the sidebar and returns to the login page
- [ ] Profile shows avatar, name, email and join date (from `/api/me`)
- [ ] Reloading `/profile` stays on Profile
- [ ] Under 768px the sidebar becomes a top bar with no horizontal page scroll
- [ ] Tests added/updated (router needs `MemoryRouter` in component tests)

### Technical notes
`BrowserRouter` in `main.tsx`; the auth gates (loading, error, logged out) stay in `App.tsx`. New files in `frontend/src/components/` (Sidebar) and `frontend/src/pages/`. Vite already serves `index.html` for deep links and only proxies `/api`.

### Out of scope
Learning and Mastered filtering, the Progress numbers, any API change.

### Dependencies
Blocked by #5. Blocks #16 and #17.
