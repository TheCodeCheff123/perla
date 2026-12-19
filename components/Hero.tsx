"use client";
import { useEffect, useRef } from "react";
import { brand } from "./content";
import { clamFrames, FRAMES } from "./motion";

const floats = [
  { src: "coin", depth: 34 }, { src: "key", depth: 22 }, { src: "gem", depth: 28 }, { src: "lock", depth: 18 }, { src: "bluecoin", depth: 12 },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const images = clamFrames();
    let raf = 0, gone = false, shown = -1, open = 0, start = 0, mx = 0, my = 0, x = 0, y = 0, last = 0;

    const draw = (n: number) => {
      const im = images[n];
      if (n === shown || !im?.complete || !im.naturalWidth) return;
      shown = n; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0);
    };
    const tick = (now: number) => {
      raf = 0;
      if (gone) return;
      start ||= now;
      const dt = last ? now - last : 16, quick = 1 - Math.exp(-dt / 95), slow = 1 - Math.exp(-dt / 270);
      last = now;
      const h = el.offsetHeight, away = Math.min(1, Math.max(0, scrollY / h));
      // Opens once on load, then closes again as the page scrolls away.
      const t = still ? 1 : Math.min(1, Math.max(0, (now - start - 350) / 1700));
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      open += (eased * (still ? 1 : 1 - Math.min(1, away * 1.5)) - open) * (still ? 1 : quick);
      x += (mx - x) * slow; y += (my - y) * slow;
      draw(Math.round(open * (FRAMES - 1)));
      el.style.setProperty("--x", x.toFixed(4)); el.style.setProperty("--y", y.toFixed(4));
      el.style.setProperty("--away", still ? "0" : away.toFixed(4)); el.style.setProperty("--glow", open.toFixed(3));
      if (away < 1 && !still) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (raf || gone) return; last = 0; raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } };

    Promise.all(images.map((im) => im.decode().catch(() => {}))).then(() => { el.classList.add("is-ready"); wake(); });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("pointermove", move, { passive: true });
    return () => { gone = true; cancelAnimationFrame(raf); removeEventListener("scroll", wake); removeEventListener("pointermove", move); };
  }, []);

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero-card">
        <div className="hero-sky" /><div className="hero-grain" />
        <div className="hero-glow" />
        {floats.map((f) => (
          <div key={f.src} className={`float float-${f.src}`} style={{ "--d": `${f.depth}px` } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/${f.src}.webp`} alt="" width={800} height={800} />
          </div>
        ))}
        {["a", "b", "c", "d", "e"].map((s) => <svg key={s} viewBox="0 0 20 20" className={`spark spark-${s}`} aria-hidden="true"><path d="M10 0c.8 6.500 3.500 9.200 10 10-6.500.8-9.200 3.500-10 10C9.200 13.500 6.500 10.800 0 10 6.500 9.200 9.200 6.500 10 0Z" /></svg>)}
        <canvas ref={canvas} className="hero-clam" width={1100} height={900} aria-hidden="true" />
        <div className="hero-copy">
          <p>A vault for your crypto</p>
          <h1><span>Keep your coins</span> <span>somewhere only</span> <span>you can open</span></h1>
          <a className="pill big" href="#start">Get {brand}</a>
        </div>
      </div>
    </section>
  );
}
