import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { getLLMText } from '@/lib/get-llm-text';
import { listSectionFiles } from '@/lib/llms-index';

export const revalidate = false;
export const dynamicParams = false;

/**
 * One docs section as a single markdown file, e.g. /llms-full/apis.txt, and
 * for a large section one file per sub-folder, e.g. /llms-full/apis-txbuilder.txt.
 * /llms-full.txt holds every page, which is too large for most context
 * windows; these let an agent load only the part it needs. Deprecated pages
 * are left out; /llms.txt still lists them under "Optional".
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const entry = listSectionFiles().find((f) => f.file === file);
  if (!entry) notFound();

  const texts = await Promise.all(
    entry.pages.map((p) => getLLMText(source.getPage(p.path.split('/').filter(Boolean))!)),
  );

  return new Response(texts.join('\n\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export function generateStaticParams() {
  return listSectionFiles().map((f) => ({ file: f.file }));
}
