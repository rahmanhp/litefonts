import type { FamilySlug } from "./fonts";

/** The ZIP of one family, or of all three; `scripts/build-downloads.ts` makes them before each build. */
export const zipName = (family?: FamilySlug) => `lite-${family ?? "fonts"}.zip`;
export const zipHref = (family?: FamilySlug) => `/downloads/${zipName(family)}`;
