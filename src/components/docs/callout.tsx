import { Alert, AlertDescription, AlertTitle } from "@liteds/react/alert";
import type { ReactNode } from "react";

/** Figma docs `Callout`: the Alert component, read as a note (it is part of the page, not a live message). */
export function Callout({ tone = "info", title, children }: { tone?: "info" | "success" | "warning"; title: string; children: ReactNode }) {
  return (
    <Alert tone={tone} role="note" className="mt-5 rounded-lg px-5 py-4">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="mt-0.5 [&>p]:mt-0 [&>p]:text-small">{children}</AlertDescription>
    </Alert>
  );
}
