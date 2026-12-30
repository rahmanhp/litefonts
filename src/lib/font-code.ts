import { FONT_PAGES, type SampleText } from "@/content/font-pages";
import { FAMILIES, type FamilySlug, WEIGHTS } from "./fonts";
import type { PlatformId } from "./platforms";
import { SITE, absoluteUrl } from "./site";

/** Code of a font on each platform, as shown on its page and put into its prompt. `language` is a fence name of the docs. */
export type Snippet = { code: string; language: string };

const weightName = (weight: number) => WEIGHTS.find(({ value }) => value === weight)!.name;
/** `sans` → `Sans`. */
const Name = (family: FamilySlug) => family[0]!.toUpperCase() + family.slice(1);

/** How to add the package. */
export const installSnippet: Record<PlatformId, Snippet> = {
  web: { language: "bash", code: `npm install ${SITE.package}` },
  apple: { language: "swift", code: `.package(url: "${SITE.repo}", from: "${SITE.version}")` },
  android: { language: "gradle", code: `implementation("io.github.rahmanhp:liteds-fonts:${SITE.version}")` },
  windows: { language: "powershell", code: "dotnet add package LiteDS.Fonts" },
  "react-native": { language: "bash", code: "npx expo install @liteds/fonts-react-native expo-font" },
};

/** The name of a static file and of the font in React Native: `LiteSans-SemiBoldItalic`, `LiteSans-Italic`. */
const nativeName = (family: FamilySlug, weight: number, italic = false) => `Lite${Name(family)}-${italic && weight === 400 ? "" : weightName(weight)}${italic ? "Italic" : ""}`;

/** The shortest way to use the font once the package is there. */
export function usageSnippet(family: FamilySlug): Record<PlatformId, Snippet> {
  const { name } = FAMILIES[family];
  const { selector, fallback, samples } = FONT_PAGES[family];
  const { text, size } = samples[0]!;
  return {
    web: { language: "css", code: `@import "${SITE.package}/${family}.css";\n\n${selector} {\n  font-family: "${name}", ${fallback};\n}` },
    apple: { language: "swift", code: `import LiteDSFonts\n\nText("${text}").font(.lite${Name(family)}(size: ${size}))` },
    android: { language: "kotlin", code: `import liteds.fonts.LiteFonts\n\nText("${text}", fontFamily = LiteFonts.${Name(family)})` },
    windows: { language: "xaml", code: `<TextBlock Text="${text}" FontFamily="{StaticResource Lite${Name(family)}}" />` },
    "react-native": {
      language: "react-native",
      code: `import { lite${Name(family)} } from "@liteds/fonts-react-native/${family}";\n\nconst [loaded] = useFonts(lite${Name(family)});\n\n<Text style={{ fontFamily: "${nativeName(family, 400)}" }}>${text}</Text>`,
    },
  };
}

const FEATURE_CSS: Record<string, string> = { tnum: "font-variant-numeric: tabular-nums;", onum: "font-variant-numeric: oldstyle-nums;" };

function cssRule({ css, size, weight, italic, features = [] }: SampleText, family: FamilySlug) {
  const lines = [`font: ${italic ? "italic " : ""}${weight} ${size / 16}rem/1.4 "${FAMILIES[family].name}", ${FONT_PAGES[family].fallback};`, ...features.map((feature) => FEATURE_CSS[feature]!)];
  return `.${css} {\n${lines.map((line) => `  ${line}`).join("\n")}\n}`;
}

/** The texts of the preview, for the Code tab and "Copy code". */
export function previewSnippet(family: FamilySlug): Record<PlatformId, Snippet> {
  const { samples } = FONT_PAGES[family];
  const each = (line: (sample: SampleText) => string) => samples.map(line).join("\n");
  const swift = ({ text, size, weight, italic }: SampleText) =>
    `      Text("${text}").font(.lite${Name(family)}(size: ${size}${weight === 400 ? "" : `, weight: .${weightName(weight).toLowerCase()}`}${italic ? ", italic: true" : ""}))`;
  const kotlin = ({ text, size, weight, italic }: SampleText) =>
    `        Text("${text}", fontFamily = LiteFonts.${Name(family)}, fontSize = ${size}.sp${weight === 400 ? "" : `, fontWeight = FontWeight.${weightName(weight)}`}${italic ? ", fontStyle = FontStyle.Italic" : ""})`;
  const xaml = ({ text, size, weight, italic }: SampleText) =>
    `    <TextBlock Text="${text}" FontFamily="{StaticResource Lite${Name(family)}}" FontSize="${size}"${weight === 400 ? "" : ` FontWeight="${weightName(weight)}"`}${italic ? ' FontStyle="Italic"' : ""} />`;
  const native = ({ text, size, weight, italic }: SampleText) => `      <Text style={{ fontFamily: "${nativeName(family, weight, italic)}", fontSize: ${size} }}>${text}</Text>`;
  const imports = [
    "import androidx.compose.foundation.layout.Column",
    "import androidx.compose.material3.Text",
    "import androidx.compose.runtime.Composable",
    ...(samples.some(({ italic }) => italic) ? ["import androidx.compose.ui.text.font.FontStyle"] : []),
    ...(samples.some(({ weight }) => weight !== 400) ? ["import androidx.compose.ui.text.font.FontWeight"] : []),
    "import androidx.compose.ui.unit.sp",
    "import liteds.fonts.LiteFonts",
  ];
  return {
    web: { language: "css", code: `@import "${SITE.package}/${family}.css";\n\n${samples.map((sample) => cssRule(sample, family)).join("\n\n")}` },
    apple: {
      language: "swift",
      code: `import LiteDSFonts\nimport SwiftUI\n\nstruct Example: View {\n  var body: some View {\n    VStack(alignment: .leading) {\n${each(swift)}\n    }\n  }\n}`,
    },
    android: { language: "kotlin", code: `${imports.join("\n")}\n\n@Composable\nfun Example() {\n    Column {\n${each(kotlin)}\n    }\n}` },
    windows: { language: "xaml", code: `<StackPanel>\n${each(xaml)}\n</StackPanel>` },
    "react-native": {
      language: "react-native",
      code: `import { lite${Name(family)} } from "@liteds/fonts-react-native/${family}";\nimport { useFonts } from "expo-font";\nimport { Text, View } from "react-native";\n\nexport function Example() {\n  const [loaded] = useFonts(lite${Name(family)});\n  if (!loaded) return null;\n  return (\n    <View>\n${each(native)}\n    </View>\n  );\n}`,
    },
  };
}

const PROJECT: Record<PlatformId, string> = { web: "website", apple: "Apple app (SwiftUI)", android: "Android app (Jetpack Compose)", windows: "Windows app (WinUI 3)", "react-native": "React Native app" };
const ADD: Record<PlatformId, string> = {
  web: `From the project root, run: ${installSnippet.web.code}`,
  apple: `Add the Swift package ${SITE.repo} with its product LiteDSFonts, if it is not there yet.`,
  android: `Add the Gradle dependency io.github.rahmanhp:liteds-fonts:${SITE.version}, if it is not there yet.`,
  windows: "Add the NuGet package LiteDS.Fonts, if it is not there yet, and merge LiteFontResources in App.xaml.",
  "react-native": `Run: ${installSnippet["react-native"].code}`,
};

/** What "Copy prompt" copies: short steps an AI agent can follow without the page. */
export function promptFor(family: FamilySlug, platform: PlatformId) {
  const { name } = FAMILIES[family];
  return [
    `Use ${name} in my ${PROJECT[platform]}.`,
    [`1. ${ADD[platform]}\n   How to set it up: ${absoluteUrl(`/setup/${platform}`)}`, "2. Load it as in the example below.", `3. Set ${FONT_PAGES[family].role} in ${name}. Leave the other fonts as they are.`].join("\n"),
    "Use weights from 200 to 800 and the real italic. Never let the platform slant or thicken the letters.",
    `Example:\n${usageSnippet(family)[platform].code}`,
    `Docs: ${absoluteUrl(`/${family}`)}`,
  ].join("\n\n");
}
