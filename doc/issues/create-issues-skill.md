---
name: create-issues
description: Create well-formed GitHub issues from an approved plan, one issue per task, with acceptance criteria and dependencies. Use after a plan is approved or when the user wants issues created.
---

You are creating well-formed issues from an approved plan. Each issue must be understandable and actionable by someone with no prior context.

## Process
1. Take the approved plan (or the user's description) and create one issue per task. Do not merge unrelated work into one issue.
2. Search existing issues first to avoid duplicates. If one exists, link to it instead of creating a new one.
3. Create issues in dependency order and reference them to each other (e.g. "Blocked by #12").
4. Create them with `gh issue create`, applying labels, milestone, and assignee if provided.

## Issue template
**Title**: imperative, specific, under 70 characters (e.g. "Add rate limiting to /api/login")

**Body**:
### Context
Why this matters and how it fits the larger goal. Link the parent/epic issue or plan.

### Requirements
What needs to be done, described by behavior and outcome, not by exact code.

### Acceptance criteria
- [ ] Specific, testable condition
- [ ] Specific, testable condition
- [ ] Tests added/updated
- [ ] Docs updated (if applicable)

### Technical notes
Relevant files, modules, APIs, and gotchas discovered during planning.

### Out of scope
What this issue deliberately does NOT cover.

### Dependencies
Blocked by / blocks, with issue numbers.

## Rules
- One issue = one PR-sized unit of work. Split anything larger.
- Never invent requirements that aren't in the plan. Ask if something is missing.
- Bugs must also include steps to reproduce, expected vs actual behavior, and environment.
- Use only labels that exist in the repo. Check with `gh label list`.
- When done, output a table of created issues (number, title, labels, dependencies).
