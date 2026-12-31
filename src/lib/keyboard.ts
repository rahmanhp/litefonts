/**
 * Runs before the first paint (inline in <head>) and sets `data-kbd` on <html>: `mac` (⌘ shortcuts) or `ctrl` when the
 * device has a keyboard, `none` on touch-only devices (phones, tablets without a keyboard), where shortcut hints hide.
 * A fine primary pointer that can hover means a computer or a tablet with a trackpad keyboard (not the `any-` queries:
 * some phones report a fine pointer for their stylus); pressing Tab or a modifier key (virtual keyboards have neither)
 * also counts, for tablets with a keyboard but no trackpad. A touch turns it back to `none`, since some phones report a fine
 * pointer that can hover; the next mouse press or key brings the hints back. The `kbd`, `kbd-mac` and `kbd-ctrl` CSS variants
 * (globals.css) read it, so the server render fits every device and nothing flashes.
 */
export const KEYBOARD_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"",mac=/mac|iphone|ipad|ipod/i.test(p)||/Mac OS X/.test(n.userAgent),m=matchMedia("(hover: hover) and (pointer: fine)"),k=false,t=false,s=function(){d.dataset.kbd=(m.matches&&!t)||k?(mac?"mac":"ctrl"):"none"};s();m.addEventListener("change",s);addEventListener("keydown",function(e){if(!k&&(e.key==="Tab"||e.metaKey||e.ctrlKey||e.altKey)){k=true;s()}},true);addEventListener("pointerdown",function(e){t=e.pointerType!=="mouse";if(t)k=false;s()},true)}catch(e){}})()`;

/** `onOpenAutoFocus` that puts the focus on the dialog or drawer itself: Tab goes on from there, and no field opens the on-screen keyboard. */
export function focusDialog(event: Event) {
  event.preventDefault();
  (event.target as HTMLElement | null)?.focus({ preventScroll: true });
}

/**
 * `onOpenAutoFocus` for a dialog that is there to type in, such as the search. With a keyboard its field is focused as
 * usual. On touch (`data-kbd="none"`) the dialog is, so the on-screen keyboard does not cover half of a short screen and the
 * page does not shift under it; a tap on the field opens the keyboard.
 */
export function focusFieldWithKeyboardOnly(event: Event) {
  if (document.documentElement.dataset.kbd === "none") focusDialog(event);
}
