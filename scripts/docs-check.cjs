#!/usr/bin/env node
// Checks that the workspace docs still point at things that exist (see ./metis docs check):
//   - relative markdown links [text](path) resolve to a file or folder
//   - `repo/path/file.ext[:line]` code anchors resolve, and :line is inside the file
// Anchors of repos not cloned here are skipped. Exit 1 when anything is broken.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REPOS = fs.readdirSync(ROOT).filter((n) => /^(api|front)-/.test(n) && fs.statSync(path.join(ROOT, n)).isDirectory());
const ALL_REPOS = (fs.readFileSync(path.join(ROOT, 'repos.yaml'), 'utf8').match(/^ {2}- (.+)$/gm) || []).map((l) => l.slice(4).trim());

function mdFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? mdFiles(p) : e.name.endsWith('.md') ? [p] : [];
  });
}

const files = [
  ...mdFiles(path.join(ROOT, 'docs')),
  ...mdFiles(path.join(ROOT, '.claude/workflows')),
  path.join(ROOT, 'CLAUDE.md'),
  path.join(ROOT, 'README.md'),
];

const problems = [];
for (const file of files) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((text, i) => {
    const at = `${rel}:${i + 1}`;
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(target)) continue;
      const p = path.resolve(path.dirname(file), target.split('#')[0]);
      if (!fs.existsSync(p)) problems.push(`${at}  broken link ${target}`);
    }
    for (const [, span] of text.matchAll(/`([^`]+)`/g)) {
      const m = span.match(/^((?:api|front)-[\w-]+)\/([^\s:]+\.\w+)(?::(\d+))?$/);
      if (!m || !ALL_REPOS.includes(m[1]) || !REPOS.includes(m[1])) continue;
      const p = path.join(ROOT, m[1], m[2]);
      if (!fs.existsSync(p)) { problems.push(`${at}  missing file ${m[1]}/${m[2]}`); continue; }
      if (m[3] && fs.readFileSync(p, 'utf8').split('\n').length < Number(m[3])) problems.push(`${at}  line ${m[3]} past end of ${m[1]}/${m[2]}`);
    }
  });
}

if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problem(s) in ${files.length} files`); process.exit(1); }
console.log(`docs ok: ${files.length} files checked`);
