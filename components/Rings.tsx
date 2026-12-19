"use client";
import { useCallback } from "react";
import { clamp, slice, useSteps } from "./motion";

const GAP = 124;
const rings = [
  { r: 440, turn: 150, word: "your phone" }, { r: 336, turn: -215, word: "your face" }, { r: 232, turn: 280, word: "your passcode" },
];
const steps = [
  ["Your phone", "The only place your keys live."], ["Your face", "So a stolen phone stays shut."], ["Your passcode", "Known to you and nobody else."],
];
// The rings turn by themselves on arrival. The next scroll lets the pearl go and moves on, even part way through.
const scroll = { intro: 0, stops: [0.67, 1], ms: [4200, 1100], rest: 0.67, backTo: 0, after: "#start" };
const START = 0.06, EACH = 0.2;

// An arc that begins and ends at the notch, centred on the top of the ring.
const arc = (r: number, inset: number) => {
  const a = (GAP / 2 + inset) / r, x = Math.sin(a) * r, y = Math.cos(a) * r;
  return `M${(500 + x).toFixed(1)} ${(500 - y).toFixed(1)}A${r} ${r} 0 1 1 ${(500 - x).toFixed(1)} ${(500 - y).toFixed(1)}`;
};

// Each ring turns until the notches line up. Then the pearl slips out and fills the page.
export function Rings() {
  const draw = useCallback((el: HTMLElement, p: number, enter: number) => {
    el.style.setProperty("--enter", enter.toFixed(4));
    el.querySelectorAll<SVGGElement>(".ring-turn").forEach((g, i) => {
      const t = slice(p, START + i * EACH, START + (i + 1) * EACH - 0.02);
      g.style.transform = `rotate(${((1 - t) * rings[i].turn).toFixed(2)}deg)`;
      g.classList.toggle("is-set", t > 0.985);
    });
    el.querySelectorAll(".lock-step").forEach((s, i) => { s.classList.toggle("is-set", p > START + (i + 1) * EACH - 0.03); s.classList.toggle("is-now", p > START + i * EACH && p <= START + (i + 1) * EACH - 0.03); });
    const out = slice(p, 0.68, 0.8), flood = clamp((p - 0.8) / 0.16);
    el.style.setProperty("--out", out.toFixed(4)); el.style.setProperty("--flood", (flood * flood * flood).toFixed(5));
    el.style.setProperty("--tint", clamp(flood * 1.7).toFixed(3));
    if (flood > 0.75) delete el.dataset.dark; else el.dataset.dark = "";
  }, []);
  const ref = useSteps<HTMLElement>(draw, scroll);

  return (
    <section className="rings" data-dark="" ref={ref}>
      {scroll.stops.map((s, i) => <i key={s} className="stop" style={{ top: `${i * 70}svh` }} />)}
      <div className="rings-pin">
        <div className="rings-copy">
          <h2>Three locks.<br />One you.</h2>
          <ol>{steps.map(([a, b]) => <li key={a} className="lock-step"><svg viewBox="0 0 16 16" aria-hidden="true"><path pathLength={1} d="m3.500 8.500 3 3 6-7" /></svg><span><b>{a}</b>{b}</span></li>)}</ol>
        </div>
        <div className="rings-art" aria-hidden="true">
          <svg viewBox="0 0 1000 1000">
            <circle cx="500" cy="500" r="158" className="cup" />
            {rings.map(({ r, word }, i) => (
              <g key={r} className={`ring-turn ring-${i}`}>
                <path d={arc(r, 0)} className="band" />
                <path id={`ring-text-${i}`} d={arc(r - 13, 34)} fill="none" />
                <text textLength={Math.round(2 * Math.PI * (r - 13) - GAP - 76)}><textPath href={`#ring-text-${i}`}>{Array.from({ length: [9, 7, 3][i] }, () => word).join("  ·  ")}</textPath></text>
              </g>
            ))}
          </svg>
          <i className="freed" />
        </div>
      </div>
    </section>
  );
}
