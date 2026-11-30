# Vignesh S — Portfolio

Live at https://portfolio-2026-mu-dusky.vercel.app · Newer version ("Liquid", WebGL fluid): https://my-portfolio-liquid.vercel.app · [repo](https://github.com/vigneshsgithub/Portfolio_2026_Liquid)

A warm, cinematic, editorial portfolio ("Still Loading" theme). The hero is a live **ASCII-art portrait**, rendered by a custom WebGL shader from a cut-out photo.

**Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, raw WebGL + GLSL (hero), React Three Fiber + drei (section scenes), GSAP + ScrollTrigger, Lenis, Framer Motion.

## Setup

```bash
npm i
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build && npm start
```

Deploy: push to GitHub and import the repo in Vercel (no config needed). Set `NEXT_PUBLIC_SITE_URL` to your final domain (for example `https://vignesh.dev`) so canonical URLs, the sitemap, Open Graph and JSON-LD use it. It defaults to `https://vignesh-s.vercel.app`.

## Editing content

All copy lives in **`data/profile.ts`**: name, contact, roles, experience, BeeHub modules, tech stack, AI tools, projects, credentials and interests. Change text there; no component edits are needed.

## Assets (in `/public`)

| File | Used for |
| --- | --- |
| `vicky.png` | The hero portrait: a transparent cut-out of the centre figure of the "Still Loading" poster, extracted with macOS Vision subject-lift. It is the ASCII source, the "Reveal photo" image, the no-WebGL fallback and the Open Graph image. |
| `projects/*.svg` | Illustrative project covers. Replace them with real screenshots (16:10) and update `cover` in `data/profile.ts`. |

To use a different photo, replace `public/vicky.png` with any transparent PNG of yourself (portrait orientation works best). The layout adapts to its aspect ratio.

## Architecture

```
app/                  layout (fonts, metadata, JSON-LD), page, sitemap, robots, opengraph-image
components/
  ascii/              AsciiPortrait (raw WebGL hero)
  three/              TechSphere, ChessKnight, BeyondObject, SceneCanvas
  sections/           Hero, About, Experience, BeeHub, TechStack, AiToolkit, Projects, Education, BeyondCode, Contact
  layout/             Navbar, ScrollProgress, AmbientBackground, Footer
  ui/                 Preloader, Cursor, Magnetic, Marquee, SectionHeader, TiltCard, DistortImage, Icons
lib/
  animations/         gsap setup, Lenis smooth scroll, split text, reveal helpers
  hooks/              useInView, useNear, useReducedMotion
  store.ts            tiny global store (loading → intro → hero text, reveal toggle)
  heroState.ts        mutable per-frame state shared by DOM and WebGL (scroll, pointer, explode)
shaders/              commented GLSL: ascii (hero), distort (project cards)
data/profile.ts       all content
```

## How the hero works

`components/ascii/AsciiPortrait.tsx` draws one fullscreen quad with `shaders/ascii.frag`:

1. The screen is split into a grid of cells. Each cell samples `vicky.png` at its centre, maps the brightness (contrast-stretched for skin tones) onto a 17-step glyph ramp ` .,:;~=+*!?xoO#%@`, and draws that glyph from a canvas-generated atlas, tinted with the photo's own colour.
2. **Intro:** after the preloader, every cell flickers through random ember glyphs and "decodes" into its real glyph at its own moment. Then the giant `VIGNESH S` title scrambles in.
3. **Hover lens:** a spring-animated circle around the cursor peels the ASCII away to show the real photo, edged by a ring of scrambling glyphs.
4. **Click / tap / "Shockwave":** a ring travels outward, bending the grid and lighting glyphs, including a sparse ring over empty space.
5. **"Reveal photo":** opens the lens over the whole figure.
6. **Scroll:** each column melts downward at its own speed, like rain.
7. **Aura:** sparse twinkling dots hug the silhouette.

Typography and composition: Bricolage Grotesque for display, Instrument Serif italics for accents, JetBrains Mono for details. The layout is poster-style, with the figure centre-right and the title overlapping its base.

## Performance notes

- The hero uses no three.js: it is a single quad with two textures. three.js loads only for the section scenes, through `next/dynamic` (`ssr: false`), when they come within one viewport.
- Every canvas switches to `frameloop="never"` when off-screen or when the tab is hidden.
- The ambient background and the contact particle field use Canvas2D, not extra WebGL contexts.
- The project-card distortion is about 80 lines of raw WebGL, created on first hover only and never on touch devices.

To measure: `npm run build && npm start`, then run Lighthouse in Chrome DevTools (desktop and mobile presets).

## Accessibility

- Semantic landmarks and a skip link. Every interactive element is a real `<a>` or `<button>` with a visible focus ring.
- The tech sphere labels are focusable buttons with tooltips. The sphere rotates with the arrow keys, and the full stack is also shown as a plain list.
- `prefers-reduced-motion` turns off Lenis, the ASCII animation (the portrait draws once, already resolved), the marquees, the custom cursor, the grain and the split-text, and replaces them with simple fades.
- Animated text keeps its full content in `aria-label` or screen-reader-only copy.
