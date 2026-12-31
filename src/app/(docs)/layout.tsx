import { DocsRail } from "@/components/site/docs-rail";
import { DocsSidebar } from "@/components/site/docs-sidebar";

/**
 * Every page but Home and the 404: the 296px sidebar on `material/bar` (fixed, so it keeps the bar blur) beside the
 * page above 1024px; up to 1024px the sidebar lives in the header's menu drawer.
 */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1">
      {/* The column keeps the sidebar's width and line down to the footer; the sidebar itself is fixed (DocsRail). */}
      <div className="hidden w-74 shrink-0 border-r border-line wide:block">
        <DocsRail>
          <DocsSidebar />
        </DocsRail>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
