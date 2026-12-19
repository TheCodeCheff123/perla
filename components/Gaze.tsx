"use client";
import { useEffect } from "react";

// Every pearl leans toward the cursor.
export function Gaze() {
  useEffect(() => {
    let raf = 0, px = 0, py = 0;
    const tick = () => {
      raf = 0;
      document.querySelectorAll<SVGElement>(".mascot, .logo .clam").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const dx = px - r.left - r.width / 2, dy = py - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
        el.style.setProperty("--lx", ((dx / d) * 9 * k).toFixed(2)); el.style.setProperty("--ly", ((dy / d) * 4 * k).toFixed(2));
      });
    };
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; raf ||= requestAnimationFrame(tick); };
    addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return null;
}
