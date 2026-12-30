"use client";

import { CheckStrokeIcon, CodeStrokeIcon, FileTextStrokeIcon, LinkSimpleStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-react";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { Button } from "@liteds/react/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@liteds/react/dropdown-menu";
import { IconButton } from "@liteds/react/icon-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@liteds/react/tooltip";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import type { PlatformId } from "@/lib/platforms";
import { pageMarkdown } from "@/lib/page-markdown";
import { usePlatform } from "@/lib/use-platform";
import { BrandIcon, type BrandId } from "./brand-icons";

const t = copy.docs.actions;

/** Copies a text, or one that is still loading, and says for 2 seconds how it went. */
function useCopy() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);
  const run = async (text: string | Promise<string>) => {
    try {
      await navigator.clipboard.writeText(await text);
      setState("copied");
    } catch {
      setState("failed");
    }
  };
  return { state, run };
}

function Status({ children }: { children: ReactNode }) {
  return (
    <span role="status" className="sr-only">
      {children}
    </span>
  );
}

type CopyActionProps = Omit<ComponentProps<typeof Button>, "onClick"> & { icon: typeof CheckStrokeIcon; label: string; text: () => string | Promise<string>; /** On a phone only the icon shows. */ short?: boolean };

/** A button that copies something. Its icon turns into a check, and its width stays. */
function CopyAction({ icon: Icon, label, text, short, className, ...props }: CopyActionProps) {
  const { state, run } = useCopy();
  return (
    <Button className={cn("px-3.5", short && "max-sm:size-9 max-sm:px-0", className)} onClick={() => run(text())} {...props}>
      {state === "copied" ? <CheckStrokeIcon key="done" aria-hidden="true" className="animate-spring-in" /> : <Icon aria-hidden="true" />}
      <span className={cn(short && "max-sm:sr-only")}>{label}</span>
      <Status>{state === "copied" ? t.copied : state === "failed" ? t.failed : ""}</Status>
    </Button>
  );
}

const APPS: { id: keyof typeof t.apps; href: (prompt: string) => string }[] = [
  { id: "claude", href: (prompt) => `https://claude.ai/new?q=${prompt}` },
  { id: "chatgpt", href: (prompt) => `https://chatgpt.com/?q=${prompt}` },
  { id: "cursor", href: (prompt) => `https://cursor.com/link/prompt?text=${prompt}` },
  { id: "v0", href: (prompt) => `https://v0.app/chat?q=${prompt}` },
];

/** Opens the prompt in an app. Some of them ignore the text in a link now and then, so it is copied too. */
function OpenIn({ prompt, web }: { prompt: string; web: boolean }) {
  const { state, run } = useCopy();
  const [last, setLast] = useState<string>("");
  return (
    <div role="group" aria-label={t.openIn} className="flex h-9 items-center gap-0.5 rounded-md border border-line pr-1 pl-3 text-small font-medium text-fg-muted">
      <span aria-hidden="true" className="mr-1">
        {t.openIn}
      </span>
      <TooltipProvider>
        {/* v0 makes websites, so it is there for the web alone. */}
        {APPS.filter(({ id }) => web || id !== "v0").map(({ id, href }) => (
          <Tooltip key={id}>
            <TooltipTrigger asChild>
              <a
                href={href(encodeURIComponent(prompt))}
                target="_blank"
                rel="noopener"
                aria-label={`${t.openWith(t.apps[id])} ${copy.newTab}`}
                onClick={() => {
                  setLast(t.apps[id]);
                  void run(prompt);
                }}
                className="flex size-7 items-center justify-center rounded-sm text-fg transition-colors hover:bg-muted"
              >
                <BrandIcon id={id} className={id === "v0" ? "h-2.5 w-5" : "size-4"} />
              </a>
            </TooltipTrigger>
            <TooltipContent>{t.apps[id]}</TooltipContent>
          </Tooltip>
        ))}
      </TooltipProvider>
      <Status>{state === "copied" ? t.openedWith(last) : ""}</Status>
    </div>
  );
}

const NETWORKS: { id: Extract<BrandId, keyof typeof t.networks>; href: (url: string, title: string) => string }[] = [
  { id: "x", href: (url, title) => `https://x.com/intent/post?url=${url}&text=${title}` },
  { id: "linkedin", href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  { id: "reddit", href: (url, title) => `https://www.reddit.com/submit?url=${url}&title=${title}` },
  { id: "whatsapp", href: (url, title) => `https://wa.me/?text=${title}%20${url}` },
  { id: "telegram", href: (url, title) => `https://t.me/share/url?url=${url}&text=${title}` },
  { id: "facebook", href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${url}` },
];

const here = () => `${window.location.origin}${window.location.pathname}`;

function ShareMenu() {
  const { state, run } = useCopy();
  const [{ url, title }, setPage] = useState({ url: "", title: "" });
  return (
    <>
      <DropdownMenu onOpenChange={(open) => open && setPage({ url: here(), title: document.title })}>
        <DropdownMenuTrigger asChild>
          <IconButton variant="secondary" aria-label={t.share}>
            {state === "copied" ? <CheckStrokeIcon key="done" aria-hidden="true" className="animate-spring-in" /> : <LinkSimpleStrokeIcon aria-hidden="true" />}
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem onSelect={() => void run(here())}>
            <LinkSimpleStrokeIcon aria-hidden="true" className="size-4" />
            {t.link}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {NETWORKS.map(({ id, href }) => (
            // Real links: a window opened by a script is stopped by some browsers and blockers.
            <DropdownMenuItem key={id} asChild>
              <a href={href(encodeURIComponent(url), encodeURIComponent(title))} target="_blank" rel="noopener">
                <BrandIcon id={id} className="size-4 text-fg-muted" />
                {t.networks[id]}
                <span className="sr-only"> {copy.newTab}</span>
              </a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Status>{state === "copied" ? t.copied : state === "failed" ? t.failed : ""}</Status>
    </>
  );
}

/** What the buttons copy on each platform. */
export type PageActionsData = Record<PlatformId, { prompt: string; code: string }>;

/** Figma `Component page / Actions`, under the platform tabs. */
export function PageActions({ data }: { data: PageActionsData }) {
  const platform = usePlatform();
  const { prompt, code } = data[platform];
  const page = () => pageMarkdown(document.getElementById("content")!, { code, url: here() });
  return (
    <div role="group" aria-label={t.label} data-md="skip" className="flex flex-wrap items-center gap-2">
      <CopyAction icon={SparkleStrokeIcon} label={t.prompt} text={() => prompt} className="max-sm:flex-1" />
      <CopyAction icon={CodeStrokeIcon} label={t.code} text={() => code} variant="secondary" className="max-sm:flex-1" />
      <span aria-hidden="true" className="basis-full sm:hidden" />
      <OpenIn prompt={prompt} web={platform === "web"} />
      <div className="ml-auto flex items-center gap-2">
        <CopyAction icon={FileTextStrokeIcon} label={t.page} text={page} variant="secondary" short />
        <ShareMenu />
      </div>
    </div>
  );
}

/** Figma `Prompt`: what "Copy prompt" copies, to read first. */
export function PromptBox({ data }: { data: PageActionsData }) {
  const platform = usePlatform();
  const { prompt } = data[platform];
  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-line">
      <pre tabIndex={0} className="wrap-anywhere bg-surface p-4 font-mono text-code whitespace-pre-wrap text-fg">{prompt}</pre>
      <div data-md="skip" className="flex flex-wrap items-center gap-2 border-t border-line p-2">
        <CopyAction icon={SparkleStrokeIcon} label={t.prompt} text={() => prompt} />
        <OpenIn prompt={prompt} web={platform === "web"} />
      </div>
    </div>
  );
}
