"use client";

import { MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-react";
import { iconButtonVariants } from "@liteds/react/icon-button";
import { useEffect } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { THEME_KEY, withoutTransitions } from "@/lib/theme";

function currentTheme() {
  const saved = document.documentElement.dataset.theme;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/**
 * Figma `Site / Header` Theme button: a moon in Light, a sun in Dark. The icon and the name switch with CSS (the `dark`
 * variant), so the server render is right for both themes and nothing flashes on hydration.
 */
export function ThemeToggle({ className }: { className?: string }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => withoutTransitions(() => {});
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    withoutTransitions(() => {
      document.documentElement.dataset.theme = next;
    });
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };

  return (
    <button type="button" onClick={toggle} className={cn(iconButtonVariants({ variant: "ghost", size: "md" }), "[&_svg]:size-5", className)}>
      <MoonStrokeIcon aria-hidden="true" className="dark:hidden" />
      <SunStrokeIcon aria-hidden="true" className="hidden dark:block" />
      <span className="sr-only dark:hidden">{copy.site.theme.toDark}</span>
      <span className="sr-only hidden dark:inline">{copy.site.theme.toLight}</span>
    </button>
  );
}
