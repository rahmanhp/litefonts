"use client";

import { ToggleGroup, ToggleGroupItem } from "@liteds/react/toggle-group";
import { useState } from "react";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FAMILIES, FAMILY_SLUGS, type FamilySlug, featureSettings } from "@/lib/fonts";
import { RangeControl, SwitchControl } from "./controls";
import { featureCopy } from "./feature-copy";

const t = copy.tester;

/**
 * An editable line of text with controls for family (when `family` is not fixed), weight, size, italics and letter
 * options. The text stays in the page; a family keeps its own sample until the visitor types.
 */
export function TypeTester({ family: fixed }: { family?: FamilySlug }) {
  const [family, setFamily] = useState<FamilySlug>(fixed ?? "sans");
  const [typed, setTyped] = useState<string | null>(null);
  const [weight, setWeight] = useState(500);
  const [size, setSize] = useState(56);
  const [italic, setItalic] = useState(false);
  const [features, setFeatures] = useState<string[]>([]);
  const { className, styles, features: available } = FAMILIES[family];
  const active = features.filter((feature) => available.includes(feature));

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-line bg-bg">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-1 border-b border-line px-4 py-2 md:px-6">
        {!fixed && (
          <ToggleGroup type="single" size="sm" value={family} onValueChange={(next) => next && setFamily(next as FamilySlug)} aria-label={t.family} className="my-1.5">
            {FAMILY_SLUGS.map((slug) => (
              <ToggleGroupItem key={slug} value={slug}>
                {copy.site.nav[slug]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        <RangeControl label={t.weight} value={weight} min={200} max={800} step={10} onChange={setWeight} />
        <RangeControl label={t.size} value={size} min={14} max={120} step={1} onChange={setSize} />
        {styles.includes("italic") && <SwitchControl label={t.italic} checked={italic} onChange={setItalic} />}
      </div>
      <textarea
        value={typed ?? copy.families[family].tester}
        onChange={(event) => setTyped(event.target.value)}
        aria-label={t.label}
        spellCheck={false}
        rows={2}
        className={cn("field-sizing-content min-h-60 w-full resize-none rounded-lg bg-transparent px-4 py-8 text-fg md:px-6 focus-visible:-outline-offset-2", className)}
        style={{
          fontSize: `min(${size}px, ${size > 40 ? "14vw" : "100vw"})`,
          lineHeight: 1.2,
          fontWeight: weight,
          fontStyle: italic && styles.includes("italic") ? "italic" : "normal",
          fontFeatureSettings: featureSettings(active),
          letterSpacing: family === "mono" ? undefined : "-0.02em",
        }}
      />
      <div role="group" aria-label={t.features} className="flex flex-wrap gap-x-7 border-t border-line px-4 py-2 md:px-6">
        {available.map((feature) => (
          <SwitchControl
            key={feature}
            label={featureCopy(family, feature).title}
            checked={features.includes(feature)}
            onChange={(on) => setFeatures((list) => (on ? [...list, feature] : list.filter((item) => item !== feature)))}
          />
        ))}
      </div>
    </div>
  );
}
