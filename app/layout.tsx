import '@/app/global.css';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Provider } from './provider';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'dark light',
};

const inter = Inter({
  subsets: ['latin'],
});

// Export the metadata object
export const metadata: Metadata = {
  metadataBase: new URL('https://meshjs.dev'),
  title: {
    default: 'MeshJS - Cardano TypeScript SDK for dApp Development',
    template: '%s | Mesh SDK',
  },
  description: 'MeshJS is the leading Cardano TypeScript SDK. Build dApps with transaction builder, React components, NFT minting, and smart contracts.',
  keywords: [
    'Cardano',
    'TypeScript SDK',
    'Web3',
    'blockchain development',
    'Cardano SDK',
    'dApp development',
    'smart contracts',
    'Cardano API',
    'blockchain tools',
    'UTXO',
    'Cardano wallet',
    'NFT',
    'Plutus',
    'Aiken',
    'React hooks',
    'Web3 development',
    'Cardano TypeScript',
    'mesh sdk',
    'cardano javascript',
    'cardano dapp',
    'cardano smart contracts',
    'blockchain sdk',
    'web3 sdk',
    'cardano development',
    'cardano tools',
    'cardano library',
    'cardano npm',
    'cardano react',
    'decentralized applications',
    'cardano transaction builder',
    'mint nft cardano',
    'cardano staking delegation',
    'cardano multisig',
    'CIP-30',
    'CIP-25',
    'CIP-68',
    'cardano wallet connect',
    'aiken off-chain',
    'lucid alternative',
    'blockfrost',
    'demeter',
    'koios',
    'cardano native tokens',
    'ada wallet integration',
    'cardano off-chain code',
    'cardano governance',
    'cardano javascript sdk',
    'cardano typescript sdk',
    'cardano nft minting',
    'cardano dapp development',
    'build on cardano',
  ],
  authors: [{ name: 'MeshJS', url: 'https://meshjs.dev' }],
  creator: 'MeshJS',
  publisher: 'MeshJS Pte. Ltd.',
  applicationName: 'Mesh',
  generator: 'Next.js',
  referrer: 'origin-when-cross-origin',
  category: 'technology',
  classification: 'Blockchain Development Tools',
  // No canonical here: it would be inherited by every route that does not
  // set its own, including the 404 page. The home route sets it in
  // app/(home)/layout.tsx and each docs page in its generateMetadata.
  alternates: {
    types: {
      'application/rss+xml': 'https://meshjs.dev/rss.xml',
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://meshjs.dev',
    siteName: 'Mesh SDK',
    title: 'MeshJS - Cardano TypeScript SDK for dApp Development',
    description: 'MeshJS is the leading Cardano TypeScript SDK. Build dApps with transaction builder, React components, NFT minting, and smart contracts.',
    images: [
      {
        url: 'https://meshjs.dev/logo-mesh/mesh.png',
        width: 1000,
        height: 500,
        alt: 'Mesh SDK - Build Cardano dApps faster',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@meshsdk',
    creator: '@meshsdk',
    title: 'MeshJS - Cardano TypeScript SDK for dApp Development',
    description: 'MeshJS is the leading Cardano TypeScript SDK. Build dApps with transaction builder, React components, NFT minting, and smart contracts.',
    images: ['https://meshjs.dev/logo-mesh/mesh.png'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: 'favicon/favicon-16x16.png',
    apple: 'favicon/apple-touch-icon.png',
    other: [
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        url: 'favicon/apple-touch-icon.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        url: 'favicon/favicon-32x32.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        url: 'favicon/favicon-16x16.png',
      },
      {
        rel: 'mask-icon',
        url: 'favicon/safari-pinned-tab.svg',
        color: '#5bbad5',
      },
    ],
  },
  manifest: '/site.webmanifest',
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
      noimageindex: false,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
    yandex: process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION || '',
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || '', // Bing
    },
  },
  other: {
    'msapplication-TileColor': '#5bbad5',
    'theme-color': '#ffffff',
  },
};

// JSON-LD Structured Data for SEO
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://meshjs.dev/#organization',
      name: 'MeshJS',
      url: 'https://meshjs.dev',
      logo: {
        '@type': 'ImageObject',
        url: 'https://meshjs.dev/logo-mesh/mesh.png',
        width: 1000,
        height: 500,
      },
      sameAs: [
        'https://twitter.com/meshsdk',
        'https://github.com/MeshJS/mesh',
        'https://www.npmjs.com/package/@meshsdk/core',
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Developer Support',
        url: 'https://meshjs.dev',
      },
      description: 'Open-source TypeScript SDK for building Cardano dApps with transaction builders, wallet connectors, and smart contract tools',
      foundingDate: '2022',
      keywords: 'Cardano SDK, TypeScript, Web3, Blockchain Development, dApp, NFT minting, CIP-30, Aiken',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://meshjs.dev/#website',
      url: 'https://meshjs.dev',
      name: 'Mesh - Cardano TypeScript SDK',
      description: 'Open-source TypeScript SDK for building Cardano dApps, transactions, and smart contract interactions',
      publisher: {
        '@id': 'https://meshjs.dev/#organization',
      },
      inLanguage: 'en-US',
      // No SearchAction: search is a client-side dialog, there is no
      // /search?q= URL for a sitelinks search box to send queries to.
    },
    {
      '@type': 'SoftwareSourceCode',
      '@id': 'https://meshjs.dev/#software',
      name: 'Mesh SDK',
      url: 'https://meshjs.dev',
      codeRepository: 'https://github.com/MeshJS/mesh',
      programmingLanguage: 'TypeScript',
      runtimePlatform: ['Node.js', 'Web browser'],
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      author: { '@id': 'https://meshjs.dev/#organization' },
      publisher: { '@id': 'https://meshjs.dev/#organization' },
      downloadUrl: 'https://www.npmjs.com/package/@meshsdk/core',
      description: 'TypeScript SDK for Cardano dApp development with React wallet components, transaction builders, NFT minting, and smart contract tools',
    },
  ],
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {/* DNS Prefetch for external resources */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body className="flex flex-col min-h-screen">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}