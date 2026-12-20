# Randomizers

A collection of tabletop campaign randomizers for AD&D 2e.

**[Open Randomizers](https://freetheslave.github.io/Randomizers/)** · **[NPC Randomizer](https://freetheslave.github.io/Randomizers/npc/)** · **[Spell Randomizer](https://freetheslave.github.io/Randomizers/spells/)**

## Project structure

- `index.html`: randomizer directory / homepage
- `assets/site.css`: shared styling and navigation
- `assets/dice.js`: reusable dice and weighted-table functions
- `npc/index.html`: NPC tool page
- `npc/npc.css`: NPC-specific layout
- `npc/tables.js`: editable races, ages, modifiers, descriptive data and level probabilities
- `npc/generator.js`: NPC generation and formatting, independent of the page
- `npc/npc.js`: page interactions and rendering
- `tests/npc.test.js`: NPC generator tests
- `spells/`: spell randomizer, wizard spellbook generator, traveling spellbook builder, and spell catalogue
- `spells/test-engine.cjs`: spell-generation tests

Add future tools in their own folders, with their own page, styles, tables and generator code. Add their links to the root homepage when ready.

## Running locally

No build step or dependencies required. Serve the project with any static web server, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/ in a browser. Run the NPC tests with `npm test` and the spell tests with `node spells/test-engine.cjs`.

## NPC rules

The initial version is an independent implementation inspired by the [Regal Goblins randomizer](https://regalgoblins.com/randomiser.html). It retains six selectable races, 3d6 base abilities (including Perception), racial and age adjustments, height and weight calculations, age, personality, handedness, social background, and weighted level rolls. Choose Male, Female, or Both (random gender) before selecting a race to generate an NPC. Descriptive traits are newly authored; customize them in `npc/tables.js`. Final ability totals are floored at 1 to avoid zero/negative living NPC stats.

Use **Copy NPC Summary** for a single tab-indented character description in Trebuchet MS, 12 pt, formatted for campaign documents. Rich-text paste preserves the font when supported; plain-text fallback preserves the wording and whitespace. **Copy Full NPC** retains the original detailed output.

**Copy Stats** copies just the seven final ability scores in table order as one comma-separated, tab-indented line, with the same rich-text font and plain-text fallback as the summary.
