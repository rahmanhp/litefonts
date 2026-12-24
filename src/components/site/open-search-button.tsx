"use client";

import { MagnifyingStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { openSearch } from "./site-search";

/** A button that opens the site search dialog (the 404 page). */
export function OpenSearchButton({ label }: { label: string }) {
  return (
    <Button variant="secondary" size="lg" onClick={openSearch}>
      <MagnifyingStrokeIcon aria-hidden="true" />
      {label}
    </Button>
  );
}
