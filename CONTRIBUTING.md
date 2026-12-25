# Contributing to RealmAtlas

Thanks for helping map astral, dream, and non-ordinary realms with us! RealmAtlas is led by **Chelsea Ramirez, Creator & Lead Developer**, and community input is what makes the map richer over time.

## Ways to contribute

- **Propose a new realm landmark** — a place, structure, or zone that many people describe.
- **Share a dream or astral correlation** — recurring details that connect two landmarks or layers.
- **Suggest a 3D visual upgrade** — new geometry, animations, camera moves, or performance improvements.
- **Improve accessibility and mobile usability** — contrast, keyboard navigation, screen-reader labels, touch targets.
- **Fix bugs** — rendering glitches, layout issues on specific phones or browsers.

## Open an Issue (no code needed)

1. Go to the [Issues tab](https://github.com/chelsramirez/realm-atlas/issues) and click **New issue**.
2. Use a clear title, for example: `Landmark proposal: Crystal Archive` or `Bug: labels overlap on iPhone`.
3. For a landmark or correlation, include:
   - **Name** of the place or pattern
   - **Which layer** it belongs to (Physical & Etheric Veil, Silver Cord, Chrysanthemum, Waiting Room, Hyperbolic Dome, Entity Zones, Astral Planes, or Akashic Crown)
   - **Description** of how it is commonly reported (shapes, colors, movement, atmosphere)
   - **Sources or references**, if any (books, research papers, public reports)
4. For a bug, include your device, browser, and steps to reproduce. A screenshot or screen recording helps.

Please keep reports descriptive and respectful. Do not post personal contact details, and avoid medical or guaranteed-outcome claims.

## Open a Pull Request

1. **Fork** the repository and clone your fork.
2. Create a branch: `git checkout -b add-crystal-archive`
3. Install and run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Make your change. Most map content lives in `src/RealmAtlas.tsx`:
   - Landmark lore entries are in the lore data near the top of the file.
   - Layer definitions are in the `LAYERS` list.
   - Camera presets are in `CAMERA_PRESETS`.
5. Check that it builds cleanly:
   ```bash
   npm run build
   ```
   This regenerates the static site in `docs/`. Commit the updated `docs/` along with your source changes so the live demo stays in sync.
6. Push your branch and open a Pull Request against `main`. Describe what changed and why, and link any related Issue.

## Style guidelines

- Keep TypeScript strict and the code readable; comment non-obvious 3D math.
- Keep the layout mobile-first: panels should stay closed by default on narrow screens.
- Keep the creator mark (`RealmAtlas · Created by Chelsea Ramirez`) visible, including in Film Mode.
- Keep public-facing text framed as creative cartography and community research.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
