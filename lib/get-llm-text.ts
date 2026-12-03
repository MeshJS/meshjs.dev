import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkFrontmatter from 'remark-frontmatter';
import { remarkInclude } from 'fumadocs-mdx/config';
import { source } from '@/lib/source';
import { getContentDate } from '@/lib/content-dates';
import type { InferPageType } from 'fumadocs-core/source';
import { readFile } from 'fs/promises';

import * as linksAbout from '@/data/links-about';
import * as linksAi from '@/data/links-ai';
import * as linksAiken from '@/data/links-aiken';
import * as linksApi from '@/data/links-api';
import * as linksChallenges from '@/data/links-challenges';
import * as linksData from '@/data/links-data';
import * as linksGuides from '@/data/links-guides';
import * as linksHydra from '@/data/links-hydra';
import * as linksMidnight from '@/data/links-midnight';
import * as linksProviders from '@/data/links-providers';
import * as linksReact from '@/data/links-react';
import * as linksResources from '@/data/links-resources';
import * as linksSmartContracts from '@/data/links-smart-contracts';
import * as linksSolutions from '@/data/links-solutions';
import * as linksSolutionsAeo from '@/data/links-solutions-aeo';
import * as linksSvelte from '@/data/links-svelte';
import * as linksTransactions from '@/data/links-transactions';
import * as linksTxbuilders from '@/data/links-txbuilders';
import * as linksTxparser from '@/data/links-txparser';
import * as linksUtilities from '@/data/links-utilities';
import * as linksWallets from '@/data/links-wallets';
import * as linksX402 from '@/data/links-x402';
import * as linksYaci from '@/data/links-yaci';

export const BASE_URL = 'https://meshjs.dev';

type Page = InferPageType<typeof source>;

/** Pages kept for existing users but superseded; flagged in every LLM output. */
export function isLegacyPage(url: string): boolean {
  return url.startsWith('/apis/txbuilder/legacy');
}

/** Absolute URL of a page's plain-markdown version. */
export function markdownUrl(url: string): string {
  return `${BASE_URL}${url === '/' ? '/index' : url}.md`;
}

/**
 * Card grids in the docs are written as `{linksApi.map((card) => <Link …/>)}`
 * over arrays in data/links-*.ts. Those expressions cannot be evaluated from
 * markdown, so the arrays they map over are looked up here by name and turned
 * into a plain link list.
 */
type LinkItem = { title?: unknown; link?: unknown; desc?: unknown };
const DATA_ARRAYS: Record<string, LinkItem[]> = {};
for (const mod of [
  linksAbout, linksAi, linksAiken, linksApi, linksChallenges, linksData, linksGuides,
  linksHydra, linksMidnight, linksProviders, linksReact, linksResources,
  linksSmartContracts, linksSolutions, linksSolutionsAeo, linksSvelte,
  linksTransactions, linksTxbuilders, linksTxparser, linksUtilities, linksWallets,
  linksX402, linksYaci,
] as Record<string, unknown>[]) {
  for (const [name, value] of Object.entries(mod)) {
    if (Array.isArray(value)) DATA_ARRAYS[name] = value as LinkItem[];
  }
}

const PHRASING = new Set([
  'text', 'inlineCode', 'emphasis', 'strong', 'delete', 'link', 'image', 'break', 'mdxJsxTextElement',
]);

function toText(node: any): string {
  if (node.type === 'image') return node.alt ?? '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) return node.children.map(toText).join('');
  return '';
}

/** Text of a subtree as separate blocks, so card titles and descriptions do not run together. */
function textBlocks(node: any): string[] {
  const children: any[] = node.children ?? [];
  if (children.length === 0 || children.every((c) => PHRASING.has(c.type))) {
    const text = toText(node).replace(/\s+/g, ' ').trim();
    return text ? [text] : [];
  }
  return children.flatMap(textBlocks);
}

function attr(node: any, name: string): string | undefined {
  const found = (node.attributes ?? []).find(
    (a: any) => a.type === 'mdxJsxAttribute' && a.name === name,
  );
  if (typeof found?.value === 'string') return found.value;
  // href={`/static/path`} or href={"..."}: a literal with no interpolation
  const literal = found?.value?.value?.match(/^\s*(["'`])([^"'`$]*)\1\s*$/);
  return literal ? literal[2] : undefined;
}

const text = (value: string) => ({ type: 'text', value });
const paragraph = (children: any[]) => ({ type: 'paragraph', children });
const link = (url: string, children: any[]) => ({ type: 'link', url, children });

/**
 * Turns MDX into plain markdown for language models.
 *
 * - `mdxjsEsm` (import/export) and YAML frontmatter are dropped.
 * - `{xs.map(...)}` grids over a known data array become a link list; any
 *   other mapped grid becomes a pointer to the HTML page. Other `{...}` JS is
 *   dropped, except string literals such as `{" "}`.
 * - `<Link>` / `<a>` with a string href become markdown links, `<Image>` /
 *   `<img>` become images, `<Video>` / `<Youtube>` become links, and `<Tab
 *   value>` gains a bold label. JSON-LD `*Schema` components are dropped.
 * - Every other JSX element is unwrapped to its children.
 * - Root-relative and relative URLs are made absolute.
 */
function remarkLlm(options: { pageUrl: string }) {
  const pageHref = `${BASE_URL}${options.pageUrl}`;

  function absolute(url: string): string {
    if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url)) return url;
    try {
      return new URL(url, url.startsWith('#') ? pageHref : `${pageHref}/`).toString();
    } catch {
      return url;
    }
  }

  function expression(node: any): any[] {
    const value: string = node.value ?? '';
    const literal = value.match(/^\s*(["'`])([^"'`]*)\1\s*$/);
    if (literal) return [text(literal[2])];
    if (node.type !== 'mdxFlowExpression') return [];

    const mapped = value.match(/^\s*([A-Za-z_$][\w$]*)\.map\(/);
    if (!mapped) return [];
    const items = DATA_ARRAYS[mapped[1]];
    const usable = items?.filter((i) => typeof i.title === 'string');
    if (!usable?.length) {
      return [paragraph([text('This page shows an interactive list here; see '), link(pageHref, [text(pageHref)]), text('.')])];
    }
    return [{
      type: 'list',
      ordered: false,
      spread: false,
      children: usable.map((item) => {
        const title = text(item.title as string);
        const parts: any[] = [typeof item.link === 'string' ? link(absolute(item.link), [title]) : title];
        if (typeof item.desc === 'string' && item.desc) parts.push(text(`: ${item.desc}`));
        return { type: 'listItem', spread: false, children: [paragraph(parts)] };
      }),
    }];
  }

  function element(node: any): any[] {
    const flow = node.type === 'mdxJsxFlowElement';
    const name: string = node.name ?? '';
    const children: any[] = node.children ?? [];
    const wrap = (nodes: any[]) => (flow ? [paragraph(nodes)] : nodes);

    if (/Schema$/.test(name)) return [];

    if (name === 'Link' || name === 'a') {
      const href = attr(node, 'href');
      if (!href) return children;
      const inner = flow || !children.every((c) => PHRASING.has(c.type))
        ? [text(textBlocks(node).join(' — ') || href)]
        : children;
      return wrap([link(href, inner)]);
    }

    if (name === 'Image' || name === 'img') {
      const src = attr(node, 'src');
      if (!src) return [];
      return wrap([{ type: 'image', url: src, alt: attr(node, 'alt') ?? '', title: null }]);
    }

    if (name === 'Video' || name === 'video') {
      const src = attr(node, 'src');
      return src ? wrap([link(src, [text(attr(node, 'title') ?? 'Video')])]) : [];
    }

    if (name === 'Youtube') {
      const id = attr(node, 'id');
      return id ? wrap([link(`https://www.youtube.com/watch?v=${id}`, [text('YouTube video')])]) : [];
    }

    if (name === 'Tab') {
      const label = attr(node, 'value') ?? attr(node, 'title');
      if (label) return [paragraph([{ type: 'strong', children: [text(label)] }]), ...children];
    }

    return children;
  }

  function clean(nodes: any[]): any[] {
    const out: any[] = [];
    for (const node of nodes) {
      switch (node.type) {
        case 'yaml':
        case 'mdxjsEsm':
          continue;
        case 'mdxFlowExpression':
        case 'mdxTextExpression':
          out.push(...expression(node));
          continue;
      }
      if (Array.isArray(node.children)) node.children = clean(node.children);
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        for (const produced of element(node)) {
          // Light/dark variants of the same link render twice; keep one.
          const prev = out[out.length - 1];
          if (prev && isLinkParagraph(produced) && isLinkParagraph(prev) && sameLink(prev, produced)) continue;
          out.push(produced);
        }
        continue;
      }
      out.push(node);
    }
    return out;
  }

  function isLinkParagraph(node: any): boolean {
    return node.type === 'paragraph' && node.children?.length === 1 && node.children[0].type === 'link';
  }

  function sameLink(a: any, b: any): boolean {
    return a.children[0].url === b.children[0].url && toText(a) === toText(b);
  }

  function absolutize(node: any) {
    if (typeof node.url === 'string') node.url = absolute(node.url);
    if (Array.isArray(node.children)) node.children.forEach(absolutize);
  }

  return (tree: any) => {
    tree.children = clean(tree.children ?? []);
    absolutize(tree);
  };
}

const FALLBACK_DATE = Date.parse('2026-01-01T00:00:00Z');

function frontmatter(page: Page): string {
  const fields: [string, string][] = [
    ['title', JSON.stringify(page.data.title)],
  ];
  if (page.data.description) fields.push(['description', JSON.stringify(page.data.description)]);
  fields.push(['url', `${BASE_URL}${page.url}`]);
  fields.push(['markdown', markdownUrl(page.url)]);
  const modified = getContentDate(page.absolutePath);
  if (modified.getTime() !== FALLBACK_DATE) {
    fields.push(['lastModified', modified.toISOString().slice(0, 10)]);
  }
  if (isLegacyPage(page.url)) fields.push(['deprecated', 'true']);
  return ['---', ...fields.map(([k, v]) => `${k}: ${v}`), '---'].join('\n');
}

export async function getLLMText(page: Page): Promise<string> {
  if (!page.absolutePath) {
    throw new Error(`Page ${page.url} has no absolutePath`);
  }

  const content = await readFile(page.absolutePath, 'utf-8');
  const processed = await remark()
    .data('settings', { bullet: '-', rule: '-' })
    .use(remarkFrontmatter, ['yaml'])
    .use(remarkMdx)
    // needed for Fumadocs MDX
    .use(remarkInclude)
    .use(remarkGfm)
    .use(remarkLlm, { pageUrl: page.url })
    .process({ path: page.absolutePath, value: content });

  const notice = isLegacyPage(page.url)
    ? '\n> **Deprecated:** this page documents `MeshTxBuilder`, the legacy builder. New code should use `TxBuilder`: https://meshjs.dev/apis/txbuilder\n'
    : '';

  return `${frontmatter(page)}

# ${page.data.title}

${page.data.description ?? ''}
${notice}
${String(processed.value).trim()}
`;
}
