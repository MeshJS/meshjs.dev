import { source } from '@/lib/source';
import { createFromSource, type SortedResult } from 'fumadocs-core/search/server';

/**
 * Docs search for the MCP server: the same fumadocs index and re-ranking the
 * site search uses (app/api/search/route.ts), callable without an HTTP round
 * trip. A route file can only export route handlers, so the ranking lives here.
 */
const searchAPI = createFromSource(source, { language: 'english' });

function stem(word: string): string {
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.endsWith('es')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/**
 * Re-rank results by URL match quality, URL depth and section, as the site
 * search does, keeping fumadocs' order within a page and for ties.
 */
export function reRankResults(results: SortedResult[], query: string): SortedResult[] {
  const normalizedQuery = query.toLowerCase().replace(/\s+/g, '');
  const stemmedQuery = stem(normalizedQuery);

  const pageGroups = new Map<string, SortedResult[]>();
  for (const result of results) {
    const pageUrl = result.url.split('#')[0];
    if (!pageGroups.has(pageUrl)) pageGroups.set(pageUrl, []);
    pageGroups.get(pageUrl)!.push(result);
  }

  const score = (pageUrl: string): number => {
    const segments = pageUrl.toLowerCase().split('/').filter(Boolean);
    const last = segments[segments.length - 1] ?? '';
    let match = 0;
    if (segments.some((s) => s === normalizedQuery)) match = 1000;
    else if (segments.some((s) => stem(s) === stemmedQuery)) match = 900;
    else if (last.includes(normalizedQuery) || last.includes(stemmedQuery)) match = 500;
    else if (segments.some((s) => s.includes(normalizedQuery) || s.includes(stemmedQuery))) match = 100;
    else if (pageUrl.toLowerCase().includes(normalizedQuery) || pageUrl.toLowerCase().includes(stemmedQuery)) match = 50;
    if (match === 0) return 0;

    const depth = segments.length;
    const depthBonus = depth === 1 ? 200 : depth === 2 ? 150 : depth === 3 ? 100 : 50;
    const first = segments[0] ?? '';
    const sectionBonus = first === 'apis' ? 300 : first === 'getting-started' ? 150 : first === 'guides' ? 100 : 0;
    return match + depthBonus + sectionBonus;
  };

  const scores = new Map([...pageGroups.keys()].map((url) => [url, score(url)]));
  return [...pageGroups.keys()]
    .sort((a, b) => scores.get(b)! - scores.get(a)!)
    .flatMap((url) => pageGroups.get(url)!);
}

export type DocsHit = {
  title: string;
  /** Root-relative page path, usable with get_page. */
  path: string;
  url: string;
  /** Matching headings and text snippets on that page. */
  matches: { type: string; content: string; url: string }[];
};

const STOPWORDS = new Set(['a', 'an', 'and', 'do', 'for', 'how', 'i', 'in', 'is', 'of', 'on', 'the', 'to', 'with', 'using', 'mesh']);

function terms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

/** Loose word match: "mint" matches "minting", "tokens" matches "token". */
function wordMatch(word: string, term: string): boolean {
  const w = stem(word);
  return w === term || (term.length >= 3 && w.startsWith(term)) || (w.length >= 3 && term.startsWith(w));
}

/**
 * Agents ask in phrases ("mint native token"), which the URL re-ranking above
 * only scores as one word. This scores each query word against the page title
 * and path, and ranks deprecated and migration pages below current ones.
 */
function termScore(path: string, title: string, queryTerms: string[]): number {
  const titleWords = title.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const pathWords = path.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let score = 0;
  for (const term of queryTerms) {
    if (titleWords.some((w) => wordMatch(w, term))) score += 3;
    if (pathWords.some((w) => wordMatch(w, term))) score += 2;
  }
  if (path.startsWith('/apis/txbuilder/legacy')) score -= 4;
  else if (path.includes('/migration')) score -= 2;
  return score;
}

/** Search the docs and group hits by page, best page first. */
export async function searchDocs(query: string, limit = 8): Promise<DocsHit[]> {
  const results = reRankResults(await searchAPI.search(query), query);
  const queryTerms = terms(query);
  const pages = new Map<string, DocsHit>();

  for (const result of results) {
    const path = result.url.split('#')[0];
    let hit = pages.get(path);
    if (!hit) {
      const page = source.getPage(path.split('/').filter(Boolean));
      hit = { title: page?.data.title ?? path, path, url: `https://meshjs.dev${path}`, matches: [] };
      pages.set(path, hit);
    }
    if (result.type !== 'page' && hit.matches.length < 3) {
      hit.matches.push({ type: result.type, content: result.content, url: `https://meshjs.dev${result.url}` });
    }
  }

  // Stable sort: pages with the same score keep the re-ranked order.
  const ranked = [...pages.values()].map((hit, i) => ({ hit, i, score: termScore(hit.path, hit.title, queryTerms) }));
  ranked.sort((a, b) => b.score - a.score || a.i - b.i);
  return ranked.slice(0, limit).map((r) => r.hit);
}
