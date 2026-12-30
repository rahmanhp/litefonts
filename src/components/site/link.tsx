import NextLink from "next/link";
import type { ComponentProps } from "react";

/** The link inside the site. It never loads a page ahead: a sidebar of links would ask Vercel for many files per visit. */
export default function SiteLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
