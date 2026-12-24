import { en as copy } from "@/content/en";
import type { FamilySlug } from "@/lib/fonts";

type FeatureCopy = { title: string; text: string; sample: string };

/** Name, use and sample of an OpenType feature; `ss01` means something else in Lite Mono. */
export function featureCopy(family: FamilySlug, feature: string): FeatureCopy {
  if (family === "mono" && feature === "ss01") return copy.features.monoSs01;
  return copy.features[feature as Exclude<keyof typeof copy.features, "off" | "on">];
}
