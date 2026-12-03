---
name: business-docs-sync
description: Keep docs/business/ in step with code. Use when a change introduces a business concept or changes a business rule (statuses, issuance, payment, cancellation/refund, approvals, routing), before opening the MR.
---

# Business docs sync

`docs/business/` is the vocabulary agents rely on. A change that adds a concept or changes a rule updates it in the same change (rule in the root `CLAUDE.md`). `docs/` is shared across worktrees: edits land in the main workspace.

## Steps

1. **List what changed in meaning, not code.** New term? Renamed term? Rule added, relaxed or removed? If nothing changed in meaning (refactor, bug fix that restores documented behaviour), stop and say so.
2. **Glossary** (`docs/business/glossary.md`). One row per concept: bold canonical term, definition, aliases including French, "Don't confuse with", code anchors. Keep it one line; depth goes in a page.
3. **Page.** If the concept or rule is load-bearing, update or add the matching page under `concepts/` or `workflows/`, and link it from the glossary row.
4. **Anchors.** Write anchors as `repo/path/file.ext:line`, relative to the workspace root, so the checker can resolve them.
5. **Mark uncertainty.** If you inferred a rule instead of confirming it with the domain owner, mark the entry ⚠️. Never state a guess as fact, and never merge two similar terms.
6. **Check.** Run `./metis docs check` from the workspace root. Fix the broken links and anchors you caused. Anchors that were already broken are not yours: list them in the MR report.
7. **Checklist.** Paste the "Business domain changes" checklist from `docs/business/README.md` into the MR description and tick it honestly.

## Stop and ask when

The docs and the code disagree and you cannot tell which is right, or the term could mean two things. State both readings and ask.
