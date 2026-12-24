// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { focusFieldWithKeyboardOnly } from "@/lib/keyboard";

function openEvent() {
  const dialog = document.createElement("div");
  dialog.tabIndex = -1;
  document.body.append(dialog);
  const event = new Event("focusScope.autoFocusOnMount", { cancelable: true });
  dialog.addEventListener(event.type, focusFieldWithKeyboardOnly);
  dialog.dispatchEvent(event);
  return { dialog, event };
}

describe("focusFieldWithKeyboardOnly", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    delete document.documentElement.dataset.kbd;
  });

  it("keeps the field focus on devices with a keyboard", () => {
    document.documentElement.dataset.kbd = "mac";
    const { event } = openEvent();
    expect(event.defaultPrevented).toBe(false);
  });

  it("focuses the dialog itself on touch-only devices, so the on-screen keyboard stays closed", () => {
    document.documentElement.dataset.kbd = "none";
    const { dialog, event } = openEvent();
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(dialog);
  });
});
