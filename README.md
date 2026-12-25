# RealmAtlas — Interactive 3D Astral & Non-Ordinary Realm Cartography

**Chelsea Ramirez — Founder & Lead Developer, Nocturne Interactive**

**Live demo:** https://chelsramirez.github.io/realm-atlas/

RealmAtlas is an open-source, interactive 3D map that organizes commonly reported places, layers, and landmarks from astral, dream, and non-ordinary-state accounts into one navigable spatial model. It is a piece of **creative cartography and community research**: a visual way to compare descriptions across sources, not a scientific claim, and not medical, therapeutic, or outcome advice.

The whole experience runs in the browser on a single HTML canvas with a hand-written 3D projection engine — no 3D library, no backend, no login.

## Features

- **5 camera modes** — Whole Map, view from above, a cut-open cross-section, inside the dome, and an ascending fly-through.
- **8 interactive spatial layers** you can toggle independently:
  1. Physical & Etheric Veil
  2. Silver Cord
  3. Chrysanthemum / breakthrough geometry
  4. Waiting Room
  5. Hyperbolic Dome
  6. Entity Zones
  7. Astral Planes
  8. Akashic Crown
- **10 clickable landmarks** — tap a pin in the 3D scene to open its lore card: stage, altitude, geometric signature, reported phenomenology, and source references.
- **0–100% Consciousness Depth slider** with Play/Pause and 0.5× / 1× / 2× speed, moving the view through the mapped stages.
- **Breakthrough Pulse** and **Trace Silver Cord** animations.
- **Orbit, pan, and zoom** with mouse or touch (drag to rotate, scroll or pinch to zoom).
- **Film Mode** — hides all controls for clean mobile or desktop screen-recorded tours, while the creator mark stays visible.
- **Mobile-first layout** — on narrow screens the Layers and Info panels open as bottom sheets that start closed, keeping the 3D scene in view.
- **Clickable info cards** — tap any 3D landmark pin (or its label), tap a layer name or its **Info** button in the Layers drawer, or tap **Tap for full details ▸** on the landmark pill. Each card covers *What People Report*, *Visual & Sensory Motifs*, *Research & Cartography References*, and *Dream & Astral Overlap + Depth Zone*, with **← Prev / Next →** guided-tour buttons that glide the camera from stop to stop.
- **Dream pins (`✦ Dreams`)** — log your own dream or sighting (title, layer, note, date, motif tags). It appears as a glowing gold diamond pin on the 3D map and is saved in your browser (`localStorage`). A sample pin is included and can be edited or deleted.
- **Birth-chart resonance (`◎ Resonance`)** — enter a birth date, optional time, and a city preset to see which layers symbolically echo your Moon, Neptune, Uranus, Pluto, and Node themes in both Tropical and Sidereal (Lahiri) zodiacs, calculated in the browser. For reflection only, never a prediction.
- **Submit Sighting** — opens a pre-filled GitHub Issue so visitors can contribute sightings to the community map.
- **Share View** — copies a link such as `#landmark=hyperbolic-dome` or `#layer=waitingRoom`; opening that link focuses the same spot.

## Research references

Landmark descriptions draw on publicly available consciousness-research and experiential literature, including:

- Andrew Gallimore — *Alien Information Theory* and DMTx extended-state research
- Andrés Gómez Emilsson / Qualia Research Institute (QRI) — "The Hyperbolic Geometry of DMT Experiences"
- Terence McKenna — writings on visionary states and recurring archetypes
- Robert Monroe — *Journeys Out of the Body* and the Focus 10–27 framework
- Community phenomenology archives of dream and astral reports

These sources are cited as descriptive references for the map's structure. RealmAtlas does not endorse or encourage any substance use.

## Run locally

Requires [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/chelsramirez/realm-atlas.git
cd realm-atlas
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

Build the static site:

```bash
npm run build
```

The production bundle is written to `docs/`, which GitHub Pages serves from the `main` branch. `vite.config.ts` sets `base: './'` so every asset path is relative and works under the `/realm-atlas/` project path.

## Project structure

```
realm-atlas/
├── index.html            # Page shell and metadata
├── src/
│   ├── main.tsx          # React entry point
│   ├── RealmAtlas.tsx    # 3D engine, layers, landmarks, UI, and creator mark
│   └── index.css         # Global styles
├── docs/                 # Pre-built static site served by GitHub Pages
├── vite.config.ts        # base: './', build output to docs/
├── CONTRIBUTING.md
└── LICENSE
```

## Contributing

Community contributions are welcome — new realm landmarks, dream and astral correlations, accessibility improvements, and 3D visual upgrades. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to open an Issue or Pull Request.

## License

[MIT](LICENSE) © 2026 Chelsea Ramirez
