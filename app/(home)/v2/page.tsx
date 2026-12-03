import type { Metadata } from 'next';
import Link from 'fumadocs-core/link';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import {
  ArrowRight,
  BookOpen,
  Blocks,
  Bot,
  Cable,
  FlaskConical,
  Gauge,
  Github,
  Info,
  ListChecks,
  Navigation,
  PenLine,
  Plane,
  Route,
  ShieldCheck,
  Terminal,
  Vote,
  type LucideIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { SiDiscord, SiX } from '@icons-pack/react-simple-icons';
import { cn } from '@/lib/cn';
import { buttonVariants } from '@/components/ui/button';
import { CodeSample } from '@/components/v2/CodeSample';
import {
  type Feature,
  V2_INSTALL,
  V2_OG_IMAGE,
  V2_RELEASED,
  V2_RELEASE_URL,
  V2_UPDATED,
  V2_URL,
  v2Closing,
  v2Comparisons,
  v2Features,
  v2Hero,
  v2Meta,
  v2PlainCards,
  v2PlainIntro,
  v2SetupSnippet,
  v2Stats,
  v2StatsNote,
  v2Upgrade,
} from '@/lib/v2-content';

export const metadata: Metadata = {
  title: v2Meta.title,
  description: v2Meta.description,
  alternates: {
    canonical: V2_URL,
    types: {
      'application/rss+xml': 'https://meshjs.dev/rss.xml',
      'text/markdown': `${V2_URL}.md`,
    },
  },
  openGraph: {
    type: 'article',
    url: V2_URL,
    siteName: 'Mesh SDK',
    locale: 'en_US',
    title: v2Meta.ogTitle,
    description: v2Meta.description,
    publishedTime: `${V2_RELEASED}T00:00:00Z`,
    modifiedTime: `${V2_UPDATED}T00:00:00Z`,
    images: [
      {
        url: V2_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Mesh 2.0: describe the transaction, Mesh builds it',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@meshsdk',
    creator: '@meshsdk',
    title: v2Meta.ogTitle,
    description: v2Meta.description,
    images: [V2_OG_IMAGE],
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  '@id': `${V2_URL}#article`,
  headline: v2Meta.ogTitle,
  description: v2Meta.description,
  url: V2_URL,
  image: V2_OG_IMAGE,
  datePublished: V2_RELEASED,
  dateModified: V2_UPDATED,
  inLanguage: 'en-US',
  isAccessibleForFree: true,
  author: { '@id': 'https://meshjs.dev/#organization' },
  publisher: { '@id': 'https://meshjs.dev/#organization' },
  mainEntityOfPage: { '@type': 'WebPage', '@id': V2_URL },
  about: {
    '@type': 'SoftwareSourceCode',
    '@id': 'https://meshjs.dev/#software',
    name: 'Mesh SDK',
    version: '2.0.0',
    codeRepository: 'https://github.com/MeshJS/mesh',
    programmingLanguage: 'TypeScript',
  },
};

const featureIcons: Record<Feature['icon'], LucideIcon> = {
  blocks: Blocks,
  shield: ShieldCheck,
  route: Route,
  flask: FlaskConical,
  vote: Vote,
  pen: PenLine,
};

const plainIcons: LucideIcon[] = [Navigation, Gauge, ListChecks, Plane];

const closingIcons: ComponentType<{ className?: string }>[] = [Bot, Cable, SiDiscord, SiX];

/** Renders `backticked` spans of the shared copy as inline code. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, i) =>
        i % 2 === 1 ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground">
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function SectionHeading({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <div className="text-center mb-12 lg:mb-16 max-w-3xl mx-auto">
      <h2 id={id} className="font-heading font-bold text-3xl lg:text-4xl mb-4 scroll-mt-24">
        {title}
      </h2>
      {lead && <p className="text-lg lg:text-xl text-muted-foreground">{lead}</p>}
    </div>
  );
}

// buttonVariants removes the focus outline, so a ring stands in for keyboard users.
const ctaClass =
  'rounded-xl px-8 py-3 text-base font-semibold flex items-center justify-center gap-2 w-full sm:w-auto focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background';

export default function V2Page() {
  return (
    <main className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="pt-16 pb-8 lg:pt-24 lg:pb-12" aria-labelledby="v2-title">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center mb-6 px-3 py-1 rounded-full border border-border text-sm font-medium">
              <span className="size-1.5 rounded-full mr-2 bg-green-500" aria-hidden="true" />
              <time dateTime={V2_RELEASED}>{v2Hero.eyebrow}</time>
              <span className="max-sm:hidden mx-2 text-muted-foreground" aria-hidden="true">·</span>
              <span className="max-sm:hidden font-mono text-xs">@meshsdk/core 2.0.0</span>
            </div>

            <h1 id="v2-title" className="font-heading font-extrabold text-6xl sm:text-7xl lg:text-8xl tracking-tight mb-6">
              {v2Hero.title}
            </h1>

            <p className="font-heading font-semibold text-2xl sm:text-3xl lg:text-4xl mb-6 leading-tight">
              {v2Hero.tagline}
            </p>

            <p className="text-lg sm:text-xl mb-8 max-w-2xl mx-auto leading-relaxed text-muted-foreground">
              <Rich text={v2Hero.lead} />
            </p>

            <div className="mb-8 max-w-md mx-auto text-left">
              <CodeSample
                code={V2_INSTALL}
                lang="bash"
                title="Install"
                icon={<Terminal className="size-3.5" aria-hidden="true" />}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/apis/txbuilder" className={cn(buttonVariants({ color: 'primary' }), ctaClass)}>
                Get started
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                href="/apis/txbuilder/migration"
                className={cn(buttonVariants({ color: 'secondary' }), ctaClass)}
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
                Upgrade guide
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ PLAIN ENGLISH ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="plain-english">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading id="plain-english" title="Why it’s a big deal, in plain English" lead={v2PlainIntro} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {v2PlainCards.map((card, i) => {
              const Icon = plainIcons[i];
              return (
                <div key={card.title} className="rounded-xl border bg-fd-card p-6 flex flex-col">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading font-bold text-lg mb-3">{card.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{card.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="features">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="features"
            title="What’s new for developers"
            lead="One builder for payments, minting, scripts, staking and governance, with the same parts for one-off builds, multi-step plans, offline builds and the emulator."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {v2Features.map((feature) => {
              const Icon = featureIcons[feature.icon];
              return (
                <article key={feature.name} className="rounded-xl border bg-fd-card p-6 flex flex-col">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading font-bold text-xl mb-3">{feature.name}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    <Rich text={feature.dev} />
                  </p>
                  <p className="text-sm leading-relaxed border-l-2 border-green-500/60 pl-3 mb-4">
                    <span className="font-semibold">In plain words: </span>
                    {feature.plain}
                  </p>
                  {feature.note && (
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex gap-2">
                      <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <Rich text={feature.note.text} />{' '}
                        <Link href={feature.note.href} className="underline underline-offset-2 hover:text-foreground">
                          {feature.note.linkText}
                        </Link>
                      </span>
                    </p>
                  )}
                  <Link
                    href={feature.href}
                    className="mt-auto pt-2 inline-flex items-center gap-1 text-sm font-medium hover:underline underline-offset-4 w-fit"
                  >
                    {feature.linkText}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ BEFORE / AFTER ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="before-after">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            id="before-after"
            title="Before and after"
            lead="The same jobs in Mesh 1.x with MeshTxBuilder and in Mesh 2.0 with TxBuilder. Every snippet type-checks against the released packages."
          />

          <details className="group mb-6 rounded-xl border bg-fd-card">
            <summary className="cursor-pointer select-none px-5 py-3 text-sm font-medium flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring">
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
              Shared setup for both versions
              <span className="basis-full sm:basis-auto text-muted-foreground font-normal">
                (<code className="font-mono">words</code>, <code className="font-mono">recipient</code>,{' '}
                <code className="font-mono">script</code> and <code className="font-mono">assetUtxo</code> come from
                your app)
              </span>
            </summary>
            <div className="px-5 pb-5">
              <CodeSample code={v2SetupSnippet} title="setup.ts" />
            </div>
          </details>

          <Tabs items={v2Comparisons.map((c) => c.label)} className="my-0 rounded-xl">
            {v2Comparisons.map((c) => (
              <Tab key={c.id} value={c.label} className="p-3 sm:p-6">
                <p className="text-muted-foreground mb-5">{c.summary}</p>
                <div className="grid lg:grid-cols-2 gap-4">
                  <div className="min-w-0">
                    <CodeSample code={c.before} title="Before: Mesh 1.x, MeshTxBuilder" />
                  </div>
                  <div className="min-w-0">
                    <CodeSample code={c.after} title="After: Mesh 2.0, TxBuilder" />
                  </div>
                </div>
              </Tab>
            ))}
          </Tabs>
        </div>
      </section>

      {/* ═══════════════ NUMBERS ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="numbers">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading id="numbers" title="By the numbers" />
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px rounded-xl border bg-border overflow-hidden">
            {v2Stats.map((stat) => (
              <div key={stat.label} className="bg-fd-card p-6 lg:p-8 text-center flex flex-col justify-start gap-2">
                <dt className="order-2 text-sm text-muted-foreground">{stat.label}</dt>
                <dd className="order-1 font-heading font-extrabold text-3xl lg:text-5xl tracking-tight">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-center text-sm text-muted-foreground">{v2StatsNote}</p>
        </div>
      </section>

      {/* ═══════════════ UPGRADE ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="upgrade">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-10 lg:gap-16">
            <div className="lg:col-span-2">
              <h2 id="upgrade" className="font-heading font-bold text-3xl lg:text-4xl mb-6 scroll-mt-24">
                Upgrading from 1.x
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                <Rich text={v2Upgrade.lead} />
              </p>
              <p className="text-lg font-medium border-l-2 border-green-500/60 pl-4 mb-8">{v2Upgrade.analogy}</p>
              <Link
                href="/apis/txbuilder/migration"
                className={cn(buttonVariants({ color: 'primary' }), ctaClass)}
              >
                Read the migration guide
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-heading font-bold text-xl mb-4">What changed</h3>
              <ul className="space-y-3 mb-8">
                {v2Upgrade.changes.map((change) => (
                  <li key={change} className="flex gap-3 text-muted-foreground leading-relaxed">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-foreground/60" aria-hidden="true" />
                    <span>
                      <Rich text={change} />
                    </span>
                  </li>
                ))}
              </ul>

              <div className="rounded-xl border bg-fd-card p-5 mb-8 flex gap-3 text-sm leading-relaxed">
                <Info className="w-5 h-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <p className="text-muted-foreground">
                  <Rich text={v2Upgrade.plansNote.text} />{' '}
                  <Link href={v2Upgrade.plansNote.href} className="underline underline-offset-2 text-foreground">
                    {v2Upgrade.plansNote.linkText}
                  </Link>
                </p>
              </div>

              <h3 className="font-heading font-bold text-xl mb-4">Migration notes by topic</h3>
              <ul className="flex flex-wrap gap-2">
                {v2Upgrade.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center rounded-full border px-3 py-1.5 text-sm hover:bg-muted transition-colors"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CLOSING CTA ═══════════════ */}
      <section className="py-12 lg:py-16" aria-labelledby="closing">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border bg-fd-card px-4 py-10 sm:px-6 lg:px-12 lg:py-16">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 id="closing" className="font-heading font-bold text-3xl lg:text-4xl mb-4">
                {v2Closing.title}
              </h2>
              <p className="text-lg text-muted-foreground mb-8">{v2Closing.lead}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  href={v2Closing.primary.href}
                  className={cn(buttonVariants({ color: 'primary' }), ctaClass)}
                >
                  {v2Closing.primary.text}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
                <Link href={V2_RELEASE_URL} className={cn(buttonVariants({ color: 'secondary' }), ctaClass)}>
                  <Github className="w-5 h-5" aria-hidden="true" />
                  {v2Closing.secondary.text}
                </Link>
              </div>
            </div>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {v2Closing.more.map((item, i) => {
                const Icon = closingIcons[i];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="h-full flex gap-3 rounded-xl border bg-background p-4 hover:border-foreground/20 transition-colors"
                    >
                      <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        <span className="block font-semibold">{item.text}</span>
                        <span className="block text-sm text-muted-foreground">{item.desc}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
