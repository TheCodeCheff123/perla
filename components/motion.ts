"use client";
import { useEffect, useRef } from "react";

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
// Progress of `p` through the slice from a to b, eased at both ends.
export const slice = (p: number, a: number, b: number) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };

type Steps = {
  stops: number[]; // progress to rest at, one per step; the first is shown on arrival
  ms: number[]; // how long it takes to reach each stop
  rest: number; // the still picture for people who prefer reduced motion
  intro?: number; // start here and play to the first stop without scrolling, once the section has arrived
  backTo?: number; // step to land on when scrolling up into the section (default: the last)
  after?: string; // selector to continue to once the last step has played
};

// Drives a sticky section in steps. One scroll gesture plays one step at its own pace, however hard you scroll.
// The section is 100svh tall plus 70svh for each extra step, and holds one `.stop` marker per step for touch snapping.
export function useSteps<T extends HTMLElement>(draw: (el: T, p: number, enter: number) => void, steps: Steps) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current!, { stops, ms, rest, intro, backTo, after } = steps, last = stops.length - 1;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(el, rest, 1); return; }
    let raf = 0, p = intro ?? stops[0], waiting = intro !== undefined, playing = false, rewound = false, from = p, step = 0, began = 0, span = 0, inView = false;
    let inside = false, lock = 0, seen = 0, prev = 0;

    const room = () => (el.offsetHeight - innerHeight) / last;
    const tick = (now: number) => {
      raf = 0;
      const box = el.getBoundingClientRect();
      let goal = clamp(Math.round(-box.top / room()), 0, last);
      // An intro rewinds whenever the section is off screen, above or below, so it starts over on every visit.
      if (intro !== undefined) {
        const passed = box.bottom < 8; // the next section overlaps by a pixel
        if (passed || (step === 0 && box.top >= innerHeight)) { p = intro; step = 0; waiting = true; playing = false; rewound = passed; }
        if (goal === 0) rewound = false;
        if (rewound) goal = 0;
      }
      if (goal !== step) { from = p; span = ms[goal < step ? goal + 1 : goal]; step = goal; began = now; waiting = playing = false; }
      if (waiting && box.top < innerHeight * 0.3 && box.bottom > innerHeight * 0.7) { waiting = false; playing = true; from = p; span = ms[0]; began = now; }
      const moving = p !== stops[step] && !waiting;
      if (moving) {
        const t = clamp((now - began) / span);
        p = t === 1 ? stops[step] : from + (stops[step] - from) * (playing ? t : 0.5 - Math.cos(t * Math.PI) / 2);
      }
      // Scrolling on before the last step ends finishes it on the way out.
      const left = step === last ? clamp((innerHeight - box.bottom) / (innerHeight * 0.25)) : 0;
      draw(el, p + (stops[last] - p) * left, clamp(1 - box.top / innerHeight));
      if (moving && p === stops[last] && after && Math.abs(box.bottom - innerHeight) < innerHeight * 0.5) {
        const next = document.querySelector(after)!;
        scrollTo({ top: next.getBoundingClientRect().top + scrollY, behavior: "instant" });
      }
      if (p !== stops[step] && !waiting && inView) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && inView) raf = requestAnimationFrame(tick); };

    const go = (i: number, wait: number) => {
      lock = performance.now() + wait;
      scrollTo({ top: el.getBoundingClientRect().top + scrollY + i * room(), behavior: "instant" });
    };
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || !e.deltaY || document.documentElement.classList.contains("locked")) return;
      const now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1), size = Math.abs(dy);
      // Trackpads keep sending ever smaller events after the fingers lift. Those are not a new scroll.
      const gap = now - seen, fresh = gap > 140 || size > prev + 2 || (size >= 20 && size >= prev);
      seen = now; prev = size;
      const { top, bottom } = el.getBoundingClientRect(), pinned = top <= 2 && bottom >= innerHeight - 2;
      const arriving = dy > 0 ? top > 2 && dy >= top : bottom < innerHeight - 2 && bottom - dy >= innerHeight;
      if (!pinned && !arriving) { inside = false; return; }
      // Already resting here when a new scroll begins: it counts as a step.
      if (pinned && gap > 300) inside = true;
      if (!inside) {
        // Moving out of the section again is not an arrival.
        if (pinned && (dy > 0 ? bottom <= innerHeight + 2 : top >= -2)) return;
        inside = true; e.preventDefault(); go(dy > 0 ? 0 : backTo ?? last, 700); return;
      }
      const at = clamp(Math.round(-top / room()), 0, last), next = at + Math.sign(dy);
      if (now < lock || !fresh) { e.preventDefault(); return; }
      if (next < 0 || next > last) return;
      e.preventDefault(); go(next, ms[Math.max(at, next)] * (next === last && after ? 1.05 : 0.75));
    };

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }, { rootMargin: "30% 0px" });
    draw(el, p, 1); io.observe(el);
    addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake); addEventListener("wheel", wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("scroll", wake); removeEventListener("resize", wake); removeEventListener("wheel", wheel); };
  }, [draw, steps]);
  return ref;
}

export const FRAMES = 32;
let frames: HTMLImageElement[] | null = null;
// The rendered clam, closed (0) to open (31). Loaded once and shared.
export function clamFrames() {
  return (frames ??= Array.from({ length: FRAMES }, (_, i) => { const im = new Image(); im.src = `/art/clam-${String(i).padStart(2, "0")}.webp`; return im; }));
}
