import { DocsRail } from "@/components/site/docs-rail";
import { DocsSidebar } from "@/components/site/docs-sidebar";
import { getSidebar } from "@/lib/nav";

/**
 * Docs frame (Figma Application Docs): the 272px sidebar on `material/bar` (fixed, so it keeps the bar blur) beside the
 * page above 1024px; up to 1024px the docs groups live in the header's menu drawer.
 */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1">
      {/* The column keeps the sidebar's width and line down to the footer; the sidebar itself is fixed (DocsRail). */}
      <div className="hidden w-68 shrink-0 border-r border-line wide:block">
        <DocsRail>
          <DocsSidebar groups={getSidebar()} />
        </DocsRail>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
