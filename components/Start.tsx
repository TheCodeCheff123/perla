"use client";
import { useEffect, useRef, useState } from "react";
import { Clam } from "./Clam";
import { brand, sections } from "./content";
import { Headline, useSeen } from "./Headline";

// Set NEXT_PUBLIC_WAITLIST_URL to a form endpoint that accepts a POST with an `email` field.
const endpoint = process.env.NEXT_PUBLIC_WAITLIST_URL;

function Waitlist() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "off" | "error">("idle");
  async function submit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!endpoint) return setState("off");
    setState("busy");
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { accept: "application/json" }, body: new FormData(e.currentTarget) });
      setState(res.ok ? "done" : "error");
    } catch { setState("error"); }
  }
  return (
    <form className="waitlist" onSubmit={submit}>
      <div><input type="email" name="email" required placeholder="Your email" aria-label="Your email" autoComplete="email" /><button className="pill" disabled={state === "busy"}>{state === "busy" ? "Joining" : "Join the waitlist"}</button></div>
      <p role="status">{{ idle: "", busy: "", done: "You're on the list. We'll write when it's ready.", off: "Sign-ups aren't open yet, so your email was not saved.", error: "That didn't go through. Please try again." }[state]}</p>
    </form>
  );
}

export function Start() {
  const root = useRef<HTMLElement>(null);
  const foot = useSeen<HTMLDivElement>("0px 0px -12% 0px");
  useEffect(() => {
    const el = root.current!, html = document.documentElement;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), h = innerHeight;
      html.classList.toggle("is-blue", r.top < h * 1.02 && r.bottom > h * 0.5);
      el.style.setProperty("--open", Math.min(1, Math.max(0, 1.5 - r.top / h / 0.45)).toFixed(3));
    };
    const wake = () => { raf ||= requestAnimationFrame(tick); };
    tick(); addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake);
    return () => { cancelAnimationFrame(raf); html.classList.remove("is-blue"); removeEventListener("scroll", wake); removeEventListener("resize", wake); };
  }, []);

  return (
    <>
      <div className="iris" aria-hidden="true" />
      <section className="start" id="start" ref={root}>
        <p>Your coins. Your keys. Nobody else&apos;s business.</p>
        <Headline before="Open up." after={["Meet", `${brand}.`]} />
        <Waitlist />
      </section>
      <footer className="footer">
        <div className="footer-card" ref={foot}>
          <div className="footer-top">
            <Clam className="footer-mark" />
            {sections.map((s) => <div key={s.id}><h3>{s.nav}</h3><ul>{s.cards.map((c) => <li key={c.id}><a href={`#${c.id}`}>{c.menu}</a></li>)}</ul></div>)}
          </div>
          <div className="footer-word" aria-hidden="true">{[...brand.toLowerCase()].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</div>
        </div>
        <div className="footer-end">
          <p className="small"><span>© 2026 {brand}</span><span>Crypto prices go up and down. Only you hold your keys, so keep your recovery phrase safe.</span></p>
          <a className="to-top" href="#top" aria-label="Back to top">
            {[0, 1].map((i) => <svg key={i} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19.500v-15M5.500 11 12 4.500l6.500 6.500" /></svg>)}
          </a>
        </div>
      </footer>
    </>
  );
}
