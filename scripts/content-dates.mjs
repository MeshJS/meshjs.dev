#!/usr/bin/env node
/**
 * Snapshot each content file's last commit date into data/content-dates.json.
 *
 * lib/content-dates.ts reads git history at build time, but Vercel builds from
 * a shallow clone, where `git log` sees only the last few commits (or none),
 * and every other page fell back to a fixed placeholder date in the sitemap
 * and RSS feed. This committed snapshot is the fallback for those builds; git,
 * when it has the history, still wins for anything newer.
 *
 * Regenerate from a full clone (not shallow) after content changes, and commit
 * the result alongside them:
 *
 *   node scripts/content-dates.mjs
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Keep in sync with TRACKED_PATHS in lib/content-dates.ts.
const TRACKED_PATHS = ['content', 'app/(home)/page.mdx'];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const git = (args) =>
  execFileSync('git', args, { cwd: root, encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 });

if (git(['rev-parse', '--is-shallow-repository']).trim() === 'true') {
  console.error('Refusing to run in a shallow clone: dates would be wrong. Run `git fetch --unshallow` first.');
  process.exit(1);
}

const out = git(['log', '--name-only', '--format=%x00%aI', '--', ...TRACKED_PATHS]);
const dates = {};
let commitTime = null;
for (const line of out.split('\n')) {
  if (line.startsWith('\0')) {
    commitTime = new Date(line.slice(1)).toISOString();
    continue;
  }
  const file = line.trim();
  if (file && commitTime && !(file in dates)) dates[file] = commitTime;
}

// Only files that still exist; sorted so diffs stay readable.
const existing = new Set(
  git(['ls-files', '--', ...TRACKED_PATHS]).split('\n').filter(Boolean),
);
const sorted = Object.fromEntries(
  Object.keys(dates)
    .filter((file) => existing.has(file))
    .sort()
    .map((file) => [file, dates[file]]),
);

const target = path.join(root, 'data', 'content-dates.json');
writeFileSync(target, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`Wrote ${Object.keys(sorted).length} dates to ${path.relative(root, target)}`);
