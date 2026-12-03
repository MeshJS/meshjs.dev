import { createMDX } from 'fumadocs-mdx/next';
import bundleAnalyzer from '@next/bundle-analyzer';

const withMDX = createMDX();

const ACCEPTS_MARKDOWN = { type: 'header', key: 'accept', value: '.*text/markdown.*' };
const NOT_A_PAGE = '(?!api/|_next/|llms|mcp(?:/|$)|docs-og/|rss\\.xml|sitemap\\.xml|robots\\.txt|favicon/|\\.well-known/)';
// Markdown copies of pages: useful to agents, but duplicate content to a
// search engine, which should index the HTML page they were made from.
const NOINDEX = [{ key: 'X-Robots-Tag', value: 'noindex, follow' }];
// Page URLs answer with HTML or markdown depending on Accept (see rewrites),
// so shared caches must key on it.
const VARY_ACCEPT = [{ key: 'Vary', value: 'Accept' }];
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  
  // Explicitly set the build output directory to ensure .next is created here
  distDir: '.next',

  // Security and SEO headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Security Headers for SEO Trust Signals
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          // SEO and Performance Headers
          {
            key: 'X-Robots-Tag',
            value: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
          },
          // Agent discovery (RFC 8288): point to the machine-readable indexes
          {
            key: 'Link',
            value: '</llms.txt>; rel="describedby"; type="text/plain", </llms-full.txt>; rel="describedby"; type="text/plain"'
          },
        ],
      },
      // Allow AI crawlers and search engines to access all content
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow'
          },
        ],
      },
      // Rules below override the X-Robots-Tag above: when several rules set
      // the same header, Next sends the value from the last one that matches.
      { source: '/:path(.*)\\.md', headers: NOINDEX },
      { source: '/llms.mdx', headers: NOINDEX },
      { source: '/llms.mdx/:path*', headers: NOINDEX },
      { source: '/', has: [ACCEPTS_MARKDOWN], headers: NOINDEX },
      { source: `/:path(${NOT_A_PAGE}.+)`, has: [ACCEPTS_MARKDOWN], headers: NOINDEX },
      { source: '/', headers: VARY_ACCEPT },
      { source: `/:path(${NOT_A_PAGE}.+)`, headers: VARY_ACCEPT },
      // Cache static assets for 1 year (immutable). Not /docs-og/: those
      // cards are drawn from page titles, which change between deploys.
      {
        source: '/:path((?!docs-og/).*)\\.:ext(ico|png|jpg|jpeg|gif|svg|webp|avif|woff|woff2|mp4|webm)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          },
        ],
      },
    ];
  },

  // Optimize images for better SEO
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Enable compression for better performance (SEO factor)
  compress: true,

  // Power by header (optional - you can disable for security)
  poweredByHeader: false,

  // Trailing slash preference for consistency
  trailingSlash: false,

  async rewrites() {
    return {
      // Agents that send `Accept: text/markdown` get the markdown version of
      // the page at its own URL; browsers never send it and keep the HTML.
      // beforeFiles, because the HTML page would otherwise match first.
      // Routes that are not pages (api, assets, the llms files) are left alone.
      beforeFiles: [
        {
          source: '/',
          has: [ACCEPTS_MARKDOWN],
          destination: '/llms.mdx',
        },
        {
          source: `/:path(${NOT_A_PAGE}.+)`,
          has: [ACCEPTS_MARKDOWN],
          destination: '/llms.mdx/:path',
        },
      ],
      // Serve any docs page as plain markdown by appending .md to its URL,
      // which is the address AI tooling and the in-page copy button both expect.
      afterFiles: [
        {
          source: '/:path(.*)\\.md',
          destination: '/llms.mdx/:path',
        },
      ],
    };
  },

  // Redirect root favicon requests to the correct location
  async redirects() {
    return [
      {
        source: '/favicon.ico',
        destination: '/favicon/favicon.ico',
        permanent: true,
      },
    ];
  },
};

export default withBundleAnalyzer(withMDX(config));
