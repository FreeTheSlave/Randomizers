# Spell Randomizer

AD&D 2nd Edition campaign-planning tool. Open `index.html` through GitHub Pages or a static server. Random spell selection, wizard spellbook generation, traveling spellbooks, and Wild Mage-only labels and filters are included.

## Starting spellbooks

The default five starting slots consist of **Read Magic and Detect Magic**, which every eligible wizard receives without a learning roll, plus **three first-level learning attempts**. Failed or unavailable attempts are not replaced; the final starting book may contain only the two given spells. The two given spells count toward Intelligence limits and the starting allocation, and are exempt from opposition and optional school filters. All other starting spells require a d100 Chance to Learn check, including specialty spells. The later-learning-roll toggle never disables these starting checks.

## Specialist wizards

Enable **Specialist wizard** in the Wizard Spellbook settings, then pick one of the eight PHB specialist types, Wild Mage, an elemental specialization (air, earth, fire, or water), or one of the eight supplemental specialists from Player’s Option: Spells & Magic. Chronomancer is intentionally not offered.

- Generalists use the Intelligence-table chance to learn. Only Wild Mages can acquire Wild Mage-only spells.
- The eight school specialists use +15 percentage points for specialty spells and −15 for other allowed spells. Opposition schools follow PHB Table 22. Conjurers may still learn lesser divination spells (levels 1–4), and diviners receive their specialty bonus for lesser as well as greater divination.
- Schools of Effect: Dimensionalist, Force Mage, Mentalist, Shadow Mage; Schools of Thaumaturgy: Alchemist, Artificer, Geometer, Song Mage. Each uses +15 / −15 points, the supplemental spell lists matched to the campaign catalogue, and its Intelligence minimum. These eight additional specialists can use universal spells even if their original catalogue school is opposed.
- Supplemental opposition schools follow the class descriptions in *Player’s Option: Spells & Magic*. For the Mentalist, the descriptive text and *Wizard’s Spell Compendium* both specify Alteration and Necromancy (the table in *Spells & Magic* conflicts with its prose). Artificers are barred from Necromancy and enchantment/charm of living beings; known item-only enchantment spells remain available. Unknown custom enchantment spell effects are conservatively treated as barred for Artificers.
- The eight supplemental school tags are matched to Appendix 3 by name and level, with controlled aliases for catalogue spelling/level differences. Untagged spells are treated as outside those specialties; absent catalogue spells are not added. The new schools are also available in the random-spell and book-school filters.
- Wild Mages require INT 16, receive +10 points for wild magic and −5 for other spells, and have no opposed schools.
- Elementalists receive +25 for their element, +15 for other permitted elements, and −25 for non-elemental spells. Air opposes earth and fire opposes water. Multi-element generic spells tagged for all four elements may be learned for permitted forms.
- Campaign-generation choice: a spell with any opposed school tag is excluded, even if also tagged with an allowed school. Similarly, non-generic elemental spells tagged with the opposing element are excluded. This is deliberately stricter than allowing dual-school alternatives, except for the two given starting spells.
- Campaign-generation choice: specialty spells have three times the candidate weight within each selected spell level, and the first non-given starting attempt favors a specialty spell when the starting count and eligible pool permit; this attempt requires a learning roll. The optional PHB automatic specialty spell at each newly unlocked spell level is additional to the configured level-up attempts for philosophical and supplemental school specialists. All chances are capped between 0 and 100%.
- Non-Intelligence specialist prerequisites are shown as reference, not enforced, because the generator does not collect other ability scores. Elemental tags are matched by name and level to the published lists, with obvious additional catalogue entries classified by name; untagged entries are treated as non-elemental.

## References

- [Player's Handbook, Table 22](https://regalgoblins.com/2erules/PHB/DD01474.htm)
- *Player's Handbook*, wizard specialists; *The Complete Wizard's Handbook*, lesser divination; *Tome of Magic*, wild mages and elemental wizards, Appendix 1
- *Player’s Option: Spells & Magic*, Chapter 1 and Appendix 3 (schools of effect and thaumaturgy); [School of Universal Magic](https://regalgoblins.com/2erules/SM/DD03384.htm)
- [AD&D 2e spell school index](https://people.wku.edu/charles.plemons/ad%26d/listings/schoolsindex.html) (elemental classifications)

Run `node spells/test-engine.cjs` from the repository root to test the engine.

Spell metadata originates from [FreeTheSlave/2eSpells](https://github.com/FreeTheSlave/2eSpells). See `catalogue-license.txt`.
