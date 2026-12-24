import { en as copy } from "@/content/en";
import type { SidebarItem } from "@/lib/nav";
import { SITE } from "@/lib/site";

/** The rest of the Lite ecosystem, last in the sidebar and the menu drawer (each opens in a new tab). */
export const ECOSYSTEM: SidebarItem[] = [
  { label: copy.site.footer.lite, href: SITE.ecosystem.lite },
  { label: copy.site.footer.liteIcons, href: SITE.ecosystem.liteIcons },
  { label: copy.site.footer.liteLogos, href: SITE.ecosystem.liteLogos },
];
