import {
  BuildingLibraryIcon,
  FireIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
} from "@heroicons/react/24/solid";

import { metaSmartContract } from "./links-smart-contracts";

export const linksSolutions = [
  {
    link: `https://utxos.dev/`,
    title: "Web3 Services (UTXOS)",
    desc: "Streamline user onboarding and Web3 integration, accelerating your app's time to market",
    icon: GlobeAltIcon,
  },
  metaSmartContract,
  {
    link: "https://app.cgov.io/",
    title: "CGOV",
    desc: "Cardano Governance platform, browse proposals and DReps and engage in onchain voting",
    icon: BuildingLibraryIcon,
  },
  {
    link: `https://multisig.meshjs.dev/`,
    title: "Multisig platform",
    desc: "Secure your treasury and participate in Cardano governance as a team with multi-signature",
    icon: UserGroupIcon,
  },
  {
    link: `https://cardananium.github.io/cquisitor/`,
    title: "Cquisitor",
    desc: "Debug, validate and inspect any CBOR and Cardano objects. Cquisitor has returned to its original home and is maintained by its original author, Evgenii Lisitskii",
    icon: MagnifyingGlassIcon,
  },
];

export const metaSolutions = {
  title: "Solutions",
  desc: "Mesh provides a set of solutions to help you build blockchain applications",
  link: "/resources/solutions",
  icon: FireIcon,
  items: linksSolutions,
};
