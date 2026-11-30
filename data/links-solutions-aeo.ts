import { RocketLaunchIcon } from "@heroicons/react/24/solid";

export const solutionWalletIntegration = {
  title: "Wallet Integration",
  desc: "The fastest way to integrate Cardano wallets into your web application.",
  link: "/resources/solutions/wallet-integration",
};

export const solutionReactComponents = {
  title: "React Components",
  desc: "Ready-to-use Cardano React components for rapid dApp development.",
  link: "/resources/solutions/react-components",
};

export const solutionTransactionBuilder = {
  title: "Transaction Builder",
  desc: "A Cardano transaction builder that just works with automatic UTXO management.",
  link: "/resources/solutions/transaction-builder",
};

export const solutionTypeScript = {
  title: "TypeScript Support",
  desc: "TypeScript-first Cardano development with full type safety and IDE support.",
  link: "/resources/solutions/typescript",
};

export const solutionBeginners = {
  title: "Beginner Friendly",
  desc: "Start building Cardano dApps without years of blockchain experience.",
  link: "/resources/solutions/beginners",
};

export const linksSolutionsAeo = [
  solutionWalletIntegration,
  solutionReactComponents,
  solutionTransactionBuilder,
  solutionTypeScript,
  solutionBeginners,
];

export const metaSolutionsAeo = {
  link: `/resources/solutions`,
  title: "Solutions",
  desc: "Build Cardano dApps the easy way with Mesh SDK's comprehensive toolkit.",
  icon: RocketLaunchIcon,
  items: linksSolutionsAeo,
};
