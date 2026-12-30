/**
 * The docs page as Markdown, for "Copy page": read from the page itself, so every page has it and none gets bigger. The
 * live parts (previews, menus, buttons) are left out; `code` stands in for the preview at the top.
 */
export function pageMarkdown(main: HTMLElement, { code, url }: { code: string; url: string }) {
  const blocks: string[] = [];
  const add = (text: string) => text.trim() && blocks.push(text.trim());
  const visit = (node: Element) => {
    if (node.matches("nav, header nav, button, svg, script, style, [data-md=skip], [aria-hidden=true], [inert], [role=tablist], [hidden]")) return;
    if (node.matches("[data-md=preview]")) return void add(fence(code));
    switch (node.tagName) {
      case "H1":
      case "H2":
      case "H3":
        return void add(`${"#".repeat(Number(node.tagName[1]))} ${inline(node)}`);
      case "PRE":
        return void add(fence(node.textContent ?? ""));
      case "TABLE":
        return void add(table(node as HTMLTableElement));
      case "UL":
      case "OL": {
        const items = [...node.children].map((item, i) => `${node.tagName === "OL" ? `${i + 1}.` : "-"} ${inline(item)}`);
        return void add(items.join("\n"));
      }
      case "P":
      case "FIGCAPTION":
        return void add(inline(node));
    }
    for (const child of node.children) visit(child);
  };
  visit(main);
  return `${blocks.join("\n\n")}\n\nSource: ${url}\n`;
}

const fence = (code: string) => `\`\`\`\n${code.trimEnd()}\n\`\`\``;

function table(node: HTMLTableElement) {
  const rows = [...node.rows].map((row) => [...row.cells].map((cell) => inline(cell).replace(/\|/g, "\\|")));
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [line(rows[0]), line(rows[0].map(() => "---")), ...rows.slice(1).map(line)].join("\n");
}

/** The text of an element with its links, code and bold text. */
function inline(node: Node): string {
  const text = [...node.childNodes]
    .map((child) => {
      if (child.nodeType === Node.TEXT_NODE) return child.textContent ?? "";
      if (!(child instanceof HTMLElement) || child.matches("button, svg, [aria-hidden=true], [data-md=skip], .sr-only")) return "";
      const inside = inline(child);
      if (!inside) return "";
      if (child.matches("code, kbd")) return `\`${inside}\``;
      if (child.matches("strong, b")) return `**${inside}**`;
      if (child instanceof HTMLAnchorElement) return child.getAttribute("href")?.startsWith("#") ? "" : `[${inside}](${child.href})`;
      return child.matches("div, p, li, span.flex") ? ` ${inside} ` : inside;
    })
    .join("");
  return text.replace(/\s+/g, " ").trim();
}
