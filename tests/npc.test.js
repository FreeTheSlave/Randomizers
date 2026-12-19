import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollDie, rollDice, weighted } from '../assets/dice.js';
import { generateNPC, generateLevel, formatHeight, formatNPC } from '../npc/generator.js';
import { RACES, LEVELS } from '../npc/tables.js';

test('dice and weighted table boundaries', () => {
  assert.equal(rollDie(6, () => 0), 1);
  assert.equal(rollDie(6, () => .99999), 6);
  assert.equal(rollDice(3, 6, () => 0), 3);
  assert.equal(rollDice(3, 6, () => .99999), 18);
  assert.equal(weighted([[1,'a'],[2,'b']], () => 0), 'a');
  assert.equal(weighted([[1,'a'],[2,'b']], () => .99999), 'b');
});

test('all races produce valid results, calculation details and ability totals', () => {
  for (const [key, race] of Object.entries(RACES)) {
    for (let index = 0; index < 1000; index++) {
      const npc = generateNPC(key, 1500);
      assert.equal(npc.race, race.name);
      assert.equal(npc.age, Math.floor(npc.humanAge * race.ageFactor));
      assert.equal(npc.birthYear, 1500 - npc.age);
      assert.equal(npc.weightFactor, race.weightFactor);
      assert.ok(npc.weight > 0);
      const [n, d, base] = race.height[npc.gender];
      assert.ok(npc.height >= base + n && npc.height <= base + n*d);
      assert.equal(npc.scores.length, 7);
      npc.scores.forEach((score, i) => {
        assert.ok(score.base >= 3 && score.base <= 18);
        assert.equal(score.racial, race.modifiers[i]);
        assert.equal(score.total, Math.max(1,score.base + score.racial + score.aging));
      });
    }
  }
});

test('level bands and boundaries', () => {
  for (const band of Object.keys(LEVELS)) {
    const levels = LEVELS[band].map(entry => entry[1]);
    assert.equal(generateLevel(band, () => 0), levels[0]);
    assert.equal(generateLevel(band, () => .99999), levels.at(-1));
    for (let i=0; i<200; i++) assert.ok(levels.includes(generateLevel(band)));
  }
});

test('text formatting and input validation', () => {
  assert.equal(formatHeight(70), '5′ 10″');
  assert.match(formatNPC(generateNPC('human'), 3), /Level: 3/);
  assert.throws(() => generateNPC('unknown'), RangeError);
  assert.throws(() => generateLevel('unknown'), RangeError);
});
