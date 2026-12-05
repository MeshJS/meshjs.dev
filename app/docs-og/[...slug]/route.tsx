import { generateOGImage } from 'fumadocs-ui/og';
import { source } from '@/lib/source';
import { notFound } from 'next/navigation';
import { v2Hero } from '@/lib/v2-content';

const SITE = "Mesh JS - Web3 TypeScript SDK & Off-Chain Framework";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await params;
  // The Mesh 2.0 announcement (/v2) is not a docs page but shares this card.
  if (slug.length === 2 && slug[0] === 'v2') {
    return generateOGImage({ title: v2Hero.title, description: v2Hero.tagline, site: SITE });
  }
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
    site: SITE,
  });
}

export function generateStaticParams() {
  return [
    { slug: ['v2', 'image.png'] },
    ...source.generateParams().map((page) => ({
      ...page,
      slug: [...page.slug, 'image.png'],
    })),
  ];
}