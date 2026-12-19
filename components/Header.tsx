"use client";
import { useEffect, useState } from "react";
import { Clam } from "./Clam";
import { brand, sections } from "./content";

const Chevron = () => (
  <svg viewBox="0 0 12 12" className="chev" aria-hidden="true"><path d="m2 4 4 4 4-4" /></svg>
);

export function Header() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("locked", open);
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMenu(null); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  // The logo turns white while a section marked `data-dark` is behind it.
  useEffect(() => {
    let raf = 0;
    const tick = () => { raf = 0; const under = (q: string) => [...document.querySelectorAll(q)].some((s) => { const r = s.getBoundingClientRect(); return r.top < 44 && r.bottom > 50; }), html = document.documentElement.classList; html.toggle("on-dark", under("[data-dark]")); html.toggle("on-scene", under(".day, .pit, .rings[data-dark]")); };
    const wake = () => { raf ||= requestAnimationFrame(tick); };
    tick(); addEventListener("scroll", wake, { passive: true }); const slow = setInterval(wake, 400);
    return () => { cancelAnimationFrame(raf); clearInterval(slow); removeEventListener("scroll", wake); };
  }, []);

  return (
    <header className="header">
      <a className="logo" href="#top" aria-label={`${brand}, back to top`}><Clam /><span>{brand.toLowerCase()}</span></a>
      <nav className="nav" aria-label="Main">
        {sections.map((s) => (
          <div key={s.id} className={`nav-item ${menu === s.id ? "is-open" : ""}`} onPointerEnter={(e) => e.pointerType === "mouse" && setMenu(s.id)} onPointerLeave={(e) => e.pointerType === "mouse" && setMenu(null)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(null)}>
            <button aria-expanded={menu === s.id} onClick={(e) => setMenu(e.detail === 0 && menu === s.id ? null : s.id)}>{s.nav}<Chevron /></button>
            <ul>{s.cards.map((c) => <li key={c.id}><a href={`#${c.id}`} onClick={() => setMenu(null)}>{c.menu}</a></li>)}</ul>
          </div>
        ))}
        <a className="nav-link" href="#start">Get started</a>
      </nav>
      <a className="pill cta" href="#start">Get {brand}</a>
      <button className="burger" aria-expanded={open} aria-controls="sheet" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><i /><i /></button>
      <div id="sheet" className={`sheet ${open ? "is-open" : ""}`} inert={!open}>
        {sections.map((s) => <a key={s.id} href={`#${s.id}`} onClick={() => setOpen(false)}>{s.nav}</a>)}
        <a href="#start" onClick={() => setOpen(false)}>Get started</a>
      </div>
    </header>
  );
}
