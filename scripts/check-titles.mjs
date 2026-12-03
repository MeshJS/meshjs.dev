#!/usr/bin/env node
/**
 * List the <title> of every prerendered page and fail on exact duplicates.
 * Run after `npm run build`:
 *
 *   node scripts/check-titles.mjs [--all]
 *
 * --all prints every title, not only the duplicates.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(root, '.next', 'server', 'app');

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");

const titles = new Map();
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html') && !/^_(not-found|global-error)/.test(entry.name)) {
      const match = readFileSync(full, 'utf-8').match(/<title>([^<]*)<\/title>/);
      if (!match) continue;
      const route = `/${path.relative(appDir, full).replace(/\.html$/, '').replace(/^index$/, '')}`;
      const title = decode(match[1]);
      titles.set(title, [...(titles.get(title) ?? []), route]);
    }
  }
};
walk(appDir);

if (process.argv.includes('--all')) {
  for (const [title, routes] of [...titles].sort()) console.log(`${title}\t${routes.join(', ')}`);
}
const duplicates = [...titles].filter(([, routes]) => routes.length > 1);
const pages = [...titles.values()].reduce((n, routes) => n + routes.length, 0);
console.log(`${pages} pages, ${titles.size} distinct titles, ${duplicates.length} duplicated`);
for (const [title, routes] of duplicates) console.log(`DUPLICATE ${title}: ${routes.join(', ')}`);
process.exit(duplicates.length ? 1 : 0);
