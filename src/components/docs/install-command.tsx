"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { CopyButton } from "@liteds/react/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import { cn } from "@/lib/cn";
import { PACKAGE_MANAGER_STORAGE_KEY, PACKAGE_MANAGERS, type PackageManager } from "@/lib/package-manager";

const CHANGE = "liteds:package-manager-change";
/** The pick when storage is off (private mode, blocked), kept until the page is left. */
let memory: PackageManager | undefined;

function isPackageManager(value: unknown): value is PackageManager {
  return typeof value === "string" && (PACKAGE_MANAGERS as readonly string[]).includes(value);
}

function read(): PackageManager {
  try {
    const value = localStorage.getItem(PACKAGE_MANAGER_STORAGE_KEY);
    return isPackageManager(value) ? value : "npm";
  } catch {
    return "npm";
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === PACKAGE_MANAGER_STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** Saves the pick and switches every install command on the page to it. */
function setPackageManager(manager: PackageManager) {
  try {
    localStorage.setItem(PACKAGE_MANAGER_STORAGE_KEY, manager);
  } catch {
    memory = manager;
  }
  window.dispatchEvent(new Event(CHANGE));
}

/** The visitor's package manager; the server render (and the first client render) is npm. */
function usePackageManager(): PackageManager {
  return useSyncExternalStore(subscribe, () => memory ?? read(), () => "npm");
}

export type InstallVariant = { code: string; colored?: ReactNode };

type InstallCommandProps = {
  /** The command for each package manager, with its build-time colors. */
  variants: Record<PackageManager, InstallVariant>;
  /** Names the tab list ("Package manager"). */
  label: string;
  names: Record<PackageManager, string>;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
};

/**
 * A Code Block whose header holds npm, pnpm, yarn and bun tabs (like shadcn). The pick is remembered
 * (`liteds:package-manager`) and every install command on the page follows it.
 */
export function InstallCommand({ variants, label, names, copyLabel, copiedLabel, className }: InstallCommandProps) {
  const manager = usePackageManager();
  return (
    <Tabs value={manager} onValueChange={(value) => setPackageManager(value as PackageManager)} asChild>
      <figure data-slot="install-command" className={cn("relative w-full overflow-hidden rounded-md border border-line bg-surface", className)}>
        <figcaption className="flex h-10 items-center justify-between gap-2 border-b border-line pr-3">
          {/* The four short tabs always fit, so the list does not scroll: the selected tab's underline sits 1px over the
              header's border, which made a scrolling list show both scrollbars on Windows. */}
          <TabsList aria-label={label} className="w-auto overflow-visible border-b-0 px-1">
            {PACKAGE_MANAGERS.map((pm) => (
              <TabsTrigger key={pm} value={pm} className="text-caption">
                {names[pm]}
              </TabsTrigger>
            ))}
          </TabsList>
          <CopyButton text={variants[manager].code} label={copyLabel} copiedLabel={copiedLabel} />
        </figcaption>
        {PACKAGE_MANAGERS.map((pm) => (
          <TabsContent key={pm} value={pm} asChild>
            <pre className="overflow-x-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2">
              <code>{variants[pm].colored ?? variants[pm].code}</code>
            </pre>
          </TabsContent>
        ))}
      </figure>
    </Tabs>
  );
}
