# Plan: Ticket #4, See my cards

## Summary
The page already loads the user's cards with SWR and shows them. Ticket #4 adds the missing states (loading, error, empty) and proves that a second user sees none of the first user's cards.

## Assumptions & open questions
- PR #13 (ticket #3) is merged; work starts from a fresh `main` on branch `feat/4-see-cards`.
- `GET /api/cards` already filters by `userId` (done in #3), so #4 is mostly frontend plus one backend isolation test.
- Assumption: the error state offers a "Try again" button (SWR `mutate`). Nice to have, small.
- No open questions blocking.

## Scope
**In:** loading, error and empty states in `CardList`, styling for them, a two-user isolation test, three component tests.
**Out:** edit, known, delete (#5, #6), filters (#9), session-expiry redirect (#10).

## Approach
- `CardList` reads `{ data, error, isLoading, mutate }` from `useSWR(CARDS_KEY, fetchCards)` and renders exactly one of: loading, error, empty, or the list. Rejected: a global loading spinner in `App.tsx`, because the form must stay usable while the list loads.
- Error state shows the message from `fetchCards` (the API's `{ error }` or "Request failed") with a retry button. A stopped backend gives a failed `fetch`, which SWR reports as `error`.
- Empty state: friendly message pointing to the form above ("No cards yet. Add your first one.").
- Styling reuses `.status`, `.status-error` and the card tokens in `App.css`; mobile-safe.
- Backend: no code change expected; add a Supertest test where two stubbed sessions get different lists (the `find` stub is called with each `userId`).

## Tasks (ordered)

### 1. Backend isolation test (S)
- [ ] User A's request calls `CardModel.find` with `{ userId: "A" }` and gets only A's cards
- [ ] User B's request calls it with `{ userId: "B" }` and gets B's cards (empty list returns `[]`)
Dependencies: none.

### 2. CardList states (M)
- [ ] While loading, "Loading your cards..." is shown (no list, no empty message)
- [ ] When the request fails, an alert shows the error message and a "Try again" button that refetches
- [ ] When the list is empty, the empty message is shown
- [ ] When cards exist, they are listed as before
- [ ] States look right at 375px and in dark mode
Dependencies: none.

### 3. Component tests (S)
- [ ] Loading, error and empty states each render the right text (stub `fetch`, fresh SWR cache per test)
- [ ] Each test goes red when the matching branch is removed
Dependencies: task 2.

## Test strategy
- **Backend (Supertest):** session and `CardModel.find` stubbed with `vi.spyOn`.
- **Frontend (Testing Library):** stub `fetch` as in `CardForm.test.tsx`; wrap renders in `SWRConfig value={{ provider: () => new Map() }}` so the cache does not leak between tests.
- **Manual:** reload to see loading; stop the backend with the page open and reload the list for the error state; log in with a second GitHub account and confirm an empty list.

## Risks & mitigations
- **SWR cache leaking between tests:** use a fresh provider per render.
- **SWR retries errors automatically,** which can flicker the error state; keep defaults, and the retry button covers the manual case.
- **Real two-account check** needs a second GitHub account; the backend test covers the logic if one is unavailable.

## Rollout
No migration, flag or backend change. Branch `feat/4-see-cards`, one PR with `Refs #4`.
