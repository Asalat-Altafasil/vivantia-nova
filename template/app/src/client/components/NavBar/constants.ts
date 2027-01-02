// VIVANTIA NOVA navigation (V15): names are keys into navContent.items
// (landingContent.ts) for EN/AR rendering in NavBar. No Pricing/Docs/Blog
// demo links; routes are the wired Stage 5 / ONE routes in main.wasp.ts.
import type { NavigationItem } from "./NavBar";

export const marketingNavigationItems: NavigationItem[] = [
  { name: "Our Business", to: "/divisions" },
  { name: "Capabilities", to: "/#features" },
  { name: "FAQ", to: "/#faq" },
  { name: "Contact", to: "/contact" },
] as const;

export const demoNavigationitems: NavigationItem[] = [
  { name: "VIVANTIA NOVA ONE", to: "/one" },
  { name: "Dispatch", to: "/dispatch" },
  { name: "Driver", to: "/driver" },
  { name: "Settings", to: "/one/settings" },
] as const;
