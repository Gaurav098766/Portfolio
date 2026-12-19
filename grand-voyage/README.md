# The Grand Voyage

Gaurav Sharma’s interactive 3D portfolio. The site uses plain JavaScript, Three.js, Web Audio and an esbuild static build. The artwork, models, fonts and sound generation run locally. It needs no backend, API keys or CDN.

## Develop

Use a recent Node.js release with npm. From this folder run `npm ci` followed by `npm start`. The server listens at http://127.0.0.1:5185/. After source edits, run `npm run build` and refresh the page. Run `npm test` to check the build, route data and the island animations.

## Deploy

Run `npm run build`. Publish only the contents of `dist/publish/`, keeping the `art` directory next to `index.html`. On a static host using the repository root, choose `grand-voyage` as the working directory, `npm ci && npm run build` as the build command and `dist/publish` as the output directory. Hash navigation works under a project subdirectory without rewrites.

For an offline copy, open `dist/Grand-Voyage.html` directly in a browser. The standalone edition embeds all artwork. The web edition loads individual illustrations on demand.

## Sound

The cover offers three choices. Scrolling without choosing keeps the site silent. The speaker in the top bar starts Overtaken by default. Once you choose a soundtrack, the speaker controls that selection.

- **Original score** synthesizes the music and sound effects on the device. The camera and spray use the drum clock. Sailing, reading a project, the career chart and the finale each use a different mix. The audio clock pauses when the tab is hidden.
- **Silent** starts without creating an audio context.
- **Overtaken** loads [Samuel Kim Music’s video](https://www.youtube.com/watch?v=bfW6dzCFy2A) in a visible YouTube player only after selection. Use the arrow to move it, the title to open YouTube, or × to stop. The player stays visible while a journal or map is open. If playback is blocked or muted, use Play with sound or Turn sound on under the video. The percentage reports player volume, independent of system volume. In the standalone file or a small window the link opens YouTube directly. This option requires internet access and stays separate from the interactive score.

## Explore

- Scroll down or swipe up to sail. Reverse the scroll to retrace the route. Horizontal dragging orbits the ship. Pause freezes ambient motion while the page stays scrollable.
- Read the comic panels as you approach each island. Select the landmark or the link in its panel to explore the project.
- **Journey** jumps to the career chart between Sky Citadel and Treasure Island. Follow five milestones from PDEU through AVIPL, Minfy and infoAnalytica to LayerFive.
- **Bottle** at `#bottle` is a mid-crossing pickup. Scroll after the career chart to approach it in the water and lift it into view.
- **Résumé** jumps to the message in a bottle at `#resume`. Drag the letter up, tap it, or scroll to open it. Continue scrolling to read the parchment. Pull down on its top edge to roll it up. You can also view or download the PDF directly.
- **Map** and the route markers jump directly to a destination. The browser stores discovered islands locally if storage is available.
- **Work** opens the project index from any scene. Project examples are local simulations. Email links open the visitor’s mail application.
- Use **M** for the map, arrow keys for navigation, and **Escape** to close a journal or return home. Sound is off until enabled. Reduced motion uses static camera views with no ambient movement. Without WebGL 2 the illustrated map and journal stay available.

## Source guide

- `career.js` supplies the history and the clickable Origin Island route. `astra_resume_1.pdf` is embedded unchanged for viewing and downloading. The scroll displays full-page renders of that file. To update them, run `pdftoppm -scale-to-x 1750 -scale-to-y -1 -png astra_resume_1.pdf art/resume-page`, check the final text position in `message.js`, update the reference checksum in `checks.mjs` and rebuild.
- `message.js` controls the letter and `bottle.js` draws the glass, wax seal, ribbon and paper curls.
- `ports.js` holds portfolio copy, facts, sample interactions, links and map locations.
- `main.js` handles navigation, keyboard input, the journal and rendering lifecycle.
- `stories.js` builds the comic panels and `log.js` draws the career route.
- `effects.js` handles the ink and halftone pass, dolphins, bow spray, streaks and weather.
- `sea.js` creates the ship, sea, sky, camera, lights and Origin Island.
- `islands.js` models the other nine destinations and their moving parts.
- `sound.js` synthesizes the score, waves and cues.
- `art/` contains the original illustrations encoded as WebP. The captain is a fictional avatar.
- `build.mjs` embeds fonts, scripts, styles and third-party license notices.
