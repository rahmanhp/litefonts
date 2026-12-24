"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The docs sidebar (above 1024px), fixed from the header down to the bottom of the screen, like Notion's: it never
 * moves, the search stays at the top and only the list scrolls. The footer slides over it (Footer sits above it), and
 * `--footer-cut` pads the bottom by the part the footer covers so the last links stay reachable. Fixed rather than
 * sticky: a sticky rail is pushed up by its column the moment the footer arrives, a frame before any script can react.
 */
export function DocsRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const aside = rail.current;
    const footer = document.querySelector("[data-site-footer]");
    if (!aside || !footer) return;
    let frame = 0;
    const fit = () => {
      frame = 0;
      const cut = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      aside.style.setProperty("--footer-cut", `${cut}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };
    fit();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <aside
      ref={rail}
      className="fixed top-16 bottom-0 left-0 flex w-68 flex-col border-r border-line bg-material-bar pb-(--footer-cut) backdrop-blur-bar"
    >
      {children}
    </aside>
  );
}
