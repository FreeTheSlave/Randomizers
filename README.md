# Randomizers

A standalone collection of tabletop campaign randomizers, beginning with an AD&D 2e NPC tool.

**[Open Randomizers](https://freetheslave.github.io/Randomizers/)** · **[NPC Randomizer](https://freetheslave.github.io/Randomizers/npc/)**

## Project structure

- `index.html`: randomizer directory / homepage
- `assets/site.css`: shared styling and navigation
- `assets/dice.js`: reusable dice and weighted-table functions
- `npc/index.html`: NPC tool page
- `npc/npc.css`: NPC-specific layout
- `npc/tables.js`: editable races, ages, modifiers, descriptive data and level probabilities
- `npc/generator.js`: NPC generation and formatting, independent of the page
- `npc/npc.js`: page interactions and rendering
- `tests/npc.test.js`: generator tests

Add future tools in their own folders, with their own page, styles, tables and generator code. Add their links to the root homepage when ready.

## Running locally

No build step or dependencies required. Serve the project with any static web server, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ in a browser. Run the automated tests with `npm test`.

## NPC rules

The initial version is an independent implementation inspired by the [Regal Goblins randomizer](https://regalgoblins.com/randomiser.html). It retains six selectable races, 3d6 base abilities (including Perception), racial and age adjustments, height and weight calculations, birth year, personality, handedness, faith, social background, and weighted level rolls. The campaign year defaults to 1525 and can be edited without rerolling the NPC. Descriptive traits and generic faiths are newly authored; customize them in `npc/tables.js`. Final ability totals are floored at 1 to avoid zero/negative living NPC stats.
