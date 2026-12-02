# Plan: Ticket #5 (edit a card, mark as known) and a sidebar

## Summary
Finish ticket #5: edit a card's question, answer and topic and toggle `known`, through `PUT /api/cards/:id`. Then add a sidebar to every logged-in page with Profile, Progress, New cards, Learning, Mastered and Log out. The sidebar is not one of the 11 GitHub issues, so it needs a new issue.

## Assumptions & open questions
Decided with the user:
- **Statuses:** only two states, matching the README contract. Learning = `known: false`, Mastered = `known: true`. "New cards" is the page with the add-card form. No API or schema change for this.
- **Navigation:** `react-router` (real URLs, survive reload and the back button).

Assumed:
- The "New cards" page also lists all of the user's cards, so edit and known toggles work there too (this is today's home page).
- Learning and Mastered filter the already-loaded cards in the browser. The API-side `?known=` filter stays in bonus #9.
- Progress shows counts and a percentage bar from the same data. No new route.
- Profile shows avatar, name, email and join date from the existing `/api/me`.
- Log out is a button at the bottom of the sidebar, not a page.
- Work is split into PRs: #5 first (backend then frontend), then the sidebar on its own issue and branch.

## Scope
**In:** `PUT /api/cards/:id` with validation and ownership, inline edit UI, known checkbox, `react-router`, sidebar layout, five pages, responsive sidebar, styling, tests.
**Out:** delete (#6), the required test set (#7), a third status or API filter (bonus #9), practice mode (bonus #8), expired-session redirect (bonus #10).

## Approach
**Backend (#5)**
- Extend `lib/validateCard.ts` with an update variant that also requires `known` to be a real boolean. Missing or wrong-typed `question`, `answer` or `known` returns 400 and changes nothing; a missing `topic` becomes `""`. Rejected: a second validator file, because the three text checks are identical.
- `PUT /:id` in `routes/cards.ts`: invalid ObjectId returns 404 (`mongoose.isValidObjectId`), then `CardModel.findOneAndUpdate({ _id, userId }, values, { new: true, runValidators: true })`. A `null` result (unknown id or another user's card) returns 404, never 403. Rejected: `findById` then compare owners, which is two queries and easy to get wrong.
- Reuse `toCard` for the response.

**Frontend (#5)**
- `updateCard(id, card)` in `src/api/cards.ts`, same error handling as `createCard`.
- Extract a `CardItem` component from `CardList`: shows the card, a known checkbox (sends current text plus the new `known`), and an "Edit" button that turns the card into a small form with Save/Cancel and the API's error message. After a successful PUT, call SWR `mutate` so the list updates, also after reload.

**Sidebar**
- Install `react-router`. `BrowserRouter` goes in `main.tsx`; `App.tsx` keeps the auth gates (loading, error, logged out) and renders an `AppLayout` when logged in: sidebar plus `<Outlet />`.
- Routes: `/` redirects to `/new`; `/new`, `/learning`, `/mastered`, `/progress`, `/profile`.
- `CardList` gets an optional `filter` prop (`"all" | "learning" | "mastered"`) and the empty state adapts its text. Progress and Learning/Mastered read the same SWR key.
- Sidebar: `NavLink`s with active styling and counts for Learning/Mastered; Log out button at the bottom. Under about 768px it becomes a top bar with horizontal links.
- The old header is replaced by the sidebar; logout moves there.

## Tasks (ordered)

### 1. Backend: `PUT /api/cards/:id` (M), ticket #5
- [ ] Valid PUT returns 200 with the updated card in the contract shape
- [ ] Missing or empty `question`/`answer`, or a non-boolean/missing `known`, returns 400 and the card is unchanged
- [ ] Missing `topic` becomes an empty topic
- [ ] Unknown id, invalid id, or another user's card returns 404
- [ ] Without a login it returns 401
Dependencies: none.

### 2. Frontend: edit a card and toggle known (M), ticket #5
- [ ] The known checkbox sends the current text with the new `known` and the list updates
- [ ] Edit changes question, answer and topic; Cancel discards changes
- [ ] The API's 400 message shows in the edit form
- [ ] New values are still there after a reload
- [ ] Styled and usable at 375px
Dependencies: task 1.

### 3. Sidebar shell, routing, Profile and Log out (M), new issue
- [ ] `react-router` installed; `/new`, `/learning`, `/mastered`, `/progress`, `/profile` render; `/` redirects to `/new`
- [ ] The sidebar shows on every logged-in page with the active link highlighted
- [ ] Log out works from the sidebar and returns to the login page
- [ ] Profile shows avatar, name, email and join date
- [ ] Reloading `/profile` stays on Profile
- [ ] Under 768px the sidebar becomes a top bar with no horizontal page scroll
Dependencies: none technically; do after #5 so the pages have something to show.

### 4. Learning and Mastered views (S), new issue
- [ ] Learning lists only cards with `known: false`; Mastered only `known: true`
- [ ] Toggling known moves a card between the two views
- [ ] Each view has its own empty message
Dependencies: tasks 2 and 3.

### 5. Progress page (S), new issue
- [ ] Shows total, learning and mastered counts and a percentage bar
- [ ] Shows 0% without errors when there are no cards
- [ ] Updates after a card is added or toggled
Dependencies: tasks 2 and 3.

## Test strategy
- **Backend (Supertest, stubbed session and model):** PUT 200, 400 cases (empty question, missing question, `known: "yes"`, missing `known`), 404 cases (unknown id, invalid id, other user's card), 401, `findOneAndUpdate` called with `{ _id, userId }`.
- **Frontend (Testing Library, `fetch` stubbed):** known checkbox sends `PUT` with current text; edit form shows the 400 message; Learning/Mastered filter correctly; Progress math, including 0 cards; sidebar renders links and logout (wrap in `MemoryRouter`; the existing `App` test needs a router too).
- **Manual:** edit and toggle in the browser and reload; deep-link `/progress`; resize to phone width; log out from the sidebar.

## Risks & mitigations
- **Another user's id leaking:** query by `{ _id, userId }` and test the 404.
- **Whole-card PUT overwriting text with stale data from the checkbox:** the checkbox sends the card currently in the list; `mutate` after each change keeps it fresh.
- **`App.test.tsx` and other component tests break without a router:** wrap in `MemoryRouter` in the tests.
- **Deep links on reload:** Vite's dev server serves `index.html` for unknown paths, and `/api` is proxied, so reload works in dev; a production host would need the same fallback.
- **Client-side filters differ from the later API filter (bonus #9):** acceptable now; #9 can replace them.
- **Scope creep:** the sidebar is a separate issue and PR from #5.

## Rollout
No migration, flag or schema change. Add one dependency (`react-router`). Create a GitHub issue for the sidebar (suggest splitting tasks 3 to 5 into three small issues) before starting; PRs use `Refs #n`.
