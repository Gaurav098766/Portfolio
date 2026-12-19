# The Grand Voyage

I’m Gaurav Sharma, a backend and AI engineer. I built this interactive 3D portfolio as a voyage through ten islands. Eight of them tell the stories behind my projects, from a marketing agent at LayerFive to an open-source research assistant.

[Run locally](#run-locally) · [Explore the source](grand-voyage/) · [Read the technical guide](grand-voyage/README.md) · [LinkedIn](https://www.linkedin.com/in/gaurav-sharma-8a69b0212/)

![The Grand Voyage opening scene with Gaurav Sharma’s ship, dolphins and a ten-stop route across the sea](docs/screenshots/cover.jpg)

## Explore the islands

Scroll or swipe to sail, reverse direction to revisit an island, or drag horizontally to orbit the ship. Open **Map** to pick a destination or **Work** to jump straight to a project.

| World map | Captain’s log |
| --- | --- |
| [![Illustrated route from Origin Island to Treasure Island](docs/screenshots/map.jpg)](docs/screenshots/map.jpg) | [![Career chart starting at PDEU and continuing to Minfy](docs/screenshots/journey.jpg)](docs/screenshots/journey.jpg) |
| Follow the dotted route across all ten islands. | Follow five milestones from PDEU to LayerFive, then look for my résumé in a bottle on the way to Treasure Island. |

| Automaton Island | Sunken Library |
| --- | --- |
| [![Waterfalls, gears and a pagoda next to the marketing intelligence agent panel](docs/screenshots/automaton.jpg)](docs/screenshots/automaton.jpg) | [![A floating book above a whirlpool beside the ImmunoRAG project panel](docs/screenshots/library.jpg)](docs/screenshots/library.jpg) |
| See how my agent uses 39+ tools across eight skills to answer marketing questions. | Explore how [ImmunoRAG](https://github.com/Gaurav098766/ImmunoRAG) searches 148 cancer immunotherapy papers. |

## Inside the build

Each project journal explains **the problem** and **what I built**, then lets you try an example. On Automaton Island, choose **Ad spend** to see how the agent combines figures from Google Ads and Meta. Switch to **Conversion** to see how it uses orders and sessions. These examples run locally with sample data.

![Open project journal showing the marketing agent’s design and a sample calculation combining $320 and $180 into $500 in ad spend](docs/screenshots/journal.jpg)

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
cd grand-voyage
npm ci
npm start
```

Open [http://127.0.0.1:5185](http://127.0.0.1:5185). The site uses JavaScript, Three.js and Web Audio. Sound is optional. Browsers without WebGL 2 can still open the illustrated map and project journals.

From `grand-voyage/`, run `npm test` to build and test the site. For static hosting, run `npm run build` and publish the contents of `dist/publish/`. The build also produces a single-file copy at `dist/Grand-Voyage.html`.

[Development and deployment guide](grand-voyage/README.md) · [Previous React portfolio](https://github.com/Gaurav098766/Portfolio/blob/4eb79ce8508e2dc1040fd3b45d281375ac01f69e/README.md)
