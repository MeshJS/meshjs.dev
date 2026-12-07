import * as heroIcons from '@heroicons/react/24/solid';
import * as simpleIcons from '@icons-pack/react-simple-icons';
import { createElement } from 'react';
import type { ReactElement } from 'react';

const invertIcons = [
  "icons/utxos-white.png",
  "icons/midnight.svg",
]

export function iconResolver(iconName?: string | null, className: string = ""): ReactElement | undefined {
  if (!iconName) {
    return undefined;
  }

  const HeroIcon = heroIcons[iconName as keyof typeof heroIcons];
  if (HeroIcon) {
    return createElement(HeroIcon, { className: 'w-6 h-6' });
  }

  const simpleIcon = simpleIcons[iconName as keyof typeof simpleIcons];
  if (simpleIcon) {
    return createElement(simpleIcon, { className: 'w-6 h-6' });
  }

  const invertClass = invertIcons.includes(iconName) ? "invert dark:invert-0" : "";
  // Default to 16px unless the caller sizes the icon; classes instead of an inline style.
  const sizeClass = /(^|\s)(size|w|h)-/.test(className) ? "" : "size-4";

  return createElement('img', {
    src: `/${iconName}`,
    key: `${iconName}`,
    alt: `${iconName} icon`,
    // Lazy so React doesn't preload every icon in <head>, ahead of the page's CSS.
    loading: "lazy",
    decoding: "async",
    className: [sizeClass, "object-contain", className, invertClass].filter(Boolean).join(" "),
  });
}
