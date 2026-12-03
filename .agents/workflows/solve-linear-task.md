---
description: End-to-end workflow for an AI agent to take a Linear issue from the backlog to pushed branches with draft MRs, using isolated worktrees.
---

# Solve Linear Task (End-to-End Workflow)

When asked to "solve" or "work on" a Linear issue, follow these steps in order. The workspace rules and the report format live in `CLAUDE.md`; this file only sequences them.

## 1. Load the issue

Read the issue with the Linear tools (`get_issue`, then `list_comments`). Note the title, description, acceptance criteria and the issue's `branchName`.

## 2. Create the worktrees

From the Metis root:

```bash
./metis worktree <branchName> [repo...]   # no repos = those in repos.yaml
```

This creates `../metis-wt-<branchName>/` with a worktree per repo on a new branch from `origin/development` and a fresh `npm ci` in each. Use `--base=<ref>` to stack on another branch. Run `./metis help` for details.

## 3. Solve the issue

All edits, commands and tests happen inside `../metis-wt-<branchName>/<repo>/`, never in the main checkout. Commit often, in small descriptive commits:

```bash
git add <files>
git commit -m "feat(<component>): <what was solved>"
```

## 4. Push and open draft MRs

For each repo you changed (skip the untouched ones):

```bash
git push -u origin <branchName>        # never --force
glab mr create --draft --target-branch development \
  --title "<issue-id>: <title>" --description "<report>" --yes
```

Never mark an MR ready and never merge it.

## 5. Report

Reply with the report in the format defined in `CLAUDE.md` ("Report format"). The same text is each MR's description. When the MRs are merged, clean up with `./metis worktree rm <branchName>`.
