import { type NextRequest, NextResponse } from 'next/server';
import { getLLMText } from '@/lib/get-llm-text';
import { getLLMIndex } from '@/lib/llms-index';
import { source } from '@/lib/source';
import { getV2Markdown } from '@/lib/v2-content';
import { notFound } from 'next/navigation';

export const revalidate = false;

// Reached through `<page>.md` and through `Accept: text/markdown` on the page
// itself (see rewrites in next.config.mjs). The homepage is not a docs page,
// so its markdown version is the site index. The Mesh 2.0 announcement at /v2
// is not a docs page either; its markdown comes from the same copy as its HTML.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug = [] } = await params;
  let body: string;
  if (slug.length === 0) {
    body = getLLMIndex();
  } else if (slug.length === 1 && slug[0] === 'v2') {
    body = getV2Markdown();
  } else {
    // `/apis/index.md` is a natural guess for the page at `/apis`.
    const page =
      source.getPage(slug) ?? (slug.at(-1) === 'index' ? source.getPage(slug.slice(0, -1)) : undefined);
    if (!page) notFound();
    body = await getLLMText(page);
  }

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
    },
  });
}

export function generateStaticParams() {
  return [{ slug: [] }, { slug: ['v2'] }, ...source.generateParams()];
}
