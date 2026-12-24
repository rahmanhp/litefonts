import { describe, expect, it } from "vitest";
import { isInstallCommand, toPackageManager } from "@/lib/package-manager";

describe("package manager commands", () => {
  it("knows an install command", () => {
    expect(isInstallCommand("npm install @liteds/react")).toBe(true);
    expect(isInstallCommand("npx @liteds/cli init\nnpx @liteds/cli add button")).toBe(true);
    expect(isInstallCommand("npm i -D @liteds/tokens")).toBe(true);
    expect(isInstallCommand("npm run build")).toBe(false);
    expect(isInstallCommand("$ npm install @liteds/tokens\nadded 1 package")).toBe(false);
    expect(isInstallCommand("")).toBe(false);
  });

  it("rewrites npm install for each manager", () => {
    const command = "npm install @liteds/icons-react-native react-native-svg";
    expect(toPackageManager(command, "npm")).toBe(command);
    expect(toPackageManager(command, "pnpm")).toBe("pnpm add @liteds/icons-react-native react-native-svg");
    expect(toPackageManager(command, "yarn")).toBe("yarn add @liteds/icons-react-native react-native-svg");
    expect(toPackageManager(command, "bun")).toBe("bun add @liteds/icons-react-native react-native-svg");
    expect(toPackageManager("npm i -D x", "pnpm")).toBe("pnpm add -D x");
    expect(toPackageManager("npm install", "yarn")).toBe("yarn install");
  });

  it("rewrites npx for each manager, line by line", () => {
    const command = "npx @liteds/cli init\nnpx @liteds/cli add button dialog";
    expect(toPackageManager(command, "pnpm")).toBe("pnpm dlx @liteds/cli init\npnpm dlx @liteds/cli add button dialog");
    expect(toPackageManager(command, "yarn")).toBe("yarn dlx @liteds/cli init\nyarn dlx @liteds/cli add button dialog");
    expect(toPackageManager(command, "bun")).toBe("bunx @liteds/cli init\nbunx @liteds/cli add button dialog");
  });
});
