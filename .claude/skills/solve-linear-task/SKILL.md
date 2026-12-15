---
name: solve-linear-task
description: Take a Linear issue (e.g. MET2-1234) from the backlog to pushed branches with draft MRs, then report back on the issue. Use when asked to solve, work on, fix or implement a Linear issue.
---

# Solve a Linear task

The workspace rules live in the root `CLAUDE.md`, and the MR description format is the GitLab template in `mr-templates/`; this skill only sequences them. Work in the sub-repos, never in the meta-repo root.

## 1. Load the issue

`get_issue`, then `list_comments`. Note the title, description, acceptance criteria and `branchName`. If the issue is unclear or has no acceptance criteria, ask before building.

## 2. Gate business rules

If the change touches a business rule (statuses, issuance, payment, cancellation or refund, approvals, routing) or uses an ambiguous term, follow the gate in `CLAUDE.md`: state your interpretation in one or two lines, cite the glossary page or code path, and ask if still uncertain.

## 3. Solve it

Create `<branchName>` from `origin/development` in each repo you change (`git -C <repo> switch -c <branchName> origin/development`). Commit often, in small commits: `feat(<component>): <what>`. A hotfix branches from the production branch of the repo (see its `.gitlab-ci.yml`) instead, and its MR target changes to match (step 5).

If the change adds a Sequelize migration, follow the `sequelize-migration` skill. If it adds or changes a business rule, follow `business-docs-sync`.

## 4. Check before pushing

Git hooks are disabled in the sub-repos, so nothing else runs these. Run, in each changed repo (API repos and `front-dashboard` keep `package.json` under `src/`):

| Repo | Run |
|---|---|
| `api-aerial` | `npm run typecheck`, `npm run test:unit` |
| `api-dashboard` | `npm run typecheck`, `npm run test:unit` |
| `front-dashboard` | `npm run test:unit` |
| `front-reservation` | `npm run typecheck`, `npm run lint`, `npm run test:unit` |

`front-reservation` has known-red tests and lint noise on a clean checkout: compare with `development` before blaming your change. Fix failures you caused. Report the rest.

## 5. Push and open draft MRs

For each repo you changed (skip untouched ones):

```bash
git push -u origin <branchName>        # never --force
glab mr create --draft --target-branch development \
  --title "<issue-id>: <title>" --description "<filled template>" --yes
```

Never mark an MR ready and never merge it.

Pick the template by work type, copy it, fill every section, and pass the result as `--description`:

| Work type | Template |
|---|---|
| Bug | `mr-templates/bug_fix.md` |
| Feature | `mr-templates/feature.md` |
| Hotfix | `mr-templates/hotfix.md` |
| Improvement | `mr-templates/improvement.md` |
| Refactor | `mr-templates/refactor.md` |

Keep the template's headings, checkboxes and order. Tick only what you verified; write `None` or `n/a` where a section has nothing to say. The `Regression risk` section is priority one: name the adjacent workflows and the per-airline or shared logic touched. The templates are copies of `api-aerial/.gitlab/merge_request_templates/`; if those change, refresh the copies.

## 6. Report

The final message to the user names each repo's branch and MR URL, then the Linear summary. Then update Linear:

- `save_comment` on the issue with the MR links and a two-line summary.
- Set the status to the team's "In Review" (or equivalent) with `save_issue`. Call `list_issue_statuses` first: statuses differ per team. If none fits, leave the status and say so.
