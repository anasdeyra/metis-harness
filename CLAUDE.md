## metis

### What this is
- This is a **meta-repo / workspace orchestrator** for the "metis" project — a multi-service booking platform.
- Two operating modes:
  - **Travel Agent (TA) mode** — back-office flow for travel agents.
  - **OBT / SBT (self-booking) mode** — the agency's client books for itself: either the client user logs in, or an agent impersonates the client via the SBT toggle at shopping. See `docs/business/concepts/obt-mode.md`.
- It does not contain product code. It orchestrates the sub-repos below.
- **All actual work happens in the sub-repos** — feature branches, commits, bug fixes, everything. This meta-repo root has no feature/ticket branches (only `master`/`dashboard`); never try to commit or branch here for product work.

### Sub-repos
`repos.yaml` holds the GitLab `group:` (`./metis repos` lists its remote repos via `glab`) and the `repos:` being worked on; the table below is the subset that matters for product work.

| Repo | Role |
|---|---|
| `api-aerial` | Flight booking API (Node.js / Express) |
| `api-car` | Car rental booking API (Node.js / Express) |
| `api-hotel` | Hotel booking API (Node.js / Express) |
| `api-rail` | Rail booking API (Node.js / Express) |
| `api-dashboard` | Back-office API (Node.js / Express) |
| `front-dashboard` | Admin dashboard UI (Nuxt 3 / Vue 3) |
| `front-reservation` | Booking engine UI (Nuxt 3 / Vue 3) |
| `obsidian-brain` | Shared Obsidian vault (notes, ADRs) |

### How to work here
- Product code lives in the sub-repos. **Operate inside the relevant sub-repo directory, not in the meta-repo root.**
- Do not commit product code into this meta-repo. The meta-repo only tracks orchestration files.
- **Adding or toggling a sub-repo**: add or remove it under `repos:` in `repos.yaml`, then run `./metis clone [repo...]` to clone the ones that are missing (it uses `glab`, skips repos already cloned and does not install dependencies).
- **Starting work on an issue, feature or fix**: run `./metis worktree <branch> [repo...]` first (no repos = those in `repos.yaml`; `--base=<ref>` stacks on another branch instead of `origin/development`). It creates `../metis-wt-<branch>/` with a worktree per repo on a new branch, a fresh `npm ci` in each (takes minutes; no shared `node_modules`), and symlinks `docs`, `.claude` and `CLAUDE.md`. Work and commit there, not in the main checkout. `docs/` is shared: edits made through the symlink land in the main workspace. `./metis worktree list` shows existing ones. When the work is merged: `./metis worktree rm <branch>` (branches are kept; delete them yourself).
- **Finishing work**: commit in the worktree, then for each repo you changed (not the untouched ones) push with `git push -u origin <branch>` (never `--force`) and open a **draft** MR with `glab mr create --draft --target-branch development --title "<issue-id>: <title>" --description "<report>" --yes`. Never mark an MR ready and never merge it. Your final message is the report below, and the same text is each MR's description (the MR urls are only known after creation: put them in your message, not in the descriptions). Plain prose, not terse chat style.
- **Report format** (fixed headings, fixed order; a section with nothing to say says `None`):

  ```markdown
  ## Summary
  <1-3 lines: what changed and why>

  ## Changes
  ### <repo> (branch `<branch>`, MR <url>)
  - `<short sha>` <behaviour changed> (<key files>)
  ### <next repo> ...

  ## Skipped, risks, open questions
  - Skipped: <what was deliberately not done, and why>
  - Risk: <known risk or assumption>
  - Question: <decision that needs your input>
  ```
- **Keeping a feature branch current**: `./metis pull [repo...]` merges `origin/development` into the current branch of each repo listed in `repos.yaml` (fast-forwards on `development`; skips dirty repos; leaves conflicts for you to resolve). `--dry-run` previews it.
- **Default branch**: `development`. Do not commit to `main` from this workspace.
- **Dev servers**: `./metis dev` opens the tmux session `metis` with the dev server of every repo listed in `repos.yaml` that has one. Manage it with `./metis attach | stop | restart <aerial|car|dashboard|hotel|rail|front|admin> | status`. `./metis help` lists every command.
- For sub-repo internals, defer to the sub-repo's own `AGENTS.md` / `CLAUDE.md` if present.

### Business domain knowledge
Business vocabulary lives in `docs/business/` (workspace root). It is loaded on demand, never in bulk.

- Unfamiliar or French term (dossier, émission, PDV, ora, TTL, MCTO…) → `docs/business/glossary.md` first, then the linked page under `concepts/` or `workflows/`.
- Never infer a business meaning from a variable name. Check the glossary's "Don't confuse with" column: booking mode ≠ PNR status ≠ approval state, PNR ≠ Order ≠ dossier ≠ ticket, cancel ≠ void ≠ refund ≠ retain, canal ≠ booking mode.
- Entries marked ⚠️ are inferred, not confirmed. Treat them as hints.
- **Gate for business-rule changes**: before implementing or changing a business rule (statuses, issuance, payment, cancellation/refund, approvals, routing), or when a term is ambiguous, state your interpretation in one or two lines, cite the glossary page or code path it rests on, and ask if it is still uncertain. Trivial tasks skip this.
- Never invent a business rule or treat two similar terms as interchangeable. If the docs and code don't settle it, ask.
- Keep it current: a change that introduces a business concept or changes a rule updates `docs/business/` in the same change. The MR checklist is in `docs/business/README.md`.
- NDC[X] protocol detail: `.claude/skills/ndcx/`. Engineering history of MET2-2422: `docs/archive/ndcx/`.
