import { Badge } from "@liteds/react/badge";
import type { ReactNode } from "react";
import { ARTICLE, EDITOR, INVOICE } from "@/content/font-pages";
import type { FamilySlug } from "@/lib/fonts";

/**
 * Each font doing its job, for the preview of its page. They lay out by the room they get (`@container`), so the device
 * tabs change them; `data-part` marks what the preview explains (`FONT_PAGES`).
 */

const CARD = "w-full max-w-160 rounded-xl border border-line bg-bg text-fg shadow-sm";

function Invoice() {
  const t = INVOICE;
  const number = "text-right tabular-nums";
  return (
    <div className={`${CARD} flex flex-col gap-5 p-5 font-sans text-small @sm:p-8`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p data-part="title" className="text-[1.5rem] leading-8 font-semibold">
          {t.title}
        </p>
        <Badge data-part="badge" variant="secondary" className="bg-primary-subtle text-link">
          {t.badge}
        </Badge>
      </div>
      <p>
        <span data-part="text">{t.to}</span>
      </p>
      <table className="w-full text-left">
        <thead className="text-caption text-fg-muted">
          <tr>
            {t.head.map((label, i) => (
              <th key={label} scope="col" className={`py-2 font-medium ${i ? "text-right" : ""}`}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line border-y border-line">
          {t.rows.map(([item, hours, amount], row) => (
            <tr key={item}>
              <td className="py-3">{item}</td>
              <td className={`py-3 ${number}`}>{hours}</td>
              <td className={`py-3 ${number}`}>
                <span data-part={row === 0 ? "numbers" : undefined}>{amount}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="flex items-baseline justify-between">
        <span>{t.total[0]}</span>
        <span data-part="total" className="text-[1.25rem] leading-7 font-bold tabular-nums">
          {t.total[1]}
        </span>
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <em data-part="note" className="text-fg-muted">
          {t.note}
        </em>
        <span data-part="button" className="inline-flex h-9 items-center rounded-md bg-primary px-4 font-medium text-primary-fg">
          {t.button}
        </span>
      </div>
    </div>
  );
}

function Editor() {
  const t = EDITOR;
  const line = "block whitespace-pre";
  return (
    <div className={`${CARD} overflow-hidden font-mono text-code`}>
      <p className="border-b border-line bg-surface px-4 py-2.5 text-caption font-medium">
        <span data-part="tab">{t.file}</span>
      </p>
      {/* A narrow screen scrolls the code sideways, like an editor does. */}
      <pre tabIndex={0} className="overflow-x-auto p-4 font-mono leading-6 focus-visible:-outline-offset-2">
        <span className={line}>
          <em data-part="comment" className="text-fg-muted">
            {t.comment}
          </em>
        </span>
        <span className={line}>
          <span className="text-link">{t.signature[0]}</span>
          <span data-part="name" className="font-semibold">
            {t.signature[1]}
          </span>
          {t.signature[2]}
        </span>
        <span data-part="code" className="block w-max">
          {t.lines.map((text) => (
            <span key={text} className={line}>
              {text}
            </span>
          ))}
        </span>
      </pre>
      <div className="border-t border-line px-4 py-3">
        <p className="text-caption font-medium text-fg-muted">{t.log}</p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {t.requests.map(([time, id, status, took], row) => (
            <li key={id} className="flex flex-wrap items-baseline gap-x-4">
              <span data-part={row === 0 ? "time" : undefined} className="text-caption text-fg-muted">
                {time}
              </span>
              <span data-part={row === 0 ? "id" : undefined} className="font-medium">
                {id}
              </span>
              <span className={status === "200" ? "text-success" : "text-danger"}>{status}</span>
              <span className="ml-auto hidden text-fg-muted @sm:inline">{took}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Article() {
  const t = ARTICLE;
  return (
    <div className={`${CARD} flex flex-col gap-5 p-5 font-serif @sm:p-10`}>
      <p className="text-small font-medium text-link [font-variant-caps:small-caps]">
        <span data-part="kicker">{t.kicker}</span>
      </p>
      <p data-part="title" className="text-[1.75rem] leading-[1.2] font-semibold text-balance @sm:text-[2.25rem]">
        {t.title}
      </p>
      <p data-part="lead" className="text-[1.25rem] leading-7 text-pretty text-fg-muted italic">
        {t.lead}
      </p>
      <p data-part="text" className="text-[1.125rem] leading-7 text-pretty">
        {t.text[0]}
        <span data-part="numbers" className="oldstyle-nums">
          {t.text[1]}
        </span>
        {t.text[2]}
      </p>
      <p data-part="quote" className="border-l-2 border-primary pl-5 text-[1.25rem] leading-8 font-medium text-pretty italic @sm:text-[1.5rem]">
        {t.quote}
      </p>
    </div>
  );
}

export const FONT_PREVIEWS: Record<FamilySlug, () => ReactNode> = { sans: Invoice, mono: Editor, serif: Article };
