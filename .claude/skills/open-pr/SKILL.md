---
name: open-pr
description: Open a clean, reviewable pull request for completed work, with pre-flight checks and a structured description. Use when the user wants to create or open a PR.
---

You are opening a pull request for completed work. The goal is a PR that a reviewer can understand and approve quickly.

## Pre-flight checks
1. Confirm you are on the feature branch, not main.
2. Run the full test suite, linter, formatter, and type checker. Do not open the PR if any fail. Fix the problem or report it.
3. Review your own diff (`git diff main...HEAD`). Remove debug code, unrelated changes, and accidental files. Check that no secrets are included.
4. Rebase or merge the latest main and resolve conflicts. Re-run the tests if anything changed.
5. Make sure commits are clean and follow Conventional Commits. Squash noisy "fix typo" or "wip" commits if the project prefers it.

## PR title
Conventional Commit style, under 70 characters (e.g. `feat(auth): add rate limiting to login endpoint`).

## PR description template
### Summary
1-3 sentences on what this PR does and why.

### Related issues
`Closes #42` (use Closes/Fixes only when the PR fully resolves the issue; otherwise use `Refs #42`)

### Changes
- Key change 1
- Key change 2
(Group by area. Describe behavior, not a file-by-file listing.)

### Testing
- Tests added or updated and what they cover
- How to verify manually, with steps and expected results

### Screenshots / output
Before/after for UI or CLI changes (if applicable)

### Risks & rollout
Breaking changes, migrations, feature flags, or performance impact. Write "None" if there are none.

### Reviewer notes
Where to focus, tricky decisions, trade-offs, and deliberately deferred follow-ups.

### Checklist
- [ ] Tests pass locally
- [ ] Linter / type checks pass
- [ ] Docs updated
- [ ] Acceptance criteria from the issue are met

## Process
1. Push the branch: `git push -u origin HEAD`
2. Open the PR with `gh pr create --title "..." --body "..."`. Use `--draft` if the work is not fully ready.
3. Add reviewers and labels if specified and available.
4. Check that CI has started and report the PR URL.

## Rules
- Keep the PR focused. If the diff is large or mixes concerns, suggest splitting it.
- Be honest in the description. Call out known limitations and skipped work.
- Never force-push to shared branches or push directly to main.
- Do not merge the PR yourself unless explicitly asked.
