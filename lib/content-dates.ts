import { execFileSync } from 'child_process';
import path from 'path';
import snapshot from '@/data/content-dates.json';

/**
 * Last-modified dates for content files, resolved once per build.
 *
 * Git commit time is the only stable source available here: the docs carry no
 * date frontmatter, and filesystem mtime is set by `git clone`, so on a CI
 * build every file appears modified at checkout time. That made every RSS item
 * and sitemap entry change on every deploy, which is why feed readers
 * re-announced all 129 pages each time.
 *
 * Vercel builds from a shallow clone, so git alone is not enough: it sees only
 * the last few commits. Each date is therefore the newest of
 *   1. `git log` at build time (exact, but only as deep as the clone), and
 *   2. data/content-dates.json, a committed snapshot of full history.
 * Regenerate the snapshot from a full clone after content changes:
 *
 *   node scripts/content-dates.mjs
 *
 * A file in neither falls back to a fixed constant rather than mtime. A date
 * that is stable and approximate is strictly better here than one that is
 * precise and churns.
 */
const FALLBACK = new Date('2026-01-01T00:00:00Z');

// Keep in sync with TRACKED_PATHS in scripts/content-dates.mjs.
const TRACKED_PATHS = ['content', 'app/(home)/page.mdx'];

let cache: Map<string, number> | null = null;

function buildDateMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const [file, iso] of Object.entries(snapshot as Record<string, string>)) {
    const parsed = Date.parse(iso);
    if (!Number.isNaN(parsed)) map.set(file, parsed);
  }

  try {
    // One pass over the log. Output is newest-first, so the first time a path
    // appears is its most recent commit. showRoot is off so the boundary
    // commit of a shallow clone, which git treats as a root and would list
    // with every file in the repo, does not stamp them all with its date.
    const out = execFileSync(
      'git',
      ['-c', 'log.showRoot=false', 'log', '--name-only', '--format=%x00%aI', '--', ...TRACKED_PATHS],
      { encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024, cwd: process.cwd(), stdio: ['ignore', 'pipe', 'ignore'] },
    );

    const seen = new Set<string>();
    let commitTime: number | null = null;
    for (const line of out.split('\n')) {
      if (line.startsWith('\0')) {
        const parsed = Date.parse(line.slice(1));
        commitTime = Number.isNaN(parsed) ? null : parsed;
        continue;
      }
      const file = line.trim();
      if (!file || commitTime === null || seen.has(file)) continue;
      seen.add(file);
      // Dates only move forward, so the newer of git and snapshot is right.
      if (commitTime > (map.get(file) ?? -Infinity)) map.set(file, commitTime);
    }
  } catch {
    // git unavailable; the snapshot and FALLBACK cover every lookup.
  }
  return map;
}

/** Last-modified date of a content file, given its absolute or cwd-relative path. */
export function getContentDate(filePath: string | undefined): Date {
  if (!filePath) return FALLBACK;
  cache ??= buildDateMap();

  const relative = path.relative(process.cwd(), path.resolve(filePath)).split(path.sep).join('/');
  const timestamp = cache.get(relative);
  return timestamp === undefined ? FALLBACK : new Date(timestamp);
}
