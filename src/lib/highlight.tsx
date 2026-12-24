import type { ReactNode } from "react";
import { createCssVariablesTheme, createHighlighter, createJavaScriptRegexEngine, type Highlighter } from "shiki";

/** Languages the docs highlight; anything else stays plain text. */
export const CODE_LANGUAGES = ["bash", "tsx", "ts", "js", "html", "css", "json", "swift", "kotlin", "xml", "csharp"] as const;
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];

/** Token colors come from CSS variables (`--liteds-code-*` in globals.css), which point at Lite color tokens. */
const theme = createCssVariablesTheme({ name: "liteds", variablePrefix: "--liteds-code-", fontStyle: true });

let highlighter: Promise<Highlighter> | null = null;

export function isCodeLanguage(language: string | undefined): language is CodeLanguage {
  return CODE_LANGUAGES.includes(language as CodeLanguage);
}

/**
 * Server only, at build time: code as colored spans. Docs pages are static, so this runs once per build and the
 * browser gets plain HTML with no highlighter.
 */
export async function highlight(code: string, language: CodeLanguage): Promise<ReactNode> {
  // The JavaScript regex engine needs no WebAssembly, so it runs the same in the build, Turbopack and tests.
  highlighter ??= createHighlighter({ themes: [theme], langs: [...CODE_LANGUAGES], engine: createJavaScriptRegexEngine() });
  const { tokens } = (await highlighter).codeToTokens(code, { lang: language, theme: "liteds" });
  return tokens.map((line, index) => (
    <span key={index}>
      {line.map((token, i) => (
        <span key={i} style={{ color: token.color, fontStyle: token.fontStyle === 1 ? "italic" : undefined }}>
          {token.content}
        </span>
      ))}
      {index < tokens.length - 1 && "\n"}
    </span>
  ));
}
