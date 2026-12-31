import type { CSSProperties, ReactNode } from "react";
import { ArrowLink } from "@/components/home/section";
import { en as copy } from "@/content/en";
import { cn } from "@/lib/cn";
import { FAMILIES, FAMILY_SLUGS, type FamilySlug, WEIGHTS, featureSettings } from "@/lib/fonts";
import { featureCopy } from "./feature-copy";

/** The three fonts side by side, each in its own letters, with a link to its page. */
export function FamilyCards() {
  return (
    <div className="@container mt-5">
      <ul className="grid gap-3 @sm:grid-cols-3">
        {FAMILY_SLUGS.map((slug) => {
          const { name, className } = FAMILIES[slug];
          return (
            <li key={slug} className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-5">
              <span aria-hidden="true" className={cn("mb-3 text-display-mobile text-fg", className)}>
                Ag
              </span>
              <h3 className={cn("text-h4 text-fg", className)}>{name}</h3>
              <p className="text-small text-fg-muted">{copy.families[slug].use}</p>
              <ArrowLink href={`/${slug}`} className="mt-auto pt-3 text-small">
                {copy.home.families.open(name)}
              </ArrowLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Every weight as its own name, upright and (where the family has one) italic. */
export function WeightList({ family, className }: { family: FamilySlug; className?: string }) {
  const { className: font, styles } = FAMILIES[family];
  return (
    <ul className={cn("mt-5 divide-y divide-line border-y border-line", className)}>
      {WEIGHTS.map((weight) => (
        <li key={weight.value} className="flex items-baseline gap-4 py-3 md:gap-8">
          <span className="w-8 shrink-0 text-small text-fg-muted tabular-nums">{weight.value}</span>
          <span className={cn("flex min-w-0 flex-1 flex-wrap gap-x-8 text-h3 md:text-h1", font)} style={{ fontWeight: weight.value }}>
            {weight.name}
            {styles.includes("italic") && <em>{copy.family.italic}</em>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** One card per letter option: the same sample with the feature off and on. */
export function FeatureList({ family, className }: { family: FamilySlug; className?: string }) {
  const { className: font, features } = FAMILIES[family];
  return (
    <ul className={cn("mt-5 grid gap-4 sm:grid-cols-2", className)}>
      {features.map((feature) => {
        const { title, text, sample } = featureCopy(family, feature);
        return (
          <li key={feature} className="flex min-w-0 flex-col gap-1 rounded-xl border border-line bg-surface p-5">
            <div className="mb-4 flex flex-col gap-1">
              {[false, true].map((on) => (
                <div key={String(on)} className="flex items-baseline gap-4">
                  <p className="w-6 shrink-0 text-caption text-fg-muted">{on ? copy.features.on : copy.features.off}</p>
                  <p className={cn("min-w-0 text-h2 font-medium text-fg", font)} style={{ fontFeatureSettings: on ? featureSettings([feature]) : undefined }}>
                    {sample}
                  </p>
                </div>
              ))}
            </div>
            <h3 className="text-body font-semibold text-fg">
              {title} <code className="ml-1 font-mono text-code font-regular text-fg-muted">{feature}</code>
            </h3>
            <p className="text-small text-fg-muted">{text}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** A sample line in one of the families, for the docs. */
export function FontSample({ family, italic, weight, size = 28, features, children }: { family: FamilySlug; italic?: boolean; weight?: number; size?: number; features?: string[]; children: ReactNode }) {
  const style: CSSProperties = { fontSize: size, lineHeight: 1.35, fontWeight: weight, fontStyle: italic ? "italic" : undefined, fontFeatureSettings: featureSettings(features ?? []) };
  return (
    <div className={cn("mt-5 rounded-xl border border-line bg-surface p-5 text-fg wrap-anywhere md:p-6 [&>p]:mt-0 [&>p]:text-[length:inherit] [&>p]:leading-[inherit] [&>p]:text-fg", FAMILIES[family].className)} style={style}>
      {children}
    </div>
  );
}

const LANGUAGES = [
  { lang: "en", name: "English", text: "The quick brown fox jumps over the lazy dog." },
  { lang: "id", name: "Indonesian", text: "Hafiz mengendarai bajaj payah-payah ke warnet-X." },
  { lang: "de", name: "German", text: "Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich." },
  { lang: "fr", name: "French", text: "Voyez le brick géant que j’examine près du wharf." },
  { lang: "pl", name: "Polish", text: "Zażółć gęślą jaźń." },
  { lang: "tr", name: "Turkish", text: "Pijamalı hasta yağız şoföre çabucak güvendi." },
  { lang: "vi", name: "Vietnamese", text: "Tiếng Việt có sáu thanh điệu và nhiều dấu." },
  { lang: "el", name: "Greek", text: "Ξεσκεπάζω την ψυχοφθόρα βδελυγμία." },
  { lang: "uk", name: "Ukrainian", text: "Щастям б’єш жах їх глицевій фон й ґедзь пріч." },
  { lang: "ru", name: "Russian", text: "Съешь же ещё этих мягких французских булок." },
];

/** A sentence per language in the given family (the docs' Languages page). */
export function LanguageSamples({ family }: { family: FamilySlug }) {
  return (
    <dl className="mt-5 divide-y divide-line border-y border-line">
      {LANGUAGES.map((language) => (
        <div key={language.lang} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4">
          <dt className="text-small text-fg-muted">{language.name}</dt>
          <dd lang={language.lang} className={cn("text-body-lg text-fg wrap-anywhere", FAMILIES[family].className)}>
            {language.text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
