#!/usr/bin/env node
// Dev env of the workspace, kept in <root>/env/ (gitignored):
//   env/api.env, env/front.env   keys every API / every front shares
//   env/<repo>.env               keys of one repo; they win over the group file
// Used by ./metis; see README.md.
//
//   env.cjs init [--force]          seed env/ from each repo's current dev .env
//   env.cjs print <repo> [--mask]   print the merged env as NUL-separated KEY=VALUE
//
// Files are parsed with the same dotenv the APIs use, so values (quotes,
// multi-line keys) come out exactly as the services would read them.
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');

const ROOT = path.resolve(__dirname, '..');
const ENV_DIR = path.join(ROOT, 'env');
const SOURCES = {
  'api-aerial': 'api-aerial/src/.environment/.env',
  'api-car': 'api-car/src/.environment/.env',
  'api-dashboard': 'api-dashboard/src/.environment/.env',
  'api-hotel': 'api-hotel/src/.environment/.env',
  'api-rail': 'api-rail/src/.environment/.env',
  'front-dashboard': 'front-dashboard/src/.environments/.env',
  'front-reservation': 'front-reservation/.environments/.env',
};

function loadDotenv() {
  try {
    return createRequire(path.join(ROOT, 'api-aerial/src/'))('dotenv');
  } catch {
    throw new Error('dotenv not found: run npm install in api-aerial/src');
  }
}
const dotenv = loadDotenv();
const parseFile = (file) => dotenv.parse(fs.readFileSync(file));

// KEY=value line that dotenv reads back to `value`: first quote style the value does not contain.
function line(key, value) {
  if (/^[^\s'"`#\\$]*$/.test(value)) return `${key}=${value}`;
  const q = ["'", '"', '`'].find((c) => !value.includes(c));
  if (!q) throw new Error(`${key}: value contains every quote style`);
  return `${key}=${q}${value}${q}`;
}
const render = (vars) => Object.entries(vars).map(([k, v]) => line(k, v)).join('\n') + '\n';

const groupOf = (repo) => (repo.startsWith('api-') ? 'api' : 'front');

function init(force) {
  const found = Object.entries(SOURCES).filter(([, src]) => fs.existsSync(path.join(ROOT, src)));
  if (!found.length) throw new Error('no repo with a dev .env found');
  const parsed = Object.fromEntries(found.map(([repo, src]) => [repo, parseFile(path.join(ROOT, src))]));

  // A group file (api.env, front.env) holds the keys that EVERY repo of the group
  // defines with the same value. Nothing else is shared: a service must never see
  // a key its own .env did not have.
  const files = {};
  for (const group of ['api', 'front']) {
    const repos = Object.keys(parsed).filter((r) => groupOf(r) === group);
    if (repos.length < 2) continue;
    const [first, ...rest] = repos;
    files[group] = Object.fromEntries(Object.entries(parsed[first]).filter(
      ([k, v]) => rest.every((r) => parsed[r][k] === v),
    ));
  }
  for (const [repo, vars] of Object.entries(parsed)) {
    const shared = files[groupOf(repo)] || {};
    files[repo] = Object.fromEntries(Object.entries(vars).filter(([k]) => !(k in shared)));
  }

  // Self-check before writing: merged env of every repo must equal its source .env.
  for (const [repo, vars] of Object.entries(parsed)) {
    const merged = { ...files[groupOf(repo)], ...files[repo] };
    const same = Object.keys(vars).length === Object.keys(merged).length
      && Object.entries(vars).every(([k, v]) => merged[k] === v);
    if (!same) throw new Error(`${repo}: merged env differs from its source .env`);
  }
  // ...and the rendered text must read back to the same values.
  const rendered = Object.fromEntries(Object.entries(files).map(([n, v]) => [n, render(v)]));
  for (const [name, vars] of Object.entries(files)) {
    const back = dotenv.parse(rendered[name]);
    if (!Object.entries(vars).every(([k, v]) => back[k] === v) || Object.keys(back).length !== Object.keys(vars).length) {
      throw new Error(`env/${name}.env does not read back to the same values`);
    }
  }

  const existing = Object.keys(files).map((n) => path.join(ENV_DIR, `${n}.env`)).filter((f) => fs.existsSync(f));
  if (existing.length && !force) {
    throw new Error(`env/ already has ${existing.length} file(s); use --force to overwrite`);
  }
  fs.mkdirSync(ENV_DIR, { recursive: true });
  for (const [name, text] of Object.entries(rendered)) {
    fs.writeFileSync(path.join(ENV_DIR, `${name}.env`), text, { mode: 0o600 });
  }
  for (const [name, vars] of Object.entries(files)) console.log(`env/${name}.env: ${Object.keys(vars).length} keys`);
}

function merge(repo) {
  const out = {};
  for (const name of [groupOf(repo), repo]) {
    const file = path.join(ENV_DIR, `${name}.env`);
    if (fs.existsSync(file)) Object.assign(out, parseFile(file));
  }
  return out;
}

const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === 'init') {
    init(args.includes('--force'));
  } else if (cmd === 'print' && args[0] && !args[0].startsWith('-')) {
    const mask = args.includes('--mask');
    for (const [k, v] of Object.entries(merge(args[0]))) process.stdout.write(`${k}=${mask ? '***' : v}\0`);
  } else {
    throw new Error('usage: env.cjs init [--force] | env.cjs print <repo> [--mask]');
  }
} catch (e) {
  console.error(`env: ${e.message}`);
  process.exit(1);
}
