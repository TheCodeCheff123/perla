"use client";
import { useCallback } from "react";
import { brand } from "./content";
import { clamFrames, clamp, FRAMES, slice, useSteps } from "./motion";

// Sky top, sky bottom, far sea, near sea, at each point of the day.
const sky: [number, string[]][] = [
  [0, ["#7fb2ff", "#ffd9b0", "#5f9dff", "#2f74f5"]],
  [0.3, ["#5ea6ff", "#d9eeff", "#3f8bff", "#1f6bff"]],
  [0.56, ["#5a8ff0", "#ffe0a8", "#3a7cf0", "#1c5bdc"]],
  [0.72, ["#3a3f9c", "#ff9a6b", "#2b479f", "#15307d"]],
  [0.88, ["#081640", "#1c3f97", "#10286b", "#0a1c4d"]],
];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (p: number, k: number) => {
  let i = sky.findIndex(([at]) => at > p); if (i < 0) i = sky.length - 1; if (i === 0) i = 1;
  const [a, A] = sky[i - 1], [b, B] = sky[i], t = clamp((p - a) / (b - a)), from = rgb(A[k]), to = rgb(B[k]);
  return `rgb(${from.map((v, n) => Math.round(v + (to[n] - v) * t)).join(" ")})`;
};
const moments = [
  "Your pay lands, and part of it goes straight to savings.",
  "Tomi owes you for lunch. You show a code, and it's settled.",
  "Ethereum passes the price you picked. Your phone tells you once.",
  "You're asleep. Your vault isn't.",
];
const starts = [0, 0.27, 0.54, 0.8], OPEN = 6 * 60 + 30, CLOSE = 23 * 60 + 45;
const stars = Array.from({ length: 46 }, (_, i) => [(i * 61.8) % 100, (i * 37.3) % 58, 1 + (i % 3)]);

const steps = { stops: [0.1, 0.4, 0.66, 0.97], ms: [1900, 1900, 1900, 2100], rest: 0.4 };

export function Day() {
  const draw = useCallback((el: HTMLElement, p: number, enter: number) => {
    const set = (k: string, v: string) => el.style.setProperty(k, v);
    ["--s0", "--s1", "--w0", "--w1"].forEach((k, i) => set(k, blend(p, i)));
    const sun = clamp(p / 0.76), moon = slice(p, 0.76, 0.96);
    set("--sx", `${(8 + sun * 84).toFixed(2)}%`); set("--sy", `${(94 - Math.sin(sun * Math.PI) * 74).toFixed(2)}%`);
    set("--moon", moon.toFixed(3)); set("--p", p.toFixed(4)); set("--enter", enter.toFixed(4));
    const mins = Math.round(OPEN + (CLOSE - OPEN) * clamp(p / 0.94)), time = String(Math.floor(mins / 60)).padStart(2, "0") + String(mins % 60).padStart(2, "0");
    el.querySelectorAll(".clock i").forEach((d, i) => { if (d.textContent !== time[i]) d.textContent = time[i]; });
    const now = starts.findLastIndex((s) => p >= s);
    el.querySelectorAll(".moment").forEach((m, i) => { m.classList.toggle("is-now", i === now); m.classList.toggle("is-past", i < now); });
    const dark = p > 0.64; el.classList.toggle("is-night", dark); if (dark) el.dataset.dark = ""; else delete el.dataset.dark;
    const cv = el.querySelector("canvas")!, n = Math.round((1 - slice(p, 0.78, 0.94)) * (FRAMES - 1)), im = clamFrames()[n];
    const paint = () => { const c = cv.getContext("2d")!; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(im, 0, 0); };
    if (cv.dataset.n !== String(n)) { if (im.complete && im.naturalWidth) { cv.dataset.n = String(n); paint(); } else im.addEventListener("load", paint, { once: true }); }
  }, []);
  const ref = useSteps<HTMLElement>(draw, steps);

  return (
    <section className="day" ref={ref} aria-labelledby="day-title">
      {steps.stops.map((s, i) => <i key={s} className="stop" style={{ top: `${i * 70}svh` }} />)}
      <div className="day-pin">
        <div className="stars" aria-hidden="true">{stars.map(([x, y, s], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, width: s * 1.5, height: s * 1.5, animationDelay: `${-i * 0.37}s` }} />)}</div>
        <i className="sun" /><i className="moon" />
        <h2 id="day-title">A day with {brand}</h2>
        <div className="clock" aria-hidden="true"><i>0</i><i>6</i><b>:</b><i>3</i><i>0</i></div>
        <div className="moments">{moments.map((m, i) => <p key={m} className={`moment ${i === 0 ? "is-now" : ""}`}>{m}</p>)}</div>
        <div className="sea far" aria-hidden="true"><svg viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="M0 40q100-36 200 0t200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0 200 0V200H0Z" /></svg></div>
        <div className="float-clam" aria-hidden="true"><canvas width={1100} height={900} /></div>
        <div className="sea near" aria-hidden="true"><svg viewBox="0 0 2400 200" preserveAspectRatio="none"><path d="M0 40q150-44 300 0t300 0 300 0 300 0 300 0 300 0 300 0 300 0V200H0Z" /></svg></div>
      </div>
    </section>
  );
}
