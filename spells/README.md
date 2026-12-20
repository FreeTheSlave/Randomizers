# Spell Randomizer

AD&D 2nd Edition campaign-planning tool. Open `index.html` through GitHub Pages or a static server. Random spell selection, wizard spellbook generation, traveling spellbooks, and Wild Mage-only labels and filters are included.

## Specialist wizards

Enable **Specialist wizard** in the Wizard Spellbook settings, then pick one of the eight PHB specialist types, Wild Mage, or an elemental specialization (air, earth, fire, or water). Chronomancer is intentionally not offered.

- Generalists use the Intelligence-table chance to learn. Only Wild Mages can acquire Wild Mage-only spells.
- The eight school specialists use +15 percentage points for specialty spells and −15 for other allowed spells. Opposition schools follow PHB Table 22. Conjurers may still learn lesser divination spells (levels 1–4), and diviners receive their specialty bonus for lesser as well as greater divination.
- Wild Mages require INT 16, receive +10 points for wild magic and −5 for other spells, and have no opposed schools.
- Elementalists receive +25 for their element, +15 for other permitted elements, and −25 for non-elemental spells. Air opposes earth and fire opposes water. Multi-element generic spells tagged for all four elements may be learned for permitted forms.
- Campaign-generation choice: a spell with any opposed school tag is excluded, even if also tagged with an allowed school. Similarly, non-generic elemental spells tagged with the opposing element are excluded. This is deliberately stricter than allowing dual-school alternatives.
- Campaign-generation choice: specialty spells have three times the candidate weight within each selected spell level, and a starting specialty spell is included when the starting count and eligible pool permit. The optional PHB automatic specialty spell at each newly unlocked spell level is additional to the configured level-up attempts for standard school specialists. All chances are capped between 0 and 100%.
- Non-Intelligence specialist prerequisites are shown as reference, not enforced, because the generator does not collect other ability scores. Elemental tags are matched by name and level to the published lists, with obvious additional catalogue entries classified by name; untagged entries are treated as non-elemental.

## References

- [Player's Handbook, Table 22](https://regalgoblins.com/2erules/PHB/DD01474.htm)
- *Player's Handbook*, wizard specialists; *The Complete Wizard's Handbook*, lesser divination; *Tome of Magic*, wild mages and elemental wizards, Appendix 1
- [AD&D 2e spell school index](https://people.wku.edu/charles.plemons/ad%26d/listings/schoolsindex.html) (elemental classifications)

Run `node spells/test-engine.cjs` from the repository root to test the engine.

Spell metadata originates from [FreeTheSlave/2eSpells](https://github.com/FreeTheSlave/2eSpells). See `catalogue-license.txt`.
