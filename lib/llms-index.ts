import { source } from '@/lib/source';
import { SECTION_ORDER, sectionOf, sectionTitle } from '@/lib/sections';
import { BASE_URL, isLegacyPage, markdownUrl } from '@/lib/get-llm-text';
import { V2_MARKDOWN_URL } from '@/lib/v2-content';

export type IndexedPage = {
  title: string;
  description: string;
  /** Root-relative path, e.g. `/apis/txbuilder/basics`. */
  path: string;
  url: string;
  markdown: string;
  section: string;
  legacy: boolean;
};

/** Pages an agent new to Mesh should read first, in reading order. */
const START_HERE = [
  '/apis/txbuilder/basics',
  '/apis/txbuilder/cookbook/payments',
  '/apis/wallets',
  '/react/getting-started',
  '/apis/txbuilder/errors',
];

function bySectionOrder(a: string, b: string): number {
  const ai = SECTION_ORDER.indexOf(a);
  const bi = SECTION_ORDER.indexOf(b);
  return (ai === -1 ? SECTION_ORDER.length : ai) - (bi === -1 ? SECTION_ORDER.length : bi) || a.localeCompare(b);
}

export function listPages(): IndexedPage[] {
  return source
    .getPages()
    .map((page) => ({
      title: page.data.title,
      description: page.data.description ?? '',
      path: page.url,
      url: `${BASE_URL}${page.url}`,
      markdown: markdownUrl(page.url),
      section: sectionOf(page.url),
      legacy: isLegacyPage(page.url),
    }))
    .sort((a, b) => bySectionOrder(a.section, b.section) || a.path.localeCompare(b.path));
}

/** Section keys that have at least one page, in display order. */
export function listSections(): string[] {
  return [...new Set(listPages().map((p) => p.section))].sort(bySectionOrder);
}

/** Sections large enough that each sub-folder also gets its own file. */
const SPLIT_SECTIONS = new Set(['apis']);

export type SectionFile = {
  /** Served at /llms-full/<file>. */
  file: string;
  title: string;
  url: string;
  /** Current (non-deprecated) pages in the file, in path order. */
  pages: IndexedPage[];
  /** Set for a sub-folder file, e.g. `txbuilder` in apis-txbuilder.txt. */
  sub?: string;
};

/**
 * Per-section full-text files: one per section, plus one per sub-folder of a
 * large section (e.g. apis-txbuilder.txt). Deprecated pages are left out.
 */
export function listSectionFiles(): SectionFile[] {
  const current = listPages().filter((p) => !p.legacy);
  const make = (file: string, title: string, pages: IndexedPage[], sub?: string): SectionFile => ({
    file,
    title,
    url: `${BASE_URL}/llms-full/${file}`,
    pages,
    sub,
  });

  return listSections().flatMap((section) => {
    const pages = current.filter((p) => p.section === section);
    if (pages.length === 0) return [];
    const files = [make(`${section}.txt`, sectionTitle(section), pages)];
    if (SPLIT_SECTIONS.has(section)) {
      const subs = [...new Set(pages.map((p) => p.path.split('/')[2]).filter(Boolean))];
      for (const sub of subs) {
        const subPages = pages.filter((p) => p.path.split('/')[2] === sub);
        if (subPages.length >= 3) {
          files.push(make(`${section}-${sub}.txt`, `${sectionTitle(section)}: ${subPages[0].title}`, subPages, sub));
        }
      }
    }
    return files;
  });
}

function line(p: Pick<IndexedPage, 'title' | 'markdown' | 'description'>): string {
  return p.description ? `- [${p.title}](${p.markdown}): ${p.description}` : `- [${p.title}](${p.markdown})`;
}

/**
 * The llms.txt convention asks for a short, curated index of the site so a
 * language model can decide what to read. Every page links to its markdown
 * version. The same index is the markdown version of the homepage, served when
 * an agent asks for `/` with `Accept: text/markdown`.
 */
export function getLLMIndex(): string {
  const pages = listPages();
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const current = pages.filter((p) => !p.legacy);
  const legacy = pages.filter((p) => p.legacy);
  const sections = listSections();

  return [
    '# Mesh — Cardano TypeScript SDK',
    '',
    '> Open-source TypeScript SDK for building Cardano applications: transaction builders, wallet connectors, React components, NFT minting and smart contract tooling.',
    '',
    'Install with `npm install @meshsdk/core`. Build transactions with `TxBuilder`; `MeshTxBuilder` is the legacy builder and is kept only for existing code. Every link below points at the page as plain markdown; drop the `.md` suffix for the HTML page.',
    '',
    '## Start here',
    '',
    `- [Mesh 2.0: what's new](${V2_MARKDOWN_URL}): TxBuilder as the standard API, typed errors, transaction plans, the local test ledger, and how to upgrade from 1.x`,
    ...START_HERE.map((path) => byPath.get(path)).filter((p): p is IndexedPage => !!p).map(line),
    '',
    '## Agent resources',
    '',
    `- [Mesh for AI coding agents](${markdownUrl('/ai/agents')}): install, package versions, canonical TxBuilder snippets and rules for code generation`,
    `- [Docs MCP server](${BASE_URL}/mcp): keyless remote MCP server (Streamable HTTP) with search_docs, get_page and list_pages tools; setup at ${markdownUrl('/ai/mcp')}`,
    `- [Agent skills index](${BASE_URL}/.well-known/agent-skills/index.json): installable Mesh skills for coding agents (Agent Skills Discovery)`,
    '- [Mesh examples](https://github.com/MeshJS/examples): complete example apps using the Mesh SDK',
    '',
    '## Full text by section',
    '',
    ...listSectionFiles().map((f) => {
      const what = f.sub ? `the ${f.title.split(': ')[1]} pages` : `every current ${f.title} page`;
      return `${f.sub ? '  ' : ''}- [${f.title}](${f.url}): ${what} as markdown (${f.pages.length} pages)`;
    }),
    '',
    ...sections.flatMap((s) => {
      const group = current.filter((p) => p.section === s);
      return group.length ? [`## ${sectionTitle(s)}`, '', ...group.map(line), ''] : [];
    }),
    '## Optional',
    '',
    ...legacy.map((p) => line({ ...p, description: `Deprecated (MeshTxBuilder). ${p.description}`.trim() })),
    `- [Full documentation](${BASE_URL}/llms-full.txt): every page concatenated as markdown (large; prefer the section files above)`,
    '',
  ].join('\n');
}
