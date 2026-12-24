import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Release tooling runs as plain CommonJS Node scripts, where require() is correct.
  {
    files: ["scripts/**/*.js", ".versionrc.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "deploy.js",
    // Figma plugin snippets (top-level await and return), run with the Figma MCP use_figma tool.
    "scripts/figma/**",
    // Generated npm package output (npm run package:build).
    "packages/*/dist/**",
    "packages/*/.build/**",
  ]),
]);

export default eslintConfig;
