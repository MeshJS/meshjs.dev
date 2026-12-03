import { source } from '@/lib/source';
import {
  DocsPage,
  DocsBody,
  DocsDescription,
  DocsTitle,
} from 'fumadocs-ui/page';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { getMDXComponents } from '@/mdx-components';
import { LLMCopyButton, ViewOptions } from '@/components/ai/page-actions';
import { sectionTitle } from '@/lib/sections';
import { getContentDate } from '@/lib/content-dates';

const BASE_URL = 'https://meshjs.dev';
const SITE_NAME = 'Mesh SDK';
const TWITTER_HANDLE = '@meshsdk';

/**
 * Short labels for the folder a page sits in, used to tell apart titles that
 * are too short or generic to stand alone in search results ("Errors",
 * "Getting Started"). Folders not listed fall back to their section name.
 */
const FOLDER_LABELS: Record<string, string> = {
  'apis/data': 'Cardano Data',
  'apis/txbuilder': 'TxBuilder',
  'apis/txbuilder/cookbook': 'TxBuilder Cookbook',
  'apis/txbuilder/migration': 'TxBuilder Migration',
  'apis/txparser': 'TxParser',
  'apis/utilities': 'Utilities',
  'apis/wallets': 'Wallets',
  'apis/wallets/bitcoin': 'Bitcoin Wallets',
  'apis/x402': 'x402',
  'midnight/midnight-setup': 'Midnight Setup',
  'midnight/midnight-contracts-wizard': 'Midnight Contracts Wizard',
  'resources/cardano-course': 'Cardano Course',
  'resources/challenges': 'Developer Challenges',
  'resources/solutions': 'Mesh Solutions',
  about: 'Mesh',
  ai: 'AI',
  react: 'React',
  svelte: 'Svelte',
};

const SHORT_TITLE = 20;

const words = (text: string) =>
  text.toLowerCase().split(/[^a-z0-9.]+/).filter(Boolean).map((w) => w.replace(/s$/, ''));

/**
 * The <title> for a page. Sidebar and heading keep the frontmatter title; only
 * the document title gains context, so that no two pages share a title and
 * short ones say what they belong to: "Errors – TxBuilder".
 */
function documentTitle(title: string, slugs: string[], isIndex: boolean): string {
  const isLegacy = slugs[0] === 'apis' && slugs[1] === 'txbuilder' && slugs[2] === 'legacy';
  if (isLegacy && slugs.length > 3 && !/legacy|deprecated/i.test(title)) {
    return `${title} (legacy)`;
  }

  // An index page's own slug is its folder, so its context is the parent.
  // Section landing pages already name their section ("Cardano Data Types"),
  // so they only gain context when the title is a single generic word.
  const folder = slugs.slice(0, -1).join('/');
  if (!folder || title.length >= SHORT_TITLE) return title;
  if (isIndex && words(title).length > 1) return title;

  const label = FOLDER_LABELS[folder] ?? sectionTitle(folder.split('/').pop()!);
  // "Swap Contract" needs no "– Smart Contracts".
  const titleWords = new Set(words(title));
  if (words(label).some((w) => titleWords.has(w))) return title;
  return `${title} – ${label}`;
}

function generateBreadcrumbSchema(url: string, title: string) {
  const segments = url.split('/').filter(Boolean);
  let path = '';

  const trail = [{ name: 'Home', item: BASE_URL }];
  segments.forEach((segment, i) => {
    path += `/${segment}`;
    trail.push({
      name: i === segments.length - 1 ? title : sectionTitle(segment),
      item: `${BASE_URL}${path}`,
    });
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

function ogImagePath(slugs: string[]) {
  return ['/docs-og', ...slugs, 'image.png'].join('/');
}

function generateArticleSchema(
  title: string,
  description: string,
  url: string,
  slugs: string[],
  dateModified: Date,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: title,
    description: description,
    url: `https://meshjs.dev${url}`,
    image: `${BASE_URL}${ogImagePath(slugs)}`,
    dateModified: dateModified.toISOString(),
    author: {
      '@type': 'Organization',
      name: 'MeshJS',
      url: 'https://meshjs.dev',
    },
    // The full Organization node lives in the root layout's JSON-LD graph.
    publisher: { '@id': `${BASE_URL}/#organization` },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://meshjs.dev${url}`,
    },
    inLanguage: 'en-US',
    isAccessibleForFree: true,
  };
}

export default async function Page(props: {
  params: Promise<{ slug?: string[] }>;
}) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDXContent = page.data.body;
  const markdownUrl = `/llms.mdx${page.url}`;

  // Emitted for every documentation page. This was previously gated to
  // /guides, leaving the API, React, provider and resource pages — the
  // large majority of the site — with no article schema at all.
  const pageSchema = [
    generateArticleSchema(
      page.data.title,
      page.data.description || '',
      page.url,
      page.slugs,
      getContentDate(page.absolutePath),
    ),
    generateBreadcrumbSchema(page.url, page.data.title),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <DocsPage toc={page.data.toc} full={page.data.full}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription className="!mb-2">
          {page.data.description}
        </DocsDescription>
        <div className="flex flex-row gap-2 items-center border-b pb-6">
          <LLMCopyButton markdownUrl={markdownUrl} />
          <ViewOptions
            markdownUrl={markdownUrl}
            githubUrl={`https://github.com/MeshJS/meshjs.dev/blob/main/content/docs/${page.path}`}
          />
        </div>
        <DocsBody>
          <MDXContent
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
      </DocsPage>
    </>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const image = ogImagePath(page.slugs);
  const canonical = `${BASE_URL}${page.url}`;
  const title = documentTitle(page.data.title, page.slugs, /(^|\/)index\.mdx?$/.test(page.path));
  const description = page.data.description;

  // openGraph and twitter replace the root layout's objects wholesale rather
  // than merging into them, so every field is restated here.
  return {
    metadataBase: new URL(BASE_URL),
    title,
    description,
    alternates: {
      canonical,
      types: {
        // The same page as markdown, for agents (see rewrites in next.config).
        'text/markdown': `${canonical}.md`,
        'application/rss+xml': `${BASE_URL}/rss.xml`,
      },
    },
    openGraph: {
      type: 'article',
      url: canonical,
      siteName: SITE_NAME,
      locale: 'en_US',
      title,
      description,
      images: image,
    },
    twitter: {
      card: 'summary_large_image',
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title,
      description,
      images: image,
    },
  } satisfies Metadata;
}