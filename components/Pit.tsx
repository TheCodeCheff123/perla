"use client";
import { useEffect, useRef } from "react";
import { Headline } from "./Headline";

type Body = { x: number; y: number; vx: number; vy: number; r: number; a: number; w: number; kind: number; held?: boolean };
// Flat tokens first, then the two rendered coins, then pearls.
const tokens: [string, string][] = [["BTC", "#f7931a"], ["ETH", "#8b96ff"], ["SOL", "#12b886"], ["USDC", "#0b2f8f"], ["DAI", "#ffc93d"], ["XRP", "#0a1c4d"], ["ADA", "#79b0ff"], ["DOT", "#ff8f6b"]];
const SUN = tokens.length, PEARL = SUN + 2;

// A pile of coins with real weight. Push them with the cursor, drag to throw, tap to make them jump.
export function Pit() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const art = ["coin", "bluecoin"].map((n) => { const im = new Image(); im.src = `/art/${n}.webp`; return im; });
    const font = getComputedStyle(document.body).fontFamily;
    let W = 0, H = 0, raf = 0, last = 0, live = false, dropped = false, bodies: Body[] = [];
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };
    let held: Body | null = null;

    const size = () => {
      const d = Math.min(2, devicePixelRatio), old = W;
      W = el.clientWidth; H = el.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      if (old) bodies.forEach((b) => { b.x *= W / old; });
      draw();
    };
    const fill = () => {
      const unit = Math.min(1, 0.5 + W / 2600), n = W < 700 ? 20 : 34;
      bodies = Array.from({ length: n }, (_, i) => {
        const kind = i % (PEARL + 1), r = (kind === PEARL ? 24 : kind >= SUN ? 74 : 40 + ((i * 17) % 30)) * unit;
        return { x: r + ((i * 0.618) % 1) * (W - 2 * r), y: -r - i * 75, vx: ((i * 37) % 11 - 5) * 24, vy: 0, r, a: i, w: ((i * 13) % 7 - 3) * 0.6, kind };
      });
    };
    const step = (dt: number) => {
      for (const b of bodies) {
        if (b.held) { b.vx = (mouse.x - b.x) * 14; b.vy = (mouse.y - b.y) * 14; } else b.vy += 2100 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
        if (!b.held && mouse.x > -900) {
          const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy) || 1, gap = b.r + 34 - d;
          if (gap > 0 && !held) { b.x += (dx / d) * gap * 0.4; b.y += (dy / d) * gap * 0.4; b.vx += (dx / d) * gap * 9 + mouse.vx * 0.05; b.vy += (dy / d) * gap * 9 + mouse.vy * 0.05; }
        }
      }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i], b = bodies[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, q = dx * dx + dy * dy;
          if (q >= min * min || q === 0) continue;
          const d = Math.sqrt(q), nx = dx / d, ny = dy / d, ma = a.held ? 0 : 1 / (a.r * a.r), mb = b.held ? 0 : 1 / (b.r * b.r), m = ma + mb;
          const push = ((min - d) * 0.8) / m;
          a.x -= nx * push * ma; a.y -= ny * push * ma; b.x += nx * push * mb; b.y += ny * push * mb;
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn < 0) { const J = (-(1 + (vn < -120 ? 0.28 : 0)) * vn) / m; a.vx -= nx * J * ma; a.vy -= ny * J * ma; b.vx += nx * J * mb; b.vy += ny * J * mb; }
          const tx = -ny, ty = nx, slip = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - a.w * a.r - b.w * b.r, F = (slip * 0.12) / m;
          a.vx += tx * F * ma; a.vy += ty * F * ma; b.vx -= tx * F * mb; b.vy -= ty * F * mb; a.w += (slip * 0.12) / a.r; b.w += (slip * 0.12) / b.r;
        }
        for (const b of bodies) {
          if (b.y > H - b.r) { b.y = H - b.r; if (b.vy > 0) b.vy *= b.vy > 140 ? -0.34 : 0; b.vx += (b.w * b.r - b.vx) * 0.1; b.w += (b.vx / b.r - b.w) * 0.3; }
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.4; } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.4; }
        }
      }
      for (const b of bodies) { b.vx *= 0.996; b.vy *= 0.999; b.w *= 0.985; const v = Math.hypot(b.vx, b.vy); if (v > 2600) { b.vx *= 2600 / v; b.vy *= 2600 / v; } }
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const b of bodies) {
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
        if (b.kind === PEARL) {
          ctx.rotate(-b.a); const g = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.1, 0, 0, b.r); g.addColorStop(0, "#fff"); g.addColorStop(0.6, "#fbe9e2"); g.addColorStop(1, "#c9c4e6");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill();
        } else if (b.kind >= SUN) {
          const im = art[b.kind - SUN], s = b.r * 2.86; if (im.complete && im.naturalWidth) ctx.drawImage(im, -s / 2, -s / 2, s, s);
        } else {
          const [name, color] = tokens[b.kind]; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill();
          ctx.strokeStyle = "rgb(255 255 255 / .35)"; ctx.lineWidth = b.r * 0.06; ctx.beginPath(); ctx.arc(0, 0, b.r * 0.82, 0, 7); ctx.stroke();
          ctx.fillStyle = ["#ffc93d", "#79b0ff", "#8b96ff", "#ff8f6b", "#f7931a"].includes(color) ? "#0c2354" : "#fff"; ctx.font = `700 ${b.r * (name.length > 3 ? 0.46 : 0.56)}px ${font}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(name, 0, b.r * 0.04);
        }
        ctx.restore();
      }
    };
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.034, last ? (now - last) / 1000 : 0.016); last = now;
      step(dt / 2); step(dt / 2); draw(); mouse.vx *= 0.8; mouse.vy *= 0.8;
      if (live) raf = requestAnimationFrame(tick);
    };
    const point = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dt = Math.max(8, e.timeStamp - mouse.t);
      if (mouse.x > -900) { mouse.vx = ((x - mouse.x) / dt) * 1000; mouse.vy = ((y - mouse.y) / dt) * 1000; }
      mouse.x = x; mouse.y = y; mouse.t = e.timeStamp;
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") point(e); };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        bodies.forEach((b) => { const dx = b.x - x, d = Math.hypot(dx, b.y - y) || 1, k = clampForce(1 - d / 320); b.vy -= k * 1500; b.vx += (dx / d) * k * 700; b.w += (dx / d) * k * 8; });
        return;
      }
      point(e); held = bodies.find((b) => Math.hypot(b.x - mouse.x, b.y - mouse.y) < b.r) ?? null;
      if (held) { held.held = true; el.classList.add("is-holding"); e.preventDefault(); }
    };
    const clampForce = (n: number) => Math.max(0, n);
    const up = () => { if (held) held.held = false; held = null; el.classList.remove("is-holding"); };
    const leave = () => { if (!held) mouse.x = mouse.y = -999; };

    size(); const resize = new ResizeObserver(size); resize.observe(el);
    const io = new IntersectionObserver(([e]) => {
      live = e.isIntersecting && !still;
      if (e.isIntersecting && !dropped && e.intersectionRatio > 0.3) { dropped = true; fill(); if (still) { for (let i = 0; i < 1500; i++) step(0.016); draw(); } }
      if (live && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    }, { threshold: [0, 0.35] });
    io.observe(el);
    if (still) art.forEach((im) => { im.onload = draw; });
    el.addEventListener("pointermove", move); el.addEventListener("pointerdown", down); el.addEventListener("pointerleave", leave); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { live = false; cancelAnimationFrame(raf); io.disconnect(); resize.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", down); el.removeEventListener("pointerleave", leave); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, []);

  return (
    <section className="pit" data-dark="" ref={box}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="pit-copy">
        <Headline before="Bring every" after={["coin", "you've got"]} />
        <p className="pill">Go on, throw them around</p>
      </div>
    </section>
  );
}
