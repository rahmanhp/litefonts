"use client";

import { useEffect, useRef } from "react";

/** How long a bar stays after the last scroll, in ms. */
const STAY = 900;
/** A scroll counts as made by the visitor this long after the last key, wheel or press: demos also scroll by themselves. */
const BY_HAND = 1500;
/** Space between a bar and the ends of its area, and the shortest a bar gets, in px. */
const GAP = 2;
const SHORTEST = 24;
/** How close to the edge of the window the pointer shows the bar of the page, in px. */
const EDGE = 16;

/** Areas with a bar of their own (Scroll Area), or that hide it on purpose, such as Carousel. */
const OWN = '[data-radix-scroll-area-viewport], [class*="scrollbar-width:none"]';

type Axis = "x" | "y";
const SIDES = {
  x: { size: "clientWidth", full: "scrollWidth", at: "scrollLeft", overflow: "overflowX" },
  y: { size: "clientHeight", full: "scrollHeight", at: "scrollTop", overflow: "overflowY" },
} as const;

function scrolls(element: Element, axis: Axis) {
  const { size, full, overflow } = SIDES[axis];
  if (element[full] - element[size] <= 1) return false;
  const value = getComputedStyle(element)[overflow];
  // The page itself scrolls without `overflow: auto`.
  return element === document.scrollingElement ? value !== "hidden" && value !== "clip" : value === "auto" || value === "scroll";
}

/**
 * The scroll bars of the site, for every area that scrolls (`globals.css` hides those of the browser). A bar floats over
 * the content, so it takes no room and nothing changes its width. It shows while something scrolls or the pointer is over
 * the area, and can be dragged. The areas themselves stay native: wheel, touch and keys work as always.
 */
export function ScrollBars() {
  const x = useRef<HTMLDivElement>(null);
  const y = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bars = { x: x.current!, y: y.current! };
    const root = document.scrollingElement!;
    let hovered: Element | null = null;
    let scrolled: Element | null = null;
    let shown: Element | null = null;
    let over: EventTarget | null = null;
    let input = 0;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let drag: { axis: Axis; from: number; start: number; perPixel: number } | null = null;

    const place = (axis: Axis, on: boolean) => {
      const bar = bars[axis];
      const area = shown;
      if (!on || !area?.isConnected || !scrolls(area, axis)) return void bar.removeAttribute("data-on");
      const { size, full, at } = SIDES[axis];
      const box = area.getBoundingClientRect();
      const [left, top] = area === root ? [0, 0] : [box.left + area.clientLeft, box.top + area.clientTop];
      const track = area[size] - 2 * GAP;
      const length = Math.max(Math.min(SHORTEST, track), (track * area[size]) / area[full]);
      const start = GAP + ((track - length) * area[at]) / (area[full] - area[size]);
      const thick = bar[axis === "y" ? "offsetWidth" : "offsetHeight"];
      const [barX, barY] = axis === "y" ? [left + area.clientWidth - thick, top + start] : [left + start, top + area.clientHeight - thick];
      // The middle of the bar must be on its area: not under the header, a dialog or the edge of an outer area.
      const [midX, midY] = axis === "y" ? [barX + thick / 2, barY + length / 2] : [barX + length / 2, barY + thick / 2];
      const front = document.elementsFromPoint(midX, midY).find((element) => element !== bars.x && element !== bars.y);
      if (!drag && area !== root && !(front && area.contains(front))) return void bar.removeAttribute("data-on");
      bar.style[axis === "y" ? "height" : "width"] = `${length}px`;
      bar.style.transform = `translate(${barX}px, ${barY}px)`;
      // A preview can have a theme of its own.
      bar.style.color = getComputedStyle(area).getPropertyValue("--color-fg");
      bar.dataset.on = "";
    };
    const draw = () => {
      frame = 0;
      const next = drag ? shown : (scrolled ?? hovered);
      if (next) shown = next;
      place("x", next !== null);
      place("y", next !== null);
    };
    const update = () => {
      frame ||= requestAnimationFrame(draw);
    };

    const onInput = () => {
      input = performance.now();
      // What a key or a press opens or closes changes the length of the area.
      update();
    };
    const onScroll = (event: Event) => {
      const area = event.target === document ? root : (event.target as Element);
      const byHand = drag !== null || performance.now() - input < BY_HAND || scrolled === area;
      if (byHand && !area.closest(OWN)) {
        scrolled = area;
        clearTimeout(timer);
        timer = setTimeout(() => {
          scrolled = null;
          update();
        }, STAY);
      }
      update();
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || drag) return;
      if (event.target === bars.x || event.target === bars.y) return;
      const edge = event.clientX > window.innerWidth - EDGE;
      if (event.target === over && hovered !== root && !edge) return;
      over = event.target;
      let area = event.target instanceof Element ? event.target : null;
      while (area && area !== root && !scrolls(area, "x") && !scrolls(area, "y")) area = area.parentElement;
      hovered = area && area !== root && !area.closest(OWN) ? area : edge ? root : null;
      update();
    };
    const onLeave = () => {
      hovered = over = null;
      update();
    };

    const stops = (["x", "y"] as const).map((axis) => {
      const bar = bars[axis];
      const point = (event: PointerEvent) => (axis === "y" ? event.clientY : event.clientX);
      const down = (event: PointerEvent) => {
        if (!shown || event.button !== 0) return;
        // An open menu or dialog takes a press outside of it as "close", and a press moves the focus.
        event.stopPropagation();
        event.preventDefault();
        const { size, full, at } = SIDES[axis];
        const length = bar[axis === "y" ? "offsetHeight" : "offsetWidth"];
        drag = { axis, from: point(event), start: shown[at], perPixel: (shown[full] - shown[size]) / Math.max(1, shown[size] - 2 * GAP - length) };
        bar.setPointerCapture(event.pointerId);
      };
      const move = (event: PointerEvent) => {
        if (drag?.axis !== axis || !shown) return;
        const to = drag.start + (point(event) - drag.from) * drag.perPixel;
        shown.scrollTo({ [axis === "y" ? "top" : "left"]: to, behavior: "instant" });
      };
      const up = () => {
        drag = null;
        update();
      };
      const wheel = (event: WheelEvent) => {
        // The page scrolls on its own: the bar is a part of it.
        if (shown === root || !shown) return;
        event.preventDefault();
        shown.scrollBy({ left: event.deltaX, top: event.deltaY, behavior: "instant" });
      };
      bar.addEventListener("pointerdown", down);
      bar.addEventListener("pointermove", move);
      bar.addEventListener("lostpointercapture", up);
      bar.addEventListener("wheel", wheel, { passive: false });
      return () => {
        bar.removeEventListener("pointerdown", down);
        bar.removeEventListener("pointermove", move);
        bar.removeEventListener("lostpointercapture", up);
        bar.removeEventListener("wheel", wheel);
      };
    });

    const quiet = { capture: true, passive: true } as const;
    const inputs = ["wheel", "touchmove", "keydown", "pointerdown", "pointerup"] as const;
    for (const name of inputs) document.addEventListener(name, onInput, quiet);
    document.addEventListener("scroll", onScroll, quiet);
    document.addEventListener("pointermove", onMove, quiet);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      for (const stop of stops) stop();
      for (const name of inputs) document.removeEventListener(name, onInput, quiet);
      document.removeEventListener("scroll", onScroll, quiet);
      document.removeEventListener("pointermove", onMove, quiet);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <>
      <div ref={x} aria-hidden="true" data-scroll-bar="x" />
      <div ref={y} aria-hidden="true" data-scroll-bar="y" />
    </>
  );
}
