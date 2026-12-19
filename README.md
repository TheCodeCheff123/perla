# Perla

Marketing site for a crypto vault. Next.js, no UI libraries.

- `npm run dev -- -p 3014` starts it, `npm run build` makes the production build.
- `components/content.ts` holds the name, headlines and card text.
- `components/Pit.tsx`, `Day.tsx` and `Rings.tsx` are the full-width scenes between the card sections.
- `components/Scene.tsx` draws what is inside each card.
- `studio/scene.html` is the 3D artwork. `npm run art` renders it to `public/art` (needs Google Chrome).
- Set `NEXT_PUBLIC_WAITLIST_URL` to a form endpoint that accepts a POST with an `email` field. Until then the form tells visitors that sign-ups aren't open.
