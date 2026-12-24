/** The package managers an install command can be shown for, in tab order; npm is the default. */
export const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

/** The visitor's pick, shared by every install command on every page (and every browser tab). */
export const PACKAGE_MANAGER_STORAGE_KEY = "liteds:package-manager";

const INSTALL = /^npm (?:install|i)(?=\s|$)/;
const RUN = /^npx(?=\s)/;

/** True when every line of `text` is an `npm install …` or `npx …` command, so it can be shown per package manager. */
export function isInstallCommand(text: string): boolean {
  const lines = text.split("\n").filter((line) => line.trim() !== "");
  return lines.length > 0 && lines.every((line) => INSTALL.test(line.trim()) || RUN.test(line.trim()));
}

const ADD: Record<PackageManager, string> = { npm: "npm install", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" };
const INSTALL_ALL: Record<PackageManager, string> = { npm: "npm install", pnpm: "pnpm install", yarn: "yarn install", bun: "bun install" };
const EXEC: Record<PackageManager, string> = { npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx", bun: "bunx" };

/** Rewrites the npm commands in `command` (one per line) for `manager`; other lines are left as they are. */
export function toPackageManager(command: string, manager: PackageManager): string {
  return command
    .split("\n")
    .map((line) => {
      const indent = line.match(/^\s*/)?.[0] ?? "";
      const body = line.slice(indent.length);
      if (INSTALL.test(body)) {
        const rest = body.replace(INSTALL, "");
        return indent + (rest.trim() === "" ? INSTALL_ALL[manager] : ADD[manager]) + rest;
      }
      if (RUN.test(body)) return indent + EXEC[manager] + body.replace(RUN, "");
      return line;
    })
    .join("\n");
}
