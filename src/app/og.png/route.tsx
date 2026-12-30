import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { en as copy } from "@/content/en";
import { FAMILIES, FAMILY_SLUGS, type FamilySlug } from "@/lib/fonts";
import { SITE } from "@/lib/site";

/** `/og.png`, a file with an extension so a static host serves it as an image. */
export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

/** Lite tokens (Light) as hex, since the image is drawn outside the page's CSS. */
const PRIMARY = "#1955ff";
const WHITE = "#ffffff";

const font = (slug: FamilySlug) => readFile(join(process.cwd(), `packages/fonts/static/lite-${slug}-600.ttf`));

/** Share image: "Lite" in each family on the brand blue, with the address below. */
export async function GET() {
  const files = await Promise.all(FAMILY_SLUGS.map(font));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PRIMARY, color: WHITE, padding: "72px 80px", fontFamily: "Lite Sans" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>{copy.meta.ogTitle}</span>
          <span>{new URL(SITE.url).host}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          {FAMILY_SLUGS.map((slug) => (
            <span key={slug} style={{ fontFamily: FAMILIES[slug].name, fontSize: 152, lineHeight: 1, letterSpacing: slug === "mono" ? -8 : -4 }}>
              Lite
            </span>
          ))}
        </div>
        <div style={{ fontSize: 44 }}>{copy.meta.ogDescription}</div>
      </div>
    ),
    { ...size, fonts: FAMILY_SLUGS.map((slug, index) => ({ name: FAMILIES[slug].name, data: files[index]!, weight: 600 as const, style: "normal" as const })) },
  );
}
