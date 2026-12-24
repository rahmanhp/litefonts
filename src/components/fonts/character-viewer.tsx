"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@liteds/react/select";
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { CHARACTER_GROUPS, type CharacterGroup, FAMILIES, type Face, type FamilySlug, type FontStyle, UNITS_PER_EM, charactersOf } from "@/lib/fonts";
import { RangeControl, SwitchControl } from "./controls";

const t = copy.characters;

/** The drawing: 1000 × 860, the character at 580px on a baseline at 610. */
const SIZE = 580;
const BASELINE = 610;
const PER_UNIT = SIZE / UNITS_PER_EM;

type Metrics = { width: number; left: number; right: number };

/** Width and side spaces of a character in font units, once its font file has loaded. */
function useMetrics(char: string, font: string) {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  useEffect(() => {
    let current = true;
    document.fonts.load(font, char).then(() => {
      const context = document.createElement("canvas").getContext("2d");
      if (!current || !context) return;
      context.font = font;
      const box = context.measureText(char);
      const units = (pixels: number) => Math.round(pixels / PER_UNIT);
      setMetrics({ width: units(box.width), left: units(-box.actualBoundingBoxLeft), right: units(box.width - box.actualBoundingBoxRight) });
    }, () => {});
    return () => {
      current = false;
    };
  }, [char, font]);
  return metrics;
}

/**
 * Every character of a family: a grid to pick from (arrow keys move through it) and a large drawing of the picked one
 * with cap height, x-height, baseline and side spaces. `faces` and `names` come from `src/data/glyphs.json`.
 */
export function CharacterViewer({ family, faces, names }: { family: FamilySlug; faces: Partial<Record<FontStyle, Face>>; names: Record<string, string> }) {
  const { name, className } = FAMILIES[family];
  const [group, setGroup] = useState<CharacterGroup>("basic");
  const [picked, setPicked] = useState("R");
  const [weight, setWeight] = useState(400);
  const [italic, setItalic] = useState(false);
  const grid = useRef<HTMLDivElement>(null);

  const face = (italic && faces.italic) || faces.normal!;
  const style = face === faces.italic ? "italic" : "normal";
  const characters = useMemo(() => charactersOf(face, group), [face, group]);
  const changed = useMemo(() => new Set(face.changed), [face]);
  const char = characters.includes(picked) ? picked : characters[0]!;
  const metrics = useMetrics(char, `${style} ${weight} ${SIZE}px "${name}"`);

  const half = metrics ? (metrics.width * PER_UNIT) / 2 : null;
  const guides = [
    { label: t.cap, y: BASELINE - face.cap * PER_UNIT },
    { label: t.xHeight, y: BASELINE - face.x * PER_UNIT },
    { label: t.baseline, y: BASELINE },
  ];
  const facts = [
    { label: t.unicode, value: `U+${char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}` },
    { label: t.width, value: metrics?.width ?? "–" },
    { label: t.left, value: metrics?.left ?? "–" },
    { label: t.right, value: metrics?.right ?? "–" },
  ];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...grid.current!.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    const columns = buttons.findIndex((button) => button.offsetTop > buttons[0]!.offsetTop);
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns < 1 ? 0 : columns, ArrowUp: columns < 1 ? 0 : -columns, Home: -index, End: buttons.length - 1 - index }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = buttons[index + step];
    if (!next) return;
    next.focus();
    setPicked(characters[index + step]!);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="text-small text-fg-muted">
            {t.show}
          </span>
          <Select value={group} onValueChange={(next) => setGroup(next as CharacterGroup)}>
            <SelectTrigger aria-label={t.show} className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(CHARACTER_GROUPS) as CharacterGroup[]).map((key) => (
                <SelectItem key={key} value={key}>
                  {t.groups[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <RangeControl label={copy.tester.weight} value={weight} min={200} max={800} step={100} onChange={setWeight} />
        {faces.italic && <SwitchControl label={copy.tester.italic} checked={italic} onChange={setItalic} />}
        <p role="status" className="text-small text-fg-muted sm:ml-auto">
          {t.count(characters.length)}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <figure className="min-w-0 rounded-xl border border-line bg-surface lg:sticky lg:top-24">
          <svg viewBox="0 0 1000 860" aria-hidden="true" className="block w-full overflow-hidden">
            {guides.map((guide) => (
              <g key={guide.label}>
                <line x1="0" x2="1000" y1={guide.y} y2={guide.y} className="stroke-line-strong" strokeWidth="2" />
                <text x="24" y={guide.y - 10} fontSize="24" className="fill-fg-muted">
                  {guide.label}
                </text>
              </g>
            ))}
            {half !== null &&
              [500 - half, 500 + half].map((x, index) => <line key={index} x1={x} x2={x} y1="40" y2="820" className="stroke-link" strokeWidth="2" strokeDasharray="8 8" />)}
            <text x="500" y={BASELINE} textAnchor="middle" className={cn("fill-fg", className)} style={{ fontSize: SIZE, fontWeight: weight, fontStyle: style }}>
              {char}
            </text>
          </svg>
          <figcaption className="border-t border-line px-5 py-4" aria-live="polite">
            <p className="flex min-h-6 items-center gap-2 text-body font-medium text-fg">
              <span className="inline-block first-letter:uppercase">{(names[char] ?? "").toLowerCase()}</span>
              {changed.has(char) && <span className="ml-auto shrink-0 rounded-full bg-primary-subtle px-2.5 py-0.5 text-caption text-link">{t.redrawn}</span>}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-caption text-fg-muted">{fact.label}</dt>
                  <dd className="text-small text-fg tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-caption text-fg-muted">{t.units}</p>
          </figcaption>
        </figure>

        <div
          ref={grid}
          role="group"
          aria-label={t.list}
          onKeyDown={onKeyDown}
          className={cn("grid max-h-160 grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1.5 overflow-y-auto overscroll-contain p-1", className)}
          style={{ fontWeight: weight, fontStyle: style }}
        >
          {characters.map((item) => (
            <button
              key={item}
              type="button"
              tabIndex={item === char ? 0 : -1}
              aria-pressed={item === char}
              aria-label={`${item} ${(names[item] ?? "").toLowerCase()}`}
              onClick={() => setPicked(item)}
              className="relative flex h-12 items-center justify-center rounded-md border border-line text-h3 [font-weight:inherit] text-fg transition-colors hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-fg"
            >
              {item}
              {changed.has(item) && <span className={cn("absolute top-1 right-1 size-1.5 rounded-full", item === char ? "bg-primary-fg" : "bg-primary")} />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
