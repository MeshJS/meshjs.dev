import { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { getContentDate } from '@/lib/content-dates';
import { V2_UPDATED, V2_URL } from '@/lib/v2-content';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://meshjs.dev';

  // Get all documentation pages from the source with granular priorities
  const docPages = source.getPages().map((page) => {
    // Determine priority based on URL structure
    let priority = 0.7; // Default for docs
    let changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never' = 'weekly';

    if (page.url.startsWith('/guides')) {
      priority = 0.9; // High priority for guides
      changeFrequency = 'weekly';
    } else if (page.url.startsWith('/apis')) {
      priority = 0.85; // High priority for API docs
      changeFrequency = 'weekly';
    } else if (page.url.startsWith('/react')) {
      priority = 0.85; // High priority for React components
      changeFrequency = 'weekly';
    } else if (page.url.startsWith('/providers')) {
      priority = 0.8; // Good priority for providers
      changeFrequency = 'monthly';
    } else if (page.url.startsWith('/resources')) {
      priority = 0.75; // Medium-high for resources
      changeFrequency = 'monthly';
    }

    // Get actual file modification date
    const lastModified = getContentDate(page.absolutePath);

    return {
      url: `${baseUrl}${page.url}`,
      lastModified,
      changeFrequency,
      priority,
    };
  });

  // Static pages with high priority. Each is dated by the file it renders,
  // never by build time: a lastmod that moves on every deploy means nothing.
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: getContentDate('app/(home)/page.mdx'),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      // Not a docs file: dated by hand in lib/v2-content.ts, which holds its copy.
      url: V2_URL,
      lastModified: new Date(`${V2_UPDATED}T00:00:00Z`),
      changeFrequency: 'monthly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/guides`,
      lastModified: getContentDate('content/docs/guides/index.mdx'),
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/apis`,
      lastModified: getContentDate('content/docs/apis/index.mdx'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/react`,
      lastModified: getContentDate('content/docs/react/index.mdx'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/providers`,
      lastModified: getContentDate('content/docs/providers/index.mdx'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/resources`,
      lastModified: getContentDate('content/docs/resources/index.mdx'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: getContentDate('content/docs/about/index.mdx'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  // Deduplicate URLs - static pages take precedence
  const staticUrls = new Set(staticPages.map((page) => page.url));
  const uniqueDocPages = docPages.filter((page) => !staticUrls.has(page.url));

  return [...staticPages, ...uniqueDocPages];
}

// Generate a dynamic sitemap with automatic last modified dates
export const revalidate = 3600; // Revalidate every hour
