# Portfolio Solaire

Interactive bilingual portfolio built with React, Vite, and Three.js. Projects are presented as a navigable solar system: the drawer selects a body, the Three.js scene animates the camera into a detail view, and the panel displays verified project and experience content in English or French.

## Features

- React 19 and Vite development/build workflow
- Custom Three.js solar-system scene with orbiting, selection, camera transitions, and procedural visual styling
- Responsive detail panel with project tags and structured internship bullets
- English/French language switcher with content stored in `src/i18n/translations.js`
- Modular UI components for the drawer, HUD, overlay, panel, and canvas

## Getting started

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Architecture

- `src/components/` — React overlay and navigation components
- `src/context/`, `src/hooks/`, `src/i18n/` — language state, stage hook, bilingual copy
- `src/data/` — project metadata and encyclopedia entries
- `src/services/stage/` — stage controller (camera, transitions, input), CRT shaders, easing
  - `room/` — the 3D room, one module per object (monitor, radio, neons, window…)
  - `desktop/` — the in-monitor 90s desktop: layout constants, pixel art, wallpaper, screen logic
- `src/services/solar/` — Three.js solar-system scene, runtime, textures, math
- `src/services/audio/`, `src/services/radio/` — sound effects and the radio player
- `src/styles/` — stylesheet split by area; `index.css` fixes the cascade order
- `src/utils/` — small shared helpers

## Content policy

Project descriptions are based on the source repositories and the accompanying resume. Ongoing work is labelled as such, and prototype or dataset-only projects are not presented as production applications.
