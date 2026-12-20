import { rollDie, rollDice, choose, weighted } from '../assets/dice.js';
import { ABILITIES, RACES, AGES, AGE_MODIFIERS, STRENGTH_WEIGHT,
  GENDERS, HANDEDNESS, BACKGROUNDS, TRAITS, LEVELS } from './tables.js';

export function generateNPC(raceKey, genderPreference = 'both', rng = Math.random) {
  const race = RACES[raceKey];
  if (!race) throw new RangeError('Unknown NPC race');
  if (genderPreference !== 'both' && !GENDERS.includes(genderPreference)) {
    throw new RangeError('Unknown gender preference');
  }
  const gender = genderPreference === 'both' ? choose(GENDERS, rng) : genderPreference;
  const [ageDie, ageOffset] = weighted(AGES, rng);
  const humanAge = rollDie(ageDie, rng) + ageOffset;
  const age = Math.floor(humanAge * race.ageFactor);
  const [heightCount, heightDie, heightOffset] = race.height[gender];
  const height = rollDice(heightCount, heightDie, rng) + heightOffset;
  const baseScores = ABILITIES.map(() => rollDice(3, 6, rng));
  const ageMods = AGE_MODIFIERS.find(bracket => humanAge >= bracket.minAge).modifiers;
  const scores = ABILITIES.map((name, i) => ({
    name,
    base: baseScores[i],
    racial: race.modifiers[i],
    aging: ageMods[i],
    total: Math.max(1, baseScores[i] + race.modifiers[i] + ageMods[i])
  }));
  const baseWeight = 18 * Math.pow(3.553, .0237 * height);
  const strengthFactor = STRENGTH_WEIGHT[baseScores[0]];
  const weight = Math.round(baseWeight * race.weightFactor * strengthFactor);
  return {
    race: race.name, raceKey, gender, age, humanAge,
    height, weight, ageFactor: race.ageFactor, weightFactor: race.weightFactor,
    baseWeight: Math.round(baseWeight), strengthFactor,
    handedness: weighted(HANDEDNESS, rng),
    trait: choose(TRAITS, rng),
    background: weighted(BACKGROUNDS, rng),
    scores
  };
}

export function generateLevel(range, rng = Math.random) {
  if (!LEVELS[range]) throw new RangeError('Unknown level range');
  return weighted(LEVELS[range], rng);
}

export function formatHeight(inches) {
  return Math.floor(inches / 12) + "′ " + (inches % 12) + "″";
}

export function formatNPC(npc, level = null) {
  const hand = npc.handedness === 'Ambidextrous' ? npc.handedness : npc.handedness + '-handed';
  return [
    [npc.race, npc.gender, formatHeight(npc.height), npc.weight + ' lb', npc.age + ' years old'].join(' · '),
    hand,
    'Trait: ' + npc.trait,
    'Background: ' + npc.background,
    npc.scores.map(score => score.name + ' ' + score.total).join(' · '),
    ...(level === null ? [] : ['Level: ' + level])
  ].join('\n');
}

export function formatNPCSummary(npc) {
  const height = Math.floor(npc.height / 12) + "'" + (npc.height % 12) + '"';
  const hand = npc.handedness === 'Ambidextrous' ? 'Ambidextrous' : npc.handedness + ' handed';
  return '\t' + height + ' ' + npc.weight + 'lb ' + npc.race.toLowerCase() + ' ' +
    npc.gender.toLowerCase() + '. ' + npc.age + ' y/o. ' + hand + '. ' + npc.trait + '.\u00a0';
}

function formatDocumentLineHTML(line) {
  const body = line.slice(1, -1).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return '<span style="font-family:\'Trebuchet MS\',sans-serif;font-size:12pt;font-weight:normal;font-style:normal;color:#000;white-space:pre-wrap;">' +
    '<span style="mso-tab-count:1;white-space:pre;">&#9;</span>' + body + '&nbsp;</span>';
}

export function formatNPCSummaryHTML(npc) {
  return formatDocumentLineHTML(formatNPCSummary(npc));
}

export function formatNPCStats(npc) {
  return '\t' + npc.scores.map(score => score.name + ' ' + score.total).join(', ') + '\u00a0';
}

export function formatNPCStatsHTML(npc) {
  return formatDocumentLineHTML(formatNPCStats(npc));
}
