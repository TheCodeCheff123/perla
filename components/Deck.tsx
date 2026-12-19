"use client";
import { useEffect, useRef, useState } from "react";
import { Clam } from "./Clam";
import type { Section } from "./content";
import { Headline } from "./Headline";
import { Scene } from "./Scene";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Cards arrive in one of three ways as the section scrolls, then settle into a row you can swipe.
export function Deck({ section }: { section: Section }) {
  const root = useRef<HTMLElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = root.current!, zone = run.current!, row = track.current!;
    const cards = [...row.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shown = new Set<Element>();
    let raf = 0, now = -1, last = 0, inView = false;
    const pin = zone.firstElementChild as HTMLElement;

    const target = () => {
      if (still) return 1;
      const top = parseFloat(getComputedStyle(pin).top), span = zone.offsetHeight - pin.offsetHeight;
      // Where the top of the cards is when the entrance starts and when it ends.
      const [from, to] = { fan: [top, top - span * 0.82], rise: [innerHeight * 0.95, top - span * 0.35], flip: [innerHeight * 0.42, top - span * 0.75] }[section.enter];
      return clamp((from - zone.getBoundingClientRect().top) / (from - to));
    };
    const tick = (time = 0) => {
      raf = 0;
      const goal = target(), dt = last ? time - last : 16;
      now = now < 0 || Math.abs(goal - now) < 0.0005 ? goal : now + (goal - now) * (1 - Math.exp(-dt / 110));
      const w = cards[0].offsetWidth, gap = cards[1].offsetLeft - cards[0].offsetLeft, peek = Math.min(40, (innerWidth - w) / cards.length / 1.6);
      const left = (innerWidth - w - peek * (cards.length - 1)) / 2 - cards[0].offsetLeft;
      cards.forEach((c, i) => {
        let p = 1;
        if (section.enter === "fan") {
          // The last cards leave the stack first.
          p = ease(clamp(now * 1.3 - (cards.length - 1 - i) * 0.075));
          c.style.transform = p === 1 ? "" : `translate3d(${((1 - p) * (left + i * (peek - gap))).toFixed(2)}px,0,0)`;
        } else if (section.enter === "rise") {
          p = 1 - (1 - clamp(now * 1.6 - i * 0.2)) ** 3;
          c.style.transform = p === 1 ? "" : `translate3d(0,${((1 - p) * innerHeight * 0.8).toFixed(2)}px,0) rotate(${((1 - p) * (i % 2 ? -16 : 16)).toFixed(2)}deg) scale(${(0.8 + p * 0.2).toFixed(4)})`;
        } else {
          p = ease(clamp(now * 1.75 - i * 0.25));
          c.style.transform = p === 1 ? "" : `perspective(1400px) rotateY(${((1 - p) * 180).toFixed(2)}deg) scale(${(1 - Math.sin(p * Math.PI) * 0.1).toFixed(4)})`;
          c.classList.toggle("is-back", p < 0.5);
        }
        c.classList.toggle("is-on", still || (shown.has(c) && (p > 0.8 || (section.enter === "fan" && i === 0))));
      });
      el.style.setProperty("--fan", now.toFixed(3));
      row.classList.toggle("is-fanned", now > 0.985);
      if (now < 0.9 && row.scrollLeft) row.scrollLeft = 0;
      const head = el.querySelector(".deck-head")!.getBoundingClientRect(), mid = (head.top + head.height / 2) / innerHeight;
      el.style.setProperty("--open", still ? "1" : clamp((0.95 - mid) / 0.35).toFixed(3));
      last = now === goal ? 0 : time;
      if (inView && now !== goal) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && inView) raf = requestAnimationFrame(tick); };
    const seen = new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }, { rootMargin: "20% 0px" });
    // Each card plays its own animation while it is on screen.
    const watch = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) shown.add(e.target); else shown.delete(e.target); }); wake(); }, { threshold: 0.35 });
    const scrolled = () => setEdge({ start: row.scrollLeft < 8, end: row.scrollLeft + row.clientWidth > row.scrollWidth - 8 });

    // Menu links such as #swap land on the section, fan it, then slide to that card.
    const jump = () => {
      const i = section.cards.findIndex((c) => `#${c.id}` === location.hash);
      if (i < 0) return;
      const y = zone.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top) + (zone.offsetHeight - pin.offsetHeight) * 0.95;
      scrollTo({ top: y, behavior: still ? "auto" : "smooth" });
      let tries = 0;
      const wait = setInterval(() => {
        if (row.classList.contains("is-fanned") || tries++ > 100) { clearInterval(wait); row.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: still ? "auto" : "smooth" }); }
      }, 80);
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href^='#']");
      if (a && section.cards.some((c) => `#${c.id}` === a.getAttribute("href"))) { e.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); jump(); }
    };

    tick(); seen.observe(el); cards.forEach((c) => watch.observe(c)); jump();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    document.addEventListener("click", click);
    row.addEventListener("scroll", scrolled, { passive: true });
    return () => { cancelAnimationFrame(raf); seen.disconnect(); watch.disconnect(); removeEventListener("scroll", wake); removeEventListener("resize", wake); document.removeEventListener("click", click); row.removeEventListener("scroll", scrolled); };
  }, [section]);

  const slide = (dir: number) => {
    const row = track.current!, [a, b] = row.children as unknown as HTMLElement[];
    row.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: "smooth" });
  };

  return (
    <section className={`deck deck-${section.enter}`} id={section.id} ref={root}>
      <div className="deck-head">
        <Headline before={section.before} after={section.after} />
        <a className="pill soft" href={`#${section.cards[0].id}`}>{section.blurb}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.500 8.500 8 13l4.500-4.500" /></svg></a>
      </div>
      <div className="deck-run" ref={run}>
        <div className="deck-pin">
          <div className="deck-bar">
            <h3>{section.label}</h3>
            <div>
              <button aria-label="Previous card" disabled={edge.start} onClick={() => slide(-1)}><svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" /></svg></button>
              <button aria-label="Next card" disabled={edge.end} onClick={() => slide(1)}><svg viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" /></svg></button>
            </div>
          </div>
          <div className="track" ref={track} tabIndex={0} role="group" aria-label={`${section.label} features`}>
            {section.cards.map((c, i) => (
              <article key={c.id} className={`card tone-${c.tone}`} style={{ zIndex: section.cards.length - i }}>
                <h4>{c.title}</h4>
                <div className="scene" aria-hidden="true"><Scene id={c.id} /></div>
                {section.enter === "flip" && <div className="back" aria-hidden="true"><Clam ribs /></div>}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
