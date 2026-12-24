export const FAMILY_SLUGS = ["sans", "mono", "serif"] as const;
export type FamilySlug = (typeof FAMILY_SLUGS)[number];
export type FontStyle = "normal" | "italic";

/** Heights are in font units; every family has the same em, so sizes line up. */
export const UNITS_PER_EM = 2000;

export const WEIGHTS = [
  { value: 200, name: "ExtraLight" },
  { value: 300, name: "Light" },
  { value: 400, name: "Regular" },
  { value: 500, name: "Medium" },
  { value: 600, name: "SemiBold" },
  { value: 700, name: "Bold" },
  { value: 800, name: "ExtraBold" },
] as const;

export type Family = {
  slug: FamilySlug;
  name: string;
  /** Tailwind class of the family. */
  className: string;
  styles: FontStyle[];
  /** OpenType features to turn on by hand; their names and samples are in `en.ts`. */
  features: string[];
  basedOn: { name: string; href: string };
};

export const FAMILIES: Record<FamilySlug, Family> = {
  sans: {
    slug: "sans",
    name: "Lite Sans",
    className: "font-sans",
    styles: ["normal", "italic"],
    features: ["zero", "ss01", "ss02", "tnum"],
    basedOn: { name: "Manrope", href: "https://github.com/googlefonts/manrope" },
  },
  mono: {
    slug: "mono",
    name: "Lite Mono",
    className: "font-mono",
    styles: ["normal", "italic"],
    features: ["ss01"],
    basedOn: { name: "JetBrains Mono", href: "https://github.com/JetBrains/JetBrainsMono" },
  },
  serif: {
    slug: "serif",
    name: "Lite Serif",
    className: "font-serif",
    styles: ["normal", "italic"],
    features: ["zero", "smcp", "onum", "tnum"],
    basedOn: { name: "Literata", href: "https://github.com/googlefonts/literata" },
  },
};

/** The static files of a family, without extension, as `scripts/static.py` names them. */
export const staticFiles = ({ name, styles }: Family) =>
  styles.flatMap((style) =>
    WEIGHTS.map((weight) => {
      const italic = style === "italic";
      return `${name.replace(" ", "")}-${italic && weight.value === 400 ? "" : weight.name}${italic ? "Italic" : ""}`;
    }),
  );

/** One face (family + style) for the character viewer, from `scripts/package.py`. */
export type Face = { cap: number; x: number; chars: string; changed: string };

export const styleCount = (family: FamilySlug) => FAMILIES[family].styles.length * WEIGHTS.length;

/** `font-feature-settings` for the given features, or `undefined` when none are on. */
export function featureSettings(features: readonly string[]) {
  return features.length ? features.map((feature) => `"${feature}"`).join(", ") : undefined;
}

/** The groups of the character viewer, in menu order. */
export const CHARACTER_GROUPS = {
  basic: /[\x21-\x7e]/,
  changed: null,
  uppercase: /\p{Lu}/u,
  lowercase: /\p{Ll}/u,
  numbers: /\p{N}/u,
  punctuation: /\p{P}/u,
  symbols: /\p{S}/u,
  greek: /\p{Script=Greek}/u,
  cyrillic: /\p{Script=Cyrillic}/u,
  all: /[^]/u,
} as const;
export type CharacterGroup = keyof typeof CHARACTER_GROUPS;

export function charactersOf(face: Face, group: CharacterGroup): string[] {
  const pattern = CHARACTER_GROUPS[group];
  return pattern ? [...face.chars].filter((char) => pattern.test(char)) : [...face.changed];
}
