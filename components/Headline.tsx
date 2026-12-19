"use client";
import { useEffect, useRef } from "react";
import { Clam } from "./Clam";

// Adds `is-seen` the first time the element scrolls into view.
export function useSeen<T extends HTMLElement>(margin = "0px 0px -18% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-seen"); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return ref;
}

// Two lines whose words rise out of a mask, with the clam popping in between them.
export function Headline({ before, after }: { before: string; after: [string, string] }) {
  const ref = useSeen<HTMLHeadingElement>();
  const first = before.split(" "), a = after[0].split(" "), b = after[1].split(" ");
  const word = (w: string, i: number) => <span key={i}><span className="word" style={{ "--i": i } as React.CSSProperties}><span>{w}</span></span>{" "}</span>;
  return (
    <h2 ref={ref} className="reveal">
      {first.map((w, i) => word(w, i))}<br />
      {a.map((w, i) => word(w, first.length + i))}
      <Clam ribs className="mascot" />{" "}
      {b.map((w, i) => word(w, first.length + a.length + 1 + i))}
    </h2>
  );
}
