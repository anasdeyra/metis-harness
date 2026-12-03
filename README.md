# Metis Workspace Orchestrator

This repository is a central "shell" for the Metis monorepo. It orchestrates multiple independent services and frontend applications for the day-to-day developer workflow using a configuration-driven approach.

## 🚀 Quick Start

To set up your development environment:

1.  **Configure the repos you need**:
    `./metis repos` lists every repo of the GitLab group (needs `glab`). List the ones you work on under `repos:` in `repos.yaml`, then clone the missing ones:
    ```bash
    ./metis clone
    ```
    Install each repo's dependencies (`npm install`) afterwards; `clone` does not.

2.  **Start the dev servers**:
    Opens a tmux session with the dev server of every listed repo that has one:
    ```bash
    ./metis dev
    ```

## 📁 Repository Structure

The workspace orchestrates the following core Metis projects:

| Repo Name | Role | Technology |
| :--- | :--- | :--- |
| `api-aerial` | Flight Booking API | Node.js / Express |
| `api-dashboard` | Back-office API | Node.js / Express |
| `front-dashboard` | Admin Dashboard | Nuxt 3 / Vue 3 |
| `front-reservation` | Booking Engine | Nuxt 3 / Vue 3 |

### Other repos in the GitLab group

The group `GroupeAdnenis/metis-connect` has these further repos (from `./metis repos`, which fetches them with `glab`; GitLab has no description for any of them). To work on one, add it under `repos:` in `repos.yaml` and run `./metis clone`.

`agence-de-voyage-metis`, `api-aerial-gateway`, `api-car`, `api-hotel`, `api-insurance`, `api-rail`, `api-taxi`, `auto-test`, `keycloak`, `metis-cahier-de-test`, `metis-compose`, `metis-documentation`, `metis-facturation`, `metis-mobile`, `metis-monorepo`, `obsidian-brain`

## 🛠️ Developer Tools

### The `./metis` CLI
A single bash entry point (Linux) for everyday work. Run it from the repo root; `./metis help` lists everything.
Requires `bash`, `node`, `tmux` >= 3.2 and `ss`.

| Command | What it does |
| :--- | :--- |
| `./metis dev [--restart] [--detach] [--dry-run]` | Start the dev server of every repo listed in `repos.yaml` (`api-aerial` `:8080`, `api-car` `:8084`, `api-dashboard` `:8081`, `api-hotel` `:8082`, `api-rail` `:8083`, `front-reservation` `:3000`, `front-dashboard` `:5000`) in the tmux session `metis`. |
| `./metis env init [--force]` | Create `env/` (gitignored) from each repo's current dev `.env`. See **Dev env** below. |
| `./metis attach` | Attach to the running session (switches client when already inside tmux). |
| `./metis stop [--dry-run]` | Kill the session, then report any process still listening on the server ports. |
| `./metis restart <aerial\|dashboard\|front> [--dry-run]` | Restart a single pane without touching the others. |
| `./metis status` | Show the session and the state of each server port. |
| `./metis docs check` | Check that links in `docs/`, `CLAUDE.md` and `README.md` resolve and that `repo/path:line` code anchors still exist in the clones. Exits 1 on any broken one. |
| `./metis repos` | List every repo of the GitLab group (via `glab`) and mark the ones listed in `repos.yaml`. |
| `./metis worktree <branch> [repo...] [--base=<ref>] [--dry-run]` | Create `../metis-wt-<branch>/` with a git worktree per repo (`repos.yaml` repos, or only the named ones) on `<branch>`, cut from `origin/development` (or `--base`, e.g. a local branch to stack on). Runs a fresh `npm ci` in each (no shared `node_modules`; Nuxt repos also run `nuxt prepare`) and symlinks `docs`, `.claude`, `CLAUDE.md`… |
| `./metis worktree list` | List every `../metis-wt-*` directory with the branch of each repo in it (`*` = uncommitted changes). |
| `./metis worktree rm <branch> [repo...] [--dry-run]` | Remove that directory's worktrees and symlinks. Repos with uncommitted changes are kept; branches are kept. |
| `./metis clone [repo...] [--dry-run]` | Clone the repos listed in `repos.yaml` (or only the named ones) that are missing from the workspace, using `glab` and the `group:` of `repos.yaml`. Skips repos already cloned; does not install dependencies. |
| `./metis pull [repo...] [--dry-run]` | Merge `origin/development` into the current branch of each repo listed in `repos.yaml` (or the named ones) to keep feature branches up to date. Fast-forwards when on `development`; skips repos with uncommitted changes; leaves conflicts in place to resolve. |

**The dev session** is a single tmux window: the APIs side by side on top, the fronts as a thin strip below, each pane labelled with its repo name. Every pane runs `npm run dev` with the Node version active in your shell, and drops to an interactive shell in the service folder when the server exits. Before starting, `dev` checks that the sub-repos are cloned with `node_modules` installed and that the ports are free. If the session already exists you are asked whether to attach or restart. Tmux settings are scoped to the `metis` session; nothing global is changed.

---
*Maintained by Anas Deyra.*

**Dev env.** `env/` (gitignored, secrets stay local) holds the dev env of every service: `api.env` and `front.env` for keys all APIs (all fronts) define with the same value, `<repo>.env` for the rest. `./metis env init` builds it once from the repos' current dev `.env` files and refuses to overwrite without `--force`. `./metis dev` and `./metis restart <service>` then export `<group>.env` + `<repo>.env` into the pane, and these win over the repo's own `.env` (dotenv-flow and Nuxt `--dotenv` never overwrite existing environment variables). A root value can override or add a key but cannot unset one the repo's `.env` defines. Without `env/`, services use their own `.env` and `dev` warns. A bare `npm run dev` in a repo ignores `env/`. After `init`, edit `env/`, not the repos' `.env`: those files are no longer read by `./metis dev` for keys present in `env/`.
