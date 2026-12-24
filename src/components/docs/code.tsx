import { CodeBlock } from "@liteds/react/code-block";
import { isValidElement, type ReactNode } from "react";
import { en as copy } from "@/content/en";
import { VERSION_MARK } from "@/lib/docs";
import { highlight, isCodeLanguage } from "@/lib/highlight";
import { isInstallCommand, PACKAGE_MANAGERS, toPackageManager, type PackageManager } from "@/lib/package-manager";
import { SITE } from "@/lib/site";
import { InstallCommand, type InstallVariant } from "./install-command";

const LANGUAGES = copy.docs.code.languages;

/** Fence names that only change the header: ```react-native is colored as tsx, ```gradle as kotlin, ```xaml as xml. */
const ALIAS: Record<string, string> = { "react-native": "tsx", gradle: "kotlin", xaml: "xml", powershell: "bash" };

/**
 * Fenced code in MDX (```tsx …```) as the Lite Code Block; the language names its header ("Terminal", "React") and,
 * for the languages in `CODE_LANGUAGES`, colors the code at build time.
 */
export async function DocCode({ children }: { children?: ReactNode }) {
  const code = isValidElement<{ className?: string; children?: ReactNode }>(children) ? children.props : null;
  const text = typeof code?.children === "string" ? code.children.replace(/\n$/, "").replaceAll(VERSION_MARK, SITE.version) : "";
  const language = code?.className?.replace("language-", "");
  return <Code code={text} language={language} className="mt-5" />;
}

/**
 * The same Code Block outside MDX (Home, Download). A bash block of only `npm install` / `npx` lines gets
 * npm, pnpm, yarn and bun tabs.
 */
export async function Code({ code, language, title, className }: { code: string; language?: string; title?: string; className?: string }) {
  if (language === "bash" && !title && isInstallCommand(code)) return <InstallCode command={code} className={className} />;
  const name = title ?? (language && language in LANGUAGES ? LANGUAGES[language as keyof typeof LANGUAGES] : undefined);
  const colorAs = language && language in ALIAS ? ALIAS[language] : language;
  const colored = isCodeLanguage(colorAs) ? await highlight(code, colorAs) : undefined;
  return (
    <CodeBlock code={code} title={name} copyLabel={copy.docs.code.copy} copiedLabel={copy.docs.code.copied} className={className}>
      {colored}
    </CodeBlock>
  );
}

/** An npm command shown for every package manager, each colored at build time. */
export async function InstallCode({ command, className }: { command: string; className?: string }) {
  const entries = await Promise.all(
    PACKAGE_MANAGERS.map(async (pm) => {
      const code = toPackageManager(command, pm);
      return [pm, { code, colored: await highlight(code, "bash") }] as const;
    }),
  );
  const variants = Object.fromEntries(entries) as Record<PackageManager, InstallVariant>;
  const t = copy.docs.code;
  return (
    <InstallCommand
      variants={variants}
      label={t.packageManager}
      names={t.packageManagers}
      copyLabel={t.copy}
      copiedLabel={t.copied}
      className={className}
    />
  );
}
