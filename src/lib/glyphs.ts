import "server-only";
import data from "@/data/glyphs.json";
import type { Face, FamilySlug, FontStyle } from "./fonts";

// Server only: the characters and names of every family are large, so pages pass on just the part they show.

export function getFace(family: FamilySlug, style: FontStyle): Face {
  return (data.faces as Record<string, Face>)[`lite-${family}-${style}`]!;
}

/** "LATIN CAPITAL LETTER R" as "latin capital letter R": lowercase, but a Latin capital keeps its case. */
export const readableName = (name: string) => name.toLowerCase().replace(/(?<=latin capital (?:ligature|letter) )[a-z]{1,2}\b/, (letter) => letter.toUpperCase());

/** Readable Unicode names of the characters in `chars`, for screen readers and the viewer. */
export function getNames(chars: string): Record<string, string> {
  const names = data.names as Record<string, string>;
  return Object.fromEntries([...chars].map((char) => [char, readableName(names[char] ?? "")]));
}

export const characterCount = (family: FamilySlug) => [...getFace(family, "normal").chars].length;
