/** Storage key of the theme picked in the header; with none saved, Light and Dark follow the system. */
export const THEME_KEY = "liteds:theme";

/** Runs before the first paint (inline in <head>) so a saved theme never flashes the other one. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * Keeps the SVG favicon on the site's theme (the one picked in the header, else the system's): Light shows the dark
 * mark (`/favicon-light.svg`), Dark the light one. Runs inline in <head> and follows later theme changes
 * and head updates on client navigation.
 */
export const FAVICON_SCRIPT = `(function(){try{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),s=function(){var k=d.dataset.theme?d.dataset.theme==="dark":m.matches;document.querySelectorAll('link[rel~="icon"][type="image/svg+xml"]').forEach(function(l){l.removeAttribute("media");l.href=k?"/favicon-dark.svg":"/favicon-light.svg"})};s();document.addEventListener("DOMContentLoaded",s);m.addEventListener("change",s);new MutationObserver(s).observe(d,{attributes:true,attributeFilter:["data-theme"]});new MutationObserver(s).observe(document.head,{childList:true})}catch(e){}})()`;

/**
 * Applies a theme change with every transition switched off for that frame, so colors swap at once instead of
 * animating (hover and press transitions would otherwise fade the whole page between themes).
 */
export function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  change();
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

/** Whether the page shows Dark now: the theme picked in the header, or the system setting when none is saved. */
export function isDarkTheme() {
  const picked = document.documentElement.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}
