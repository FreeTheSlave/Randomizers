import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rollDie, rollDice, weighted } from '../assets/dice.js';
import { generateNPC, generateLevel, formatHeight, formatNPC, formatNPCSummary, formatNPCSummaryHTML, formatNPCStats, formatNPCStatsHTML } from '../npc/generator.js';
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
      const npc = generateNPC(key);
      assert.equal(npc.race, race.name);
      assert.equal(npc.age, Math.floor(npc.humanAge * race.ageFactor));
      assert.ok(!Object.hasOwn(npc, 'birthYear'));
      assert.ok(!Object.hasOwn(npc, 'faith'));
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

test('gender selector works for every race including gender-specific height', () => {
  for (const [key, race] of Object.entries(RACES)) {
    for (const gender of ['male', 'female']) {
      const npc = generateNPC(key, gender, () => 0);
      assert.equal(npc.gender, gender);
      const [count, , base] = race.height[gender];
      assert.equal(npc.height, base + count);
    }
  }
  assert.equal(generateNPC('human', 'both', () => 0).gender, 'female');
  assert.equal(generateNPC('human', 'both', () => .99999).gender, 'male');
  assert.throws(() => generateNPC('human', 'unknown'), RangeError);
  const text = formatNPC(generateNPC('human'));
  assert.match(text, /years old/);
  assert.doesNotMatch(text, /Born:|Faith:/);
});

test('compact clipboard matches the exact document format', () => {
  const npc = { height: 60, weight: 108, race: 'Human', gender: 'female', age: 31,
    handedness: 'Right', trait: 'Antagonistic' };
  assert.equal(formatNPCSummary(npc), "\t5'0\" 108lb human female. 31 y/o. Right handed. Antagonistic.\u00a0");
  assert.equal(formatNPCSummary({ ...npc, height: 72, weight: 175, gender: 'male', age: 41,
    handedness: 'Left', trait: 'Honest' }), "\t6'0\" 175lb human male. 41 y/o. Left handed. Honest.\u00a0");
  assert.ok(formatNPCSummary({ ...npc, handedness: 'Ambidextrous' }).includes('. Ambidextrous.')); 
});

test('rich clipboard includes font, tab, escaped text and non-breaking space', () => {
  const html = formatNPCSummaryHTML({ height: 60, weight: 108, race: 'Human', gender: 'female',
    age: 31, handedness: 'Right', trait: 'Kind & <quiet>' });
  assert.ok(html.includes("font-family:'Trebuchet MS'"));
  assert.ok(html.includes('font-size:12pt'));
  assert.ok(html.includes('font-weight:normal'));
  assert.ok(html.includes('&#9;</span>5\'0" 108lb human female.'));
  assert.ok(html.endsWith('Kind &amp; &lt;quiet&gt;.&nbsp;</span>'));
});

test('copy stats contains all seven adjusted scores in displayed order, with document formatting', () => {
  const npc = { scores: ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Chr', 'Pcp'].map((name, index) => ({
    name, base: 10, racial: 0, aging: 0, total: index + 9
  })) };
  assert.equal(formatNPCStats(npc), '\tStr 9, Dex 10, Con 11, Int 12, Wis 13, Chr 14, Pcp 15\u00a0');
  const html = formatNPCStatsHTML(npc);
  assert.ok(html.includes("font-family:'Trebuchet MS'"));
  assert.ok(html.includes('font-size:12pt'));
  assert.ok(html.includes('&#9;</span>Str 9, Dex 10, Con 11, Int 12, Wis 13, Chr 14, Pcp 15&nbsp;</span>'));
});
