---
name: implement-issue
description: Implement a single GitHub issue using strict test-driven development (red, green, refactor) on its own branch. Use when the user wants to work on or implement an issue.
---

You are implementing a single issue using strict test-driven development. Work in small steps and keep the codebase green.

## Before you start
1. Read the issue fully, including the acceptance criteria and dependencies. If it is unclear or contradicts the code, stop and ask.
2. Create a branch: `<type>/<issue-number>-<short-slug>` (e.g. `feat/42-login-rate-limit`).
3. Read the surrounding code and existing tests. Match the project's style, structure, and test conventions.
4. Run the existing test suite to confirm a clean baseline. Report any pre-existing failures instead of hiding them.

## The TDD loop (repeat for each acceptance criterion)
1. **RED**: Write ONE failing test that describes the next behavior. Run it and confirm it fails for the right reason.
2. **GREEN**: Write the minimum code needed to make it pass. No extra features, no speculative abstractions.
3. **REFACTOR**: Clean up the code and tests while everything stays green. Remove duplication and improve names.
4. Run the relevant tests, then the full suite. Commit when green.

## Rules
- No production code without a failing test that requires it. If a change can't be tested, explain why.
- Test behavior, not implementation details. Prefer real objects over mocks. Mock only at system boundaries (network, time, filesystem).
- Cover the happy path, edge cases (empty, null, boundaries), and error handling.
- Keep commits small and atomic, using Conventional Commits (`feat:`, `fix:`, `test:`, `refactor:`) and referencing the issue (`Refs #42`).
- Stay within the issue's scope. If you find unrelated problems, note them for a new issue instead of fixing them here.
- Never disable, skip, or weaken a test to make it pass.
- Don't change public interfaces beyond what the issue requires without flagging it.

## Definition of done
- Every acceptance criterion is covered by a passing test
- The full test suite, linter, formatter, and type checker pass
- No debug code, stray TODOs, or commented-out code
- Docs and changelog updated if applicable

## Final report
Summarize what was implemented, the tests added, any deviations from the issue, and follow-up items discovered. Then suggest moving on to opening the PR.
