/**
 * Copy for the Mesh 2.0 announcement, in one place. The HTML page at /v2
 * (app/(home)/v2/page.tsx), its markdown twin at /v2.md (served by
 * app/llms.mdx/[[...slug]]/route.ts) and its social card all read from here,
 * so the facts cannot drift apart.
 *
 * Every claim was checked against the v2.0.0 tag of MeshJS/mesh and its
 * release notes. Text wrapped in backticks is rendered as inline code.
 * Snippets compiled against @meshsdk/core@2.0.0 (and the 1.x ones against
 * 1.9.0); change them only after type-checking again.
 */

// Same value as BASE_URL in lib/get-llm-text.ts, kept local so the page does
// not pull the markdown pipeline into its bundle.
const BASE_URL = 'https://meshjs.dev';

export const V2_PATH = '/v2';
export const V2_URL = `${BASE_URL}${V2_PATH}`;
export const V2_MARKDOWN_URL = `${BASE_URL}${V2_PATH}.md`;
export const V2_OG_IMAGE = `${BASE_URL}/docs-og/v2/image.png`;
export const V2_RELEASED = '2026-12-02';
/** Bump when the copy below changes; it feeds the sitemap and JSON-LD. */
export const V2_UPDATED = '2026-12-03';
export const V2_RELEASE_URL = 'https://github.com/MeshJS/mesh/releases/tag/v2.0.0';
export const V2_INSTALL = 'npm install @meshsdk/core@2';

export const v2Meta = {
  /** The root layout appends " | Mesh SDK". */
  title: 'Mesh 2.0: Describe a transaction, Mesh builds it',
  description:
    'Mesh SDK 2.0 for Cardano makes TxBuilder the standard: typed parts, 59 typed error codes, transaction plans that resume after a crash, and a local test ledger.',
  ogTitle: 'Mesh 2.0: Describe the transaction, Mesh builds it',
};

export const v2Hero = {
  eyebrow: 'Released December 2, 2026',
  title: 'Mesh 2.0',
  tagline: 'Describe the transaction. Mesh builds it.',
  lead:
    'Mesh is the open-source TypeScript SDK for building apps on Cardano. Version 2.0 makes `TxBuilder` the standard way to build transactions: you list what should happen, and Mesh picks the coins, sets the fee and change, adds collateral and checks your scripts before anyone signs.',
};

export type PlainCard = { title: string; body: string };

export const v2PlainIntro =
  'Mesh is a toolkit that app builders use to move money and digital assets on the Cardano blockchain. Version 2.0 changes how those transfers are put together. Here is what that means, without the jargon.';

export const v2PlainCards: PlainCard[] = [
  {
    title: 'Name the destination, not every turn',
    body:
      'Before, a developer gave Mesh turn-by-turn directions for every transfer. Now they say where to go ("send 5 ada to this person", "create this token") and Mesh works out the route: which coins to use, the fee and the change. Ada is Cardano\'s currency.',
  },
  {
    title: 'A clear warning before anything is sent',
    body:
      'Instead of a "something went wrong" light, Mesh says exactly what is wrong, such as "you need 2.3 more ada", and whether pressing the button again is safe. It says so before anything is sent.',
  },
  {
    title: 'A checklist that survives a power cut',
    body:
      'Some jobs take several transfers in a row. Mesh writes each step down as it goes, so if the server crashes the job picks up where it stopped, and trying again never pays twice.',
  },
  {
    title: 'A flight simulator for money',
    body:
      'Developers can rehearse everything on a practice blockchain on their own computer: fast-forward time, crash safely, and only then go live with real funds.',
  },
];

export type Feature = {
  /** lucide-react icon name, resolved by the page. */
  icon: 'blocks' | 'shield' | 'route' | 'flask' | 'vote' | 'pen';
  name: string;
  dev: string;
  plain: string;
  href: string;
  linkText: string;
  note?: { text: string; href: string; linkText: string };
};

export const v2Features: Feature[] = [
  {
    icon: 'blocks',
    name: 'TxBuilder: build from typed parts',
    dev:
      'Pass parts such as `output()`, `mint.native()` and `spend.plutus()` with a payer to `build()`. Mesh resolves inputs, selects coins, sets the fee and change, adds collateral and evaluates Plutus scripts locally by default (Scalus, pure JavaScript). Amounts are `bigint`, so `5` where `5n` belongs is a compile error.',
    plain: 'You write down what you want; Mesh fills in the forms correctly.',
    href: '/apis/txbuilder/basics',
    linkText: 'TxBuilder basics',
  },
  {
    icon: 'shield',
    name: 'Typed errors you can act on',
    dev:
      'Every failure is a `TxError` with one of 59 codes, such as `INSUFFICIENT_FUNDS` or `EVALUATION_FAILED`. `TxError.is(err, "CODE")` narrows `details` to that code, and `retryable` says when repeating the call is safe.',
    plain: 'Not a warning light, but a dashboard that says "low on fuel: you need 2.3 more ada".',
    href: '/apis/txbuilder/errors',
    linkText: 'Error reference',
  },
  {
    icon: 'route',
    name: 'Plans that resume and never double-pay',
    dev:
      '`plan()` builds several linked transactions once and never rebuilds them, so retries always send the same bytes. With a `store`, `resume(id)` continues a plan from any process after a restart, and `replan()` handles expired or rolled-back steps.',
    plain: 'Like recorded delivery: if the van breaks down, the parcel is not sent twice.',
    href: '/apis/txbuilder/plans',
    linkText: 'Transaction plans',
    note: {
      text: 'Plans need a provider that returns block heights. With `BlockfrostProvider`, use the `BlockfrostWithHeights` subclass from the docs for now.',
      href: '/apis/txbuilder/networks#use-blockfrost-for-plans',
      linkText: 'Blockfrost for plans',
    },
  },
  {
    icon: 'flask',
    name: 'A local Cardano ledger for tests',
    dev:
      'The new `@meshsdk/tx-emulator` is a provider, submitter and evaluator in one, with a controllable clock, `fork()`, `simulate()` and governance state. Test full flows, time locks and plans with no testnet, no faucet and no waiting.',
    plain: 'Practise every manoeuvre, fast-forward time and crash safely before you fly for real.',
    href: '/apis/txbuilder/testing',
    linkText: 'Testing with the emulator',
  },
  {
    icon: 'vote',
    name: 'Conway governance as first-class parts',
    dev:
      '`certificate.*`, `vote()` and `proposal.*` cover DRep and committee certificates, delegations, votes and every proposal type. For parameter-change and treasury-withdrawal proposals, the builder looks up the constitutional guardrail script for you.',
    plain: 'Voting on how Cardano is run becomes as easy to build as sending a payment.',
    href: '/apis/txbuilder/governance',
    linkText: 'Governance',
  },
  {
    icon: 'pen',
    name: 'Offline and multi-party signing',
    dev:
      'Build without network reads, import a transaction with `fromCbor()`, list exactly whose signatures are needed with `requiredSigners()` and merge witnesses. `submit()` refuses an under-signed transaction with `MISSING_SIGNATURES`.',
    plain: 'A cheque that needs three signatures: Mesh says whose are missing and will not cash it until all are there.',
    href: '/apis/txbuilder/offline',
    linkText: 'Offline signing',
  },
];

export type Comparison = {
  id: string;
  label: string;
  before: string;
  after: string;
  /** What the 2.0 version takes off the developer's hands. */
  summary: string;
};

export const v2SetupSnippet = `import { BlockfrostProvider, MeshWallet } from "@meshsdk/core";

const provider = new BlockfrostProvider(
  "https://<YOUR_DEMETER_API_KEY>.cardano-preprod.blockfrost-m1.dmtr.host/api/v0",
);
const wallet = new MeshWallet({
  networkId: 0,
  fetcher: provider,
  submitter: provider,
  key: { type: "mnemonic", words },
});
await wallet.init();`;

export const v2Comparisons: Comparison[] = [
  {
    id: 'send',
    label: 'Send ada',
    summary: 'No input list, change address or call order to get right. The payer signs, and you can wait for the block.',
    before: `import { MeshTxBuilder } from "@meshsdk/core";

const utxos = await wallet.getUtxos();
const changeAddress = await wallet.getChangeAddress();
const txBuilder = new MeshTxBuilder({ fetcher: provider });

const unsignedTx = await txBuilder
  .txOut(recipient, [{ unit: "lovelace", quantity: "5000000" }])
  .changeAddress(changeAddress)
  .selectUtxosFrom(utxos)
  .complete();
const signedTx = await wallet.signTx(unsignedTx);
const txHash = await wallet.submitTx(signedTx);`,
    after: `import { output, TxBuilder } from "@meshsdk/core";

const builder = new TxBuilder({ network: "preprod", provider });

const built = await builder.build(
  output({ address: recipient, value: { lovelace: 5_000_000n } }), // 5 ada
  { payer: wallet },
);
await built.sign(); // the payer signs
await built.submit(); // sent through the provider
await built.awaitInclusion(); // found in a block
console.log(built.txHash);`,
  },
  {
    id: 'mint',
    label: 'Mint an NFT',
    summary: 'Minting and CIP-25 metadata are two parts in a list; inputs, change and fee are worked out for you.',
    before: `import { ForgeScript, MeshTxBuilder, resolveScriptHash, stringToHex } from "@meshsdk/core";

const utxos = await wallet.getUtxos();
const changeAddress = await wallet.getChangeAddress();
const txBuilder = new MeshTxBuilder({ fetcher: provider });

const forgingScript = ForgeScript.withOneSignature(changeAddress);
const policyId = resolveScriptHash(forgingScript);
const tokenNameHex = stringToHex("MeshToken");
const nft = { [policyId]: { MeshToken: { name: "Mesh Token", image: "ipfs://..." } } };

const unsignedTx = await txBuilder
  .mint("1", policyId, tokenNameHex)
  .mintingScript(forgingScript)
  .metadataValue(721, nft)
  .changeAddress(changeAddress)
  .selectUtxosFrom(utxos)
  .complete();
const signedTx = await wallet.signTx(unsignedTx);
const txHash = await wallet.submitTx(signedTx);`,
    after: `import { ForgeScript, metadata, mint, resolveScriptHash, stringToHex, TxBuilder } from "@meshsdk/core";

const builder = new TxBuilder({ network: "preprod", provider });
const changeAddress = await wallet.getChangeAddress();

const forgingScript = ForgeScript.withOneSignature(changeAddress);
const policyId = resolveScriptHash(forgingScript);
const tokenNameHex = stringToHex("MeshToken");
const nft = { [policyId]: { MeshToken: { name: "Mesh Token", image: "ipfs://..." } } };

const built = await builder.build(
  [
    mint.native({ script: forgingScript, assets: { [tokenNameHex]: 1n } }),
    metadata({ metadataLabel: 721n, value: nft }),
  ],
  { payer: wallet },
);
await built.sign();
await built.submit();`,
  },
  {
    id: 'script',
    label: 'Spend from a script',
    summary: 'Collateral, execution units and the datum are handled, and the script runs locally before signing.',
    before: `import { mConStr0, MeshTxBuilder } from "@meshsdk/core";

const utxos = await wallet.getUtxos();
const changeAddress = await wallet.getChangeAddress();
const collateral = (await wallet.getCollateral())[0]!;
const txBuilder = new MeshTxBuilder({ fetcher: provider, evaluator: provider });

const unsignedTx = await txBuilder
  .spendingPlutusScript(script.version)
  .txIn(assetUtxo.input.txHash, assetUtxo.input.outputIndex, assetUtxo.output.amount, assetUtxo.output.address)
  .txInInlineDatumPresent()
  .txInRedeemerValue(mConStr0([]))
  .txInScript(script.code)
  .txInCollateral(collateral.input.txHash, collateral.input.outputIndex, collateral.output.amount, collateral.output.address)
  .changeAddress(changeAddress)
  .selectUtxosFrom(utxos)
  .complete();
const signedTx = await wallet.signTx(unsignedTx);
const txHash = await wallet.submitTx(signedTx);`,
    after: `import { mConStr0, spend, TxBuilder } from "@meshsdk/core";

const builder = new TxBuilder({ network: "preprod", provider });

const built = await builder.build(
  spend.plutus({
    utxo: assetUtxo,
    script, // { code, version }
    redeemer: { data: mConStr0([]) },
    label: "unlock", // named in any error
  }),
  { payer: wallet },
);
await built.sign();
await built.submit();`,
  },
  {
    id: 'errors',
    label: 'Handle errors',
    summary: 'Branch on typed codes instead of message text; a mistyped code is a compile error.',
    before: `try {
  const unsignedTx = await txBuilder
    .txOut(recipient, [{ unit: "lovelace", quantity: "5000000" }])
    .changeAddress(await wallet.getChangeAddress())
    .selectUtxosFrom(await wallet.getUtxos())
    .complete();
  await wallet.submitTx(await wallet.signTx(unsignedTx));
} catch (error) {
  // untyped errors, matched on message text
  if (error instanceof Error && error.message.startsWith("Evaluate redeemers failed")) {
    console.log(error.message);
  } else throw error;
}`,
    after: `import { output, TxBuilder, TxError } from "@meshsdk/core";

const builder = new TxBuilder({ network: "preprod", provider });

try {
  const built = await builder.build(
    output({ address: recipient, value: { lovelace: 5_000_000n } }),
    { payer: wallet },
  );
  await built.sign();
  await built.submit();
} catch (error) {
  if (TxError.is(error, "INSUFFICIENT_FUNDS")) {
    console.log(error.details.unit, error.details.missing); // typed by the code
  } else if (TxError.is(error, "EVALUATION_FAILED")) {
    console.log(error.label, error.details.failures); // which script part failed
  } else if (TxError.is(error) && error.retryable) {
    // SUBMIT_FAILED / CONFIRM_TIMEOUT: repeat the same call, never rebuild
  } else throw error;
}`,
  },
];

export type Stat = { value: string; label: string };

export const v2Stats: Stat[] = [
  { value: '498', label: 'commits between the 1.9.0 and 2.0.0 releases' },
  { value: '101 → 274', label: 'test files' },
  { value: '59', label: 'typed error codes' },
  { value: '35,175', label: 'npm downloads of @meshsdk/core, Nov 3 to Dec 2, 2026' },
];

export const v2StatsNote = 'Measured from the MeshJS/mesh repository at tags 1.9.0 and v2.0.0, and from the npm registry on December 3, 2026.';

export const v2Upgrade = {
  lead:
    'Your existing `MeshTxBuilder` code keeps compiling and running. In 2.0 it is deprecated and builds through the new `TxBuilder` engine, so you can move one transaction flow at a time. Review the migration notes first, because some behaviour changed.',
  analogy: 'The engine was replaced, but the steering wheel and pedals are where you left them.',
  changes: [
    '`@meshsdk/core-csl` (the CSL/WASM serializer path) is removed. `CardanoSDKSerializer` from `@meshsdk/core-cst` is the only serializer.',
    '`MeshTxBuilder` output can differ: serialized CBOR may change, and builds that used to produce ledger-invalid transactions now throw typed errors such as `OUTPUT_BELOW_MIN_COIN`, `FEE_TOO_LOW` and `NETWORK_MISMATCH`. Match on `code`, not message text.',
    'Custom serializers and selectors are rejected with `INVALID_OPTION`; move custom selection to the `coinSelection` option. `txEvaluationMultiplier` now does nothing, and members such as `selectUtxos` and `evaluateRedeemers` are removed.',
    '`registerStakeCertificate` and `deregisterStakeCertificate` now emit Conway certificates that carry a deposit and need the stake credential\'s witness. `certificate.legacyStakeRegistration` and `legacyStakeDeregistration` still give the old ones.',
    '`@meshsdk/contract` contracts take `builder: TxBuilder` (the `mesh` option is a deprecated fallback), and `ScalusEmulator` is created with `await ScalusEmulator.create(utxos, cardanoInfo)`.',
  ],
  links: [
    { text: 'Migration guide', href: '/apis/txbuilder/migration' },
    { text: 'Basics', href: '/apis/txbuilder/migration/basics' },
    { text: 'Minting', href: '/apis/txbuilder/migration/minting' },
    { text: 'Smart contracts', href: '/apis/txbuilder/migration/smart-contracts' },
    { text: 'Staking', href: '/apis/txbuilder/migration/staking' },
    { text: 'Governance', href: '/apis/txbuilder/migration/governance' },
    { text: 'Errors', href: '/apis/txbuilder/migration/errors' },
    { text: 'MeshTxBuilder reference', href: '/apis/txbuilder/legacy' },
    { text: 'Migration skill for coding agents', href: '/ai/skills' },
  ],
  plansNote: {
    text: 'Transaction plans with a plain `BlockfrostProvider` throw `CANNOT_OBSERVE` before anything is signed, because the provider version that `@meshsdk/core` 2.0.0 pins does not return block heights yet. The docs ship a short `BlockfrostWithHeights` subclass that fixes it; `build()` is unaffected.',
    href: '/apis/txbuilder/networks#use-blockfrost-for-plans',
    linkText: 'Use Blockfrost for plans',
  },
};

export const v2Closing = {
  title: 'Start building with Mesh 2.0',
  lead: 'Read the TxBuilder docs, skim the release notes, or point your coding agent at Mesh.',
  primary: { text: 'Read the docs', href: '/apis/txbuilder' },
  secondary: { text: 'Release notes', href: V2_RELEASE_URL },
  more: [
    { text: 'Mesh for AI agents', href: '/ai/agents', desc: 'Install, versions and canonical TxBuilder snippets for code generation' },
    { text: 'Docs MCP server', href: '/ai/mcp', desc: 'Let your editor search and read these docs' },
    { text: 'Discord', href: 'https://discord.gg/dH48jH3BKa', desc: 'Ask the Mesh team and community' },
    { text: 'X', href: 'https://x.com/meshsdk/', desc: 'Follow @meshsdk for updates' },
  ],
};

/** Absolute URL for a site path, as the markdown copy needs. */
function abs(href: string): string {
  return href.startsWith('/') ? `${BASE_URL}${href}` : href;
}

/** The page as plain markdown, for /v2.md and `Accept: text/markdown`. */
export function getV2Markdown(): string {
  const lines: string[] = [
    `# ${v2Hero.title}: ${v2Hero.tagline}`,
    '',
    `> ${v2Meta.description}`,
    '',
    `${v2Hero.eyebrow}. HTML version: ${V2_URL}`,
    '',
    v2Hero.lead,
    '',
    '```bash',
    V2_INSTALL,
    '```',
    '',
    `- [Get started with TxBuilder](${abs('/apis/txbuilder')})`,
    `- [Upgrade guide](${abs('/apis/txbuilder/migration')})`,
    `- [Release notes](${V2_RELEASE_URL})`,
    '',
    '## Why it is a big deal, in plain English',
    '',
    v2PlainIntro,
    '',
    ...v2PlainCards.flatMap((c) => [`- **${c.title}.** ${c.body}`]),
    '',
    '## What is new for developers',
    '',
    ...v2Features.flatMap((f) => [
      `### ${f.name}`,
      '',
      f.dev,
      '',
      `In plain words: ${f.plain}`,
      '',
      ...(f.note ? [`Note: ${f.note.text} See [${f.note.linkText}](${abs(f.note.href)}).`, ''] : []),
      `Docs: [${f.linkText}](${abs(f.href)})`,
      '',
    ]),
    '## Before and after',
    '',
    'Both versions start from the same provider and wallet. `words`, `recipient`, `script` and `assetUtxo` come from your app.',
    '',
    '```ts',
    v2SetupSnippet,
    '```',
    '',
    ...v2Comparisons.flatMap((c) => [
      `### ${c.label}`,
      '',
      c.summary,
      '',
      'Before (1.x, `MeshTxBuilder`):',
      '',
      '```ts',
      c.before,
      '```',
      '',
      'After (2.0, `TxBuilder`):',
      '',
      '```ts',
      c.after,
      '```',
      '',
    ]),
    '## By the numbers',
    '',
    ...v2Stats.map((s) => `- **${s.value}** ${s.label}`),
    '',
    v2StatsNote,
    '',
    '## Upgrading from 1.x',
    '',
    v2Upgrade.lead,
    '',
    'What changed:',
    '',
    ...v2Upgrade.changes.map((c) => `- ${c}`),
    '',
    `Note: ${v2Upgrade.plansNote.text} See [${v2Upgrade.plansNote.linkText}](${abs(v2Upgrade.plansNote.href)}).`,
    '',
    ...v2Upgrade.links.map((l) => `- [${l.text}](${abs(l.href)})`),
    '',
    `## ${v2Closing.title}`,
    '',
    `- [${v2Closing.primary.text}](${abs(v2Closing.primary.href)})`,
    `- [${v2Closing.secondary.text}](${v2Closing.secondary.href})`,
    ...v2Closing.more.map((m) => `- [${m.text}](${abs(m.href)}): ${m.desc}`),
    '',
  ];
  return lines.join('\n');
}
