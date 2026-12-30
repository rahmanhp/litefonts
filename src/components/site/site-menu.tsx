"use client";

import { CancelStrokeIcon, HeartStrokeIcon, MenuStrokeIcon } from "@liteds/icons-react";
import { Button } from "@liteds/react/button";
import { IconButton } from "@liteds/react/icon-button";
import { NavDrawer, NavDrawerTrigger } from "@liteds/react/nav-drawer";
import { useState } from "react";
import { en as copy } from "@/content/en";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";
import { SITE } from "@/lib/site";
import { DocsSidebar } from "./docs-sidebar";
import NextLink from "./link";

/** Up to 1024px: the header's menu button (a cross while open) opens the sidebar in a drawer, with Download and Support below it. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  return (
    <NavDrawer
      open={open}
      onOpenChange={setOpen}
      onOpenAutoFocus={focusFieldWithKeyboardOnly}
      title={copy.site.menu.title}
      className="flex flex-col"
      trigger={
        <NavDrawerTrigger asChild>
          <IconButton aria-label={open ? copy.site.menu.close : copy.site.menu.open} className="wide:hidden [&_svg]:size-5">
            {open ? <CancelStrokeIcon aria-hidden="true" /> : <MenuStrokeIcon aria-hidden="true" />}
          </IconButton>
        </NavDrawerTrigger>
      }
    >
      <DocsSidebar />
      <div className="flex shrink-0 gap-2 border-t border-line p-4 *:flex-1">
        <Button asChild>
          <NextLink href="/download">{copy.site.download}</NextLink>
        </Button>
        <Button asChild variant="secondary">
          <a href={SITE.supportUrl} target="_blank" rel="noopener">
            <HeartStrokeIcon aria-hidden="true" />
            {copy.site.footer.support}
            <span className="sr-only"> {copy.newTab}</span>
          </a>
        </Button>
      </div>
    </NavDrawer>
  );
}
