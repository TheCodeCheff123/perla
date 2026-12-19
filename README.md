# Perla

Marketing site for a crypto vault. Next.js, no UI libraries.

- `npm run dev -- -p 3014` starts it, `npm run build` makes the production build.
- `components/content.ts` holds the name, headlines and card text.
- `components/Pit.tsx`, `Day.tsx` and `Rings.tsx` are the full-width scenes between the card sections.
- `components/Scene.tsx` draws what is inside each card.
- `studio/scene.html` is the 3D artwork. `npm run art` renders it to `public/art` (needs Google Chrome).
- `studio/brand.html` is the favicons and share image. `npm run brand` renders them to `app`.
- Set `NEXT_PUBLIC_SITE_URL` to the live address (with https://) so links shared on social apps show the image.
- Set `NEXT_PUBLIC_WAITLIST_URL` to a form endpoint that accepts a POST with an `email` field. Until then the form tells visitors that sign-ups aren't open.
## About Perla

Perla is a marketing website designed for a crypto vault. It showcases the features and benefits of the vault through an engaging and visually appealing interface. Built with Next.js, Perla focuses on delivering a seamless user experience without relying on external UI libraries. The site includes interactive 3D artwork and dynamic content to captivate visitors and encourage sign-ups.

## Technical Details

- **Development**: Use `npm run dev -- -p 3014` to start the development server. Run `npm run build` to create a production build.
- **Content Management**: The text content, including names, headlines, and card descriptions, is managed in `components/content.ts`.
- **Scenes**: Full-width scenes between card sections are implemented in `components/Pit.tsx`, `Day.tsx`, and `Rings.tsx`. Individual card content is rendered using `components/Scene.tsx`.
- **3D Artwork**: The 3D artwork is located in `studio/scene.html`. Use `npm run art` to render it to the `public/art` directory (requires Google Chrome).
- **Waitlist Form**: Set the `NEXT_PUBLIC_WAITLIST_URL` environment variable to a form endpoint that accepts a POST request with an `email` field. If not set, the form will notify visitors that sign-ups are not open.