### Context
Show the most important rules hold. Keep it small. Follows #6.

### Requirements
Add the required tests in both projects. Tests must not write to the real database or depend on `.env`.

### Acceptance criteria
- [ ] Backend (Supertest): request without login -> 401
- [ ] Backend: POST with invalid card -> 400
- [ ] Backend: user cannot reach another user's card -> 404
- [ ] Frontend (Testing Library): form shows the error message when the API answers 400 (stub fetch or API module)
- [ ] `npm test` is green in both projects
- [ ] Each test verified to fail when the code is broken on purpose

### Technical notes
Stub the session lookup with `vi.spyOn`. Files: `backend/tests/cards.test.ts`, `frontend/src/components/CardForm.test.tsx`.

### Out of scope
E2E tests (see bonus).

### Dependencies
Blocked by #6.
