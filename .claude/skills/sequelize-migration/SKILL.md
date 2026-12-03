---
name: sequelize-migration
description: Write and run Sequelize migrations in api-aerial and api-dashboard safely. Use when adding, changing or testing a migration, or before restarting dev servers on a branch that has new migrations.
---

# Sequelize migrations (api-aerial, api-dashboard)

## The shared database

Local `.env` files of `api-aerial` and `api-dashboard` point at the **shared preprod Postgres**, and `npm run dev` runs `npm run sequelize` (`db:migrate`) before starting. So `./metis dev` or `./metis restart aerial|dashboard` applies every pending migration of the checked-out branch to preprod, before review or merge. (Source: observed 2026-11-25, see the project memory note on this.)

Before starting or restarting a server on a branch with new migrations, tell the user it will migrate preprod and wait for a go. Check with `git diff --name-only origin/development -- src/migrations`.

## Writing a migration

Files live in `src/migrations/` of each repo, named `YYYYMMDDHHMMSS-description.js`. Use a timestamp later than the newest file there.

- Always write `down`, and make it reverse `up` exactly. The MR review checks for it.
- Additive and nullable (or with a default) by default. A new `NOT NULL` column needs a `defaultValue`, because other branches and live services keep writing to the table.
- No `removeColumn`, `dropTable` or type changes on shared tables in the same change that stops using them. Ship the code first, remove the column in a later migration.
- A data backfill goes in `src/migrations/sql/<ticket>-<name>.sql` and is referenced from the migration comment, as `create-dossier-seaman` does.
- Start the file with a one-line comment naming the ticket and the reason, as `add-no-policy-to-dossier` does.

## Both repos share one database

If both APIs need the same table, the existing pattern is the **same file name and content in both repos** (4 files today, e.g. `20261125120000-create-sales-point-airline-routing.js`). Sequelize tracks files by name in `SequelizeMeta`, so the second repo skips it. Confirm with the user before adding a duplicate, and keep both copies identical.

## Testing

From the repo's `src/` folder, with the user's go for preprod:

```bash
npm run sequelize:aerial:migrate          # up
npm run sequelize:aerial:migrate:undo     # down one
npm run sequelize:aerial:migrate          # up again
```

All three must succeed. Do not leave a half-tested migration applied: undo it before pushing if the test failed.
