import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { source } from '@/lib/source';
import { getLLMText, markdownUrl } from '@/lib/get-llm-text';
import { listPages } from '@/lib/llms-index';
import { searchDocs } from '@/lib/docs-search';

/**
 * Keyless remote MCP server for the Mesh docs, served over Streamable HTTP at
 * https://meshjs.dev/mcp. It answers from the docs themselves: no model, no API
 * key, no state.
 */

const READ_ONLY = { readOnlyHint: true, openWorldHint: false } as const;

function toSlug(path: string): string[] {
  let p = path.trim();
  try {
    if (/^https?:\/\//i.test(p)) p = new URL(p).pathname;
  } catch {
    // not a URL; treat as a path
  }
  return p
    .replace(/[?#].*$/, '')
    .replace(/\.(md|mdx)$/, '')
    .split('/')
    .filter(Boolean);
}

const text = (value: string) => ({ content: [{ type: 'text' as const, text: value }] });

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      'search_docs',
      {
        title: 'Search Mesh docs',
        description:
          'Full-text search over the Mesh Cardano TypeScript SDK documentation (meshjs.dev). Returns the best matching pages with their path and matching sections. Pass a page path to get_page to read it in full.',
        inputSchema: z.object({
          query: z.string().min(1).describe('What to look for, e.g. "mint native token" or "TxBuilder collateral"'),
          limit: z.number().int().min(1).max(20).optional().describe('Maximum pages to return (default 8)'),
        }),
        annotations: READ_ONLY,
      },
      async ({ query, limit }) => {
        const hits = await searchDocs(query, limit ?? 8);
        if (hits.length === 0) return text(`No results for "${query}". Try list_pages to browse.`);
        const body = hits
          .map((hit, i) => {
            const matches = hit.matches.map((m) => `   - ${m.content.replace(/\s+/g, ' ').slice(0, 200)} (${m.url})`);
            return [`${i + 1}. ${hit.title}`, `   path: ${hit.path}`, `   url: ${hit.url}`, ...matches].join('\n');
          })
          .join('\n');
        return text(`${body}\n\nRead a page with get_page({ path }).`);
      },
    );

    server.registerTool(
      'get_page',
      {
        title: 'Get a Mesh docs page',
        description:
          'Return one Mesh docs page as markdown, with YAML frontmatter (title, description, url). Accepts a path such as "/apis/txbuilder/basics", or a full https://meshjs.dev URL.',
        inputSchema: z.object({
          path: z.string().min(1).describe('Page path, e.g. "/apis/txbuilder/basics"'),
        }),
        annotations: READ_ONLY,
      },
      async ({ path }, ctx) => {
        const page = source.getPage(toSlug(path));
        if (!page) {
          return {
            ...text(`No docs page at "${path}". Use search_docs or list_pages to find the right path.`),
            isError: true,
          };
        }
        try {
          return text(await getLLMText(page));
        } catch {
          // The source .mdx may not be bundled with a serverless function; the
          // prerendered markdown is always served by the site itself.
          const origin = ctx.http?.req ? new URL(ctx.http.req.url).origin : 'https://meshjs.dev';
          const fallback = await fetch(`${origin}${new URL(markdownUrl(page.url)).pathname}`);
          if (!fallback.ok) {
            return { ...text(`Could not load ${page.url} (HTTP ${fallback.status}).`), isError: true };
          }
          return text(await fallback.text());
        }
      },
    );

    server.registerTool(
      'list_pages',
      {
        title: 'List Mesh docs pages',
        description:
          'List every Mesh docs page with its path, title and description, grouped by section. Deprecated MeshTxBuilder pages are marked. Optionally filter by section (e.g. "apis", "react", "providers").',
        inputSchema: z.object({
          section: z.string().optional().describe('Only pages in this top-level section, e.g. "apis"'),
        }),
        annotations: READ_ONLY,
      },
      async ({ section }) => {
        const pages = listPages().filter((p) => !section || p.section === section.replace(/^\/+|\/+$/g, ''));
        if (pages.length === 0) return text(`No pages in section "${section}".`);
        const body = pages
          .map((p) => `- ${p.path} | ${p.title}${p.legacy ? ' (deprecated)' : ''}${p.description ? ` | ${p.description}` : ''}`)
          .join('\n');
        return text(body);
      },
    );
  },
  {
    serverInfo: { name: 'mesh-docs', version: '1.0.0' },
    instructions:
      'Documentation for Mesh, the Cardano TypeScript SDK (@meshsdk/*). Search with search_docs, then read pages with get_page. Prefer TxBuilder for transactions; MeshTxBuilder is legacy. The full index is at https://meshjs.dev/llms.txt.',
  },
);

export { handler as GET, handler as POST, handler as DELETE };
