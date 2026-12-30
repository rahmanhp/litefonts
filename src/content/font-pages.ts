import type { FamilySlug } from "@/lib/fonts";
import type { PlatformId } from "@/lib/platforms";

/** Copy of the font pages: the devices of the preview, the texts in it and what each part is, and when to use a font. */

export type PreviewPart = {
  /** The CSS selector that finds the part in the preview. */
  match: string;
  name: string;
  text: string;
};

export type PreviewDevice = {
  id: string;
  label: string;
  /** How wide the content is in px. Without it the content fills the preview. */
  width?: number;
};

export const DEVICES: Record<PlatformId, PreviewDevice[]> = {
  web: [
    { id: "desktop", label: "Desktop" },
    { id: "laptop", label: "Laptop", width: 640 },
    { id: "tablet", label: "Tablet", width: 544 },
    { id: "mobile", label: "Mobile", width: 375 },
  ],
  apple: [
    { id: "mac", label: "Mac", width: 680 },
    { id: "ipad", label: "iPad", width: 560 },
    { id: "iphone", label: "iPhone", width: 375 },
  ],
  android: [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
  windows: [
    { id: "desktop", label: "Desktop", width: 680 },
    { id: "laptop", label: "Laptop", width: 600 },
    { id: "tablet", label: "Tablet", width: 480 },
  ],
  "react-native": [
    { id: "tablet", label: "Tablet", width: 640 },
    { id: "phone", label: "Phone", width: 375 },
  ],
};

const part = (id: string, name: string, text: string): PreviewPart => ({ match: `[data-part="${id}"]`, name, text });

/** A text of the preview, written out in code on the Code tab. `css` is the class name on the web. */
export type SampleText = { css: string; text: string; size: number; weight: 400 | 500 | 600 | 700; italic?: true; features?: string[] };

type FontPage = {
  parts: PreviewPart[];
  samples: SampleText[];
  /** The selector and the fallback fonts of the web example. */
  selector: string;
  fallback: string;
  /** What the font is for in a prompt: "Set … in Lite Sans." */
  role: string;
  use: string[];
  other: { when: string; family: FamilySlug }[];
};

export const FONT_PAGES: Record<FamilySlug, FontPage> = {
  sans: {
    parts: [
      part("title", "Title", "SemiBold 600 at 24px. Round and steady, for headings and names."),
      part("badge", "Label", "Medium 500 at 12px. Stays clear in badges, tabs and buttons."),
      part("text", "Text", "Regular 400 at 14px, for everything people read in an interface."),
      part("numbers", "Tabular numbers", "Regular 400 with tnum. Every number is as wide as the next, so columns line up."),
      part("total", "Total", "Bold 700 at 20px with tnum, for the number that counts."),
      part("note", "Note", "Italic 400 at 14px, for a remark beside the facts."),
      part("button", "Button", "Medium 500 at 14px, the weight for actions."),
    ],
    samples: [
      { css: "title", text: "Invoice 1041", size: 24, weight: 600 },
      { css: "text", text: "Due in 3 days", size: 14, weight: 400 },
      { css: "total", text: "1,284.00", size: 20, weight: 700, features: ["tnum"] },
      { css: "note", text: "Thank you for your order.", size: 14, weight: 400, italic: true },
    ],
    selector: "body",
    fallback: "system-ui, sans-serif",
    role: "the interface text (body, buttons, forms, tables and headings)",
    use: ["Buttons, forms, menus and tables.", "Headlines on a landing page.", "Prices and amounts in columns, with tabular numbers."],
    other: [
      { when: "Code, IDs and logs", family: "mono" },
      { when: "Articles and other long text", family: "serif" },
    ],
  },
  mono: {
    parts: [
      part("tab", "File name", "Medium 500 at 12px, still easy to read at a small size."),
      part("comment", "Comment", "Italic 400. The real italic sets comments apart without a color of their own."),
      part("name", "Name", "SemiBold 600 marks the name of a function."),
      part("code", "Code", "Regular 400 at 14px. Every character has the same width, so code lines up."),
      part("id", "ID", "Medium 500. A slashed zero never passes for the letter O."),
      part("time", "Time", "Regular 400 at 12px. Times and statuses form straight columns by themselves."),
    ],
    samples: [
      { css: "code", text: "const total = 1284;", size: 14, weight: 400 },
      { css: "comment", text: "// Amount in cents", size: 14, weight: 400, italic: true },
      { css: "id", text: "INV-1041-B0O", size: 14, weight: 500 },
    ],
    selector: "code, pre, kbd",
    fallback: "ui-monospace, monospace",
    role: "code, IDs, keyboard keys and logs",
    use: ["Code blocks, inline code and terminals.", "IDs, keys and serial numbers, where O and 0 must not mix up.", "Logs and other data in columns."],
    other: [
      { when: "Buttons, forms and headings", family: "sans" },
      { when: "Quotes and long text", family: "serif" },
    ],
  },
  serif: {
    parts: [
      part("kicker", "Small caps", "Medium 500 with smcp. Lowercase letters become small capitals."),
      part("title", "Headline", "SemiBold 600 at 36px. The optical size gives large text more contrast."),
      part("lead", "Lead", "Italic 400 at 20px, a soft start before the text."),
      part("text", "Text", "Regular 400 at 18px. At this size the strokes get a little sturdier by themselves."),
      part("numbers", "Old-style numbers", "Regular 400 with onum. Numbers rise and fall like the letters around them."),
      part("quote", "Quote", "Medium Italic 500 at 24px, for a line that should stand out."),
    ],
    samples: [
      { css: "headline", text: "The quiet hour", size: 36, weight: 600 },
      { css: "lead", text: "What a city sounds like before six.", size: 20, weight: 400, italic: true },
      { css: "text", text: "The first tram leaves at 4:52, almost empty.", size: 18, weight: 400, features: ["onum"] },
    ],
    selector: "article",
    fallback: "Georgia, serif",
    role: "articles and other long text",
    use: ["Articles, documentation and books.", "Quotes and introductions next to Lite Sans.", "Headlines that should feel calm and classic."],
    other: [
      { when: "Buttons, forms and tables", family: "sans" },
      { when: "Code inside an article", family: "mono" },
    ],
  },
};

/** The texts in the preview of Lite Sans: an invoice. */
export const INVOICE = {
  title: "Invoice 1041",
  badge: "Due in 3 days",
  to: "Billed to Studio Nara for the work of November.",
  head: ["Item", "Hours", "Amount"],
  rows: [
    ["Design system", "12", "1,080.00"],
    ["Icon set", "2", "180.00"],
    ["Font license", "1", "24.00"],
  ],
  total: ["Total", "1,284.00"],
  note: "Thank you for your order.",
  button: "Pay invoice",
} as const;

/** The texts in the preview of Lite Mono: a file and a log. */
export const EDITOR = {
  file: "invoice.ts",
  comment: "// Amount in cents, never a float",
  signature: ["export function ", "total", "(items: Item[]) {"],
  lines: ["  let sum = 0;", "  for (const { price, count } of items) {", "    if (count !== 0) sum += price * count;", "  }", "  return sum;", "}"],
  log: "Requests",
  requests: [
    ["09:41:07", "INV-1041-B0O", "200", "18 ms"],
    ["09:41:12", "INV-1042-C1I", "404", "7 ms"],
    ["09:42:30", "INV-1043-D8B", "200", "21 ms"],
  ],
} as const;

/** The texts in the preview of Lite Serif: an article. */
export const ARTICLE = {
  kicker: "City notes, part three",
  title: "The quiet hour before the city wakes",
  lead: "What a street sounds like when only the bakers are up.",
  text: ["The first tram leaves at ", "4:52", ", almost empty. Its driver knows the regulars by their coats: a nurse on her way home, two cooks, a man who folds his newspaper the same way every day. Nobody talks. The windows are still dark, and the only light comes from the bakery on the corner."],
  quote: "Silence is not empty here. It is full of people about to begin.",
} as const;
