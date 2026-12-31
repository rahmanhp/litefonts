"use client";

import { InformationStrokeIcon, MoonStrokeIcon, SunStrokeIcon } from "@liteds/icons-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@liteds/react/tabs";
import { type CSSProperties, type ReactNode, type SyntheticEvent, useEffect, useRef, useState } from "react";
import { SlidingMark } from "@/components/site/motion";
import { en as copy } from "@/content/en";
import { DEVICES, type PreviewPart } from "@/content/font-pages";
import { cn } from "@/lib/cn";
import { isDarkTheme, withoutTransitions } from "@/lib/theme";
import { usePlatform } from "@/lib/use-platform";

const t = copy.docs.frame;

/** A preview narrower than this starts on the phone. */
const NARROW = 480;
/** The narrowest a desktop gets. A preview with less room shows it smaller. */
const DESKTOP = 560;
/** Room for the explanation on both sides of its middle. */
const TIP = 136;

/** Room for its lines, with the space to the part. */
const TIP_HEIGHT = 100;
/** The sticky header, which the explanation must not go under. */
const HEADER = 72;

type Box = { left: number; top: number; width: number; height: number; radius: string; stage: number; tip: { top: number; above: boolean } };

type PreviewFrameProps = {
  label: string;
  parts: PreviewPart[];
  hint: string;
  /** A second line under the preview on every platform but the web. */
  note: string;
  code: ReactNode;
  children: ReactNode;
};

/**
 * Figma `Component page / Preview`: the font at work. The device changes the room the example has, the
 * theme button changes this box only, and pointing at a part tells what it is. On a touch screen a legend under the
 * example does that.
 */
export function PreviewFrame({ label, parts, hint, note, code, children }: PreviewFrameProps) {
  const platform = usePlatform();
  const devices = DEVICES[platform];
  const stage = useRef<HTMLDivElement>(null);
  const [view, setView] = useState("preview");
  const [picked, setPicked] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const [active, setActive] = useState(0);
  const [pointed, setPointed] = useState(false);
  const [box, setBox] = useState<Box | null>(null);
  /** How wide the content can be; 0 until the page runs. */
  const [room, setRoom] = useState(0);
  const element = useRef<Element | null>(null);

  const start = room > 0 && room < NARROW && !devices[0].width ? devices[devices.length - 1] : devices[0];
  const device = devices.find(({ id }) => id === picked) ?? start;
  const width = device.width ?? (room > 0 && room < DESKTOP ? DESKTOP : undefined);
  // A phone fits by getting narrower, as real phones do. Anything wider is shown smaller, so that its layout stays.
  const zoom = width && width > NARROW && room > 0 ? Math.min(1, room / width) : 1;
  const framed = width !== undefined && (room === 0 || room > width || zoom < 1);

  const measure = () => {
    const [own, target] = [stage.current, element.current];
    if (!own || !target?.isConnected) return;
    const [outer, inner] = [own.getBoundingClientRect(), target.getBoundingClientRect()];
    // Above the part when there is room for it, else below. A part taller than the window gets it at the bottom of the window.
    const above = inner.top - outer.top > 80 && inner.top - TIP_HEIGHT > HEADER;
    const lowest = Math.max(window.innerHeight - TIP_HEIGHT, inner.top) - outer.top;
    setBox({
      left: inner.left - outer.left,
      top: inner.top - outer.top,
      width: inner.width,
      height: inner.height,
      // Text without a corner of its own gets a small one.
      radius: getComputedStyle(target).borderRadius.replace(/^0px$/, "var(--radius-sm)"),
      stage: outer.width,
      tip: { above, top: above ? inner.top - outer.top - 10 : Math.min(Math.min(inner.bottom, outer.bottom) - outer.top + 10, lowest) },
    });
  };

  // The part in the legend is marked from the start, and stays marked when the example changes its size.
  useEffect(() => {
    const own = stage.current;
    if (!own) return;
    const watch = new ResizeObserver(() => {
      const { paddingLeft, paddingRight } = getComputedStyle(own);
      setRoom(own.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight));
      element.current ??= parts[0] ? own.querySelector(parts[0].match) : null;
      measure();
    });
    watch.observe(own);
    if (own.firstElementChild) watch.observe(own.firstElementChild);
    return () => watch.disconnect();
  }, [parts, view]);
  useEffect(measure, [device.id, zoom, view]);

  const pick = (index: number, target: Element | null | undefined) => {
    element.current = target ?? null;
    setActive(index);
    measure();
  };
  /** The innermost part under the pointer or the focus. */
  const partOf = (event: SyntheticEvent) => {
    for (let node = event.target as Element | null; node && node !== stage.current; node = node.parentElement) {
      const index = parts.findIndex(({ match }) => node!.matches(match));
      if (index >= 0) return { index, node };
    }
    return null;
  };
  const onPoint = (event: SyntheticEvent) => {
    const found = partOf(event);
    if (found) pick(found.index, found.node);
    setPointed(found !== null);
  };
  const switchTheme = () => {
    const next = (theme ? theme === "dark" : isDarkTheme()) ? "light" : "dark";
    withoutTransitions(() => setTheme(next));
  };

  const now = parts[active];
  // "iPhone Landscape": with four of those, one row needs tighter tabs.
  const long = devices.some((one) => one.label.length > 12);
  const half = box ? Math.min(TIP, box.stage / 2) : 0;
  // The last row has the corners of the box, because the box itself does not clip.
  const last = platform === "web" && "rounded-b-xl";
  return (
    <section aria-label={label} className="rounded-xl border border-line">
      <Tabs value={view} onValueChange={setView}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-2">
          <TabsList variant="pill" aria-label={t.views} data-slide>
            {(["preview", "code"] as const).map((one) => (
              <TabsTrigger key={one} value={one} className="relative isolate data-[state=active]:bg-transparent data-[state=active]:shadow-none">
                {view === one && <SlidingMark className="bg-bg shadow-sm" />}
                {t[one]}
              </TabsTrigger>
            ))}
          </TabsList>
          {/* The code is the same on every device. */}
          {view === "preview" && (
          <div role="group" aria-label={t.devices} data-slide className="order-last flex w-full gap-0.5 rounded-md bg-muted p-1 sm:order-none sm:ml-auto sm:w-auto">
            {devices.map(({ id, label: name }) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === device.id}
                onClick={() => setPicked(id)}
                className={cn("relative isolate flex min-h-8 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-sm px-2 py-1 text-center text-caption font-medium text-fg-muted transition-colors hover:text-fg aria-pressed:text-fg sm:flex-auto sm:py-0 sm:whitespace-nowrap", long && "sm:px-1.5")}
              >
                {id === device.id && <SlidingMark className="bg-bg shadow-sm" />}
                {name}
              </button>
            ))}
          </div>
          )}
          <button
            type="button"
            onClick={switchTheme}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-caption font-medium text-fg transition-colors hover:bg-surface"
          >
            {/* Until someone picks a theme here, CSS follows the theme of the site. */}
            {(["light", "dark"] as const).map((one) => {
              const Icon = one === "light" ? SunStrokeIcon : MoonStrokeIcon;
              const auto = one === "light" ? "dark:hidden" : "hidden dark:flex";
              return (
                <span key={one} className={cn("flex items-center gap-2", theme === null ? auto : theme !== one && "hidden")}>
                  <Icon aria-hidden="true" className="size-4" />
                  <span aria-hidden="true">{t.theme[one]}</span>
                  <span className="sr-only">{one === "light" ? t.theme.toDark : t.theme.toLight}</span>
                </span>
              );
            })}
          </button>
        </div>

        <TabsContent value="preview" className="pt-0" data-theme={theme ?? undefined}>
          {/* The explanation may stick out of the stage, so only the stage clips. */}
          <div className="relative">
          <div
            ref={stage}
            role="group"
            aria-label={label}
            onPointerOver={onPoint}
            onPointerLeave={() => setPointed(false)}
            onFocus={onPoint}
            onBlur={() => setPointed(false)}
            className="relative flex min-h-100 items-center justify-center overflow-hidden bg-surface px-4 py-6 text-fg sm:p-10"
          >
            <div
              data-device={device.id}
              style={width ? ({ width, maxWidth: zoom < 1 ? undefined : "100%", zoom } as CSSProperties) : undefined}
              className={cn("@container min-w-0 shrink-0", !width && "w-full", picked && "transition-[width,max-width,zoom] duration-slow ease-out", framed && "rounded-xl border border-line-strong bg-bg p-3")}
            >
              <div className="flex justify-center">{children}</div>
            </div>
            {box && now && (
              <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", !pointed && "wide:pointer-fine:hidden")}>
                <span
                  data-slot="preview-ring"
                  className="absolute outline-2 outline-offset-2 outline-ring transition-[left,top,width,height,border-radius] duration-fast ease-out"
                  style={{ left: box.left, top: box.top, width: box.width, height: box.height, borderRadius: box.radius }}
                />
              </div>
            )}
          </div>
          {box && now && (
            <span
              aria-hidden="true"
              data-slot="preview-tip"
              className={cn("pointer-events-none absolute z-10 hidden w-max max-w-64 -translate-x-1/2 flex-col gap-0.5 rounded-md bg-fg px-3 py-2 text-caption text-bg shadow-md", pointed && "wide:pointer-fine:flex")}
              style={{
                left: Math.min(Math.max(box.left + box.width / 2, half), box.stage - half),
                top: box.tip.top,
                translate: box.tip.above ? "-50% -100%" : "-50% 0",
              }}
            >
              <span className="font-semibold">{now.name}</span>
              <span>{now.text}</span>
            </span>
          )}
          </div>
          {now && (
          <>
          <p className={cn("hidden items-center gap-2 border-t border-line bg-bg px-4 py-3 text-small text-fg-muted wide:pointer-fine:flex", last)}>
            <InformationStrokeIcon aria-hidden="true" className="size-4 shrink-0" />
            {hint}
          </p>
          <div className={cn("flex flex-col gap-3 border-t border-line bg-bg px-4 py-3 wide:pointer-fine:hidden", last)}>
            <div role="group" aria-label={t.legend} className="flex flex-wrap gap-2">
              {parts.map(({ match, name }, index) => (
                <button
                  key={match}
                  type="button"
                  aria-pressed={name === now.name}
                  onClick={() => {
                    setPointed(false);
                    pick(index, stage.current?.querySelector(match));
                  }}
                  className="h-8 cursor-pointer rounded-full border border-line px-3 text-caption font-medium text-fg-muted transition-colors aria-pressed:border-primary aria-pressed:bg-primary-subtle aria-pressed:text-link"
                >
                  {name}
                </button>
              ))}
            </div>
            <p aria-live="polite" className="text-small text-fg">
              {now.text}
            </p>
          </div>
          </>
          )}
          {platform !== "web" && (
            <p className="flex items-start gap-2 rounded-b-xl border-t border-line bg-bg px-4 py-3 text-small text-fg-muted">
              <InformationStrokeIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {note}
            </p>
          )}
        </TabsContent>
        <TabsContent value="code" data-theme={theme ?? undefined} className="overflow-hidden rounded-b-xl bg-surface pt-0 text-fg">
          {code}
        </TabsContent>
      </Tabs>
    </section>
  );
}
